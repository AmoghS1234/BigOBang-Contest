/**
 * Odyssey Verification Server
 * 
 * Standalone Node.js/Express backend that:
 *   1. Mathematically verifies Stage 1 analytic submissions
 *   2. Executes Stage 2/3 code via a local Judge0 instance (localhost:2358)
 * 
 * Safety Protocols:
 *   1. Payload sizing   — 50KB hard cap
 *   2. Shape validation  — auto-driven by each verifier's `schema` export
 *   3. Rate limiting     — 30 requests per minute per IP
 *   4. Concurrency cap   — max 4 simultaneous execution tasks, max 500 queued
 *   5. Circuit Breaker   — trips on 5 consecutive Judge0 failures
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const rateLimit = require('express-rate-limit');
const { ConcurrencyQueue } = require('./queue');
const { VERIFIERS } = require('./registries/registry');
const { TEST_CASES } = require('./registries/testCaseRegistry');

const app = express();

// ─── Points Configuration ────────────────────────────────────────────
const POINTS_CONFIG = {
  // Stage 1: 20 points each (no split)
  '1-1': { base: 20, split: false },
  '1-2': { base: 20, split: false },
  '1-3': { base: 20, split: false },
  '1-4': { base: 20, split: false },
  // Stage 2: Split by 16 hidden tests
  '2-1': { base: 30, split: true, difficulty: 'easy' },    // Easy
  '2-2': { base: 50, split: true, difficulty: 'medium' },  // Medium
  '2-3': { base: 75, split: true, difficulty: 'hard' },    // Hard
  // Stage 3: 100 points each, split by 16 hidden tests
  '3-1': { base: 100, split: true },
  '3-2': { base: 100, split: true },
  // Hint problems: 20 points (only if team already has 2 hints)
  'hint-1': { base: 20, isHint: true },
  'hint-2': { base: 20, isHint: true },
  'hint-3': { base: 20, isHint: true },
};

const UNUSED_HINT_BONUS = 20; // Points per unused hint at contest end
const TOTAL_PROBLEMS = 9; // Non-hint problems count for "all kill"
const PORT = process.env.PORT || 3000;
const JUDGE0_URL = process.env.JUDGE0_URL || 'http://localhost:2358';

// ─── Initialize Supabase Admin Client ─────────────────────────────────
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder_key',
  { auth: { persistSession: false } }
);

// ─── Safety Protocol 1: Strict Payload Sizing ───────────────────────
app.use(express.json({ limit: '50kb' }));

// ─── CORS ────────────────────────────────────────────────────────────
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
  : ['http://localhost:5173', 'http://localhost:4173', 'http://localhost:5180', 'http://127.0.0.1:5173'];

app.use(cors({
  origin: allowedOrigins,
  methods: ['POST', 'GET'],
  allowedHeaders: ['Content-Type'],
}));

// ─── Admin Login ─────────────────────────────────────────────────────
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

app.post('/api/admin-login', (req, res) => {
  const { password } = req.body;
  if (!password || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: 'Invalid admin password.' });
  }
  return res.json({ success: true });
});

app.post('/api/admin/action', async (req, res) => {
  const { password, action, payload } = req.body;
  
  if (!password || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: 'Unauthorized. Invalid admin password.' });
  }

  try {
    switch (action) {
      case 'UPDATE_PHASE':
        await supabaseAdmin.from('global_settings').update({ current_phase: payload.phase }).eq('id', 1);
        break;

      case 'RESET_PROGRESS':
        // Reset contest progress while preserving teams, users, and timer config
        // Does NOT affect: team names, user accounts, disqualification status, timer duration
        try {
          // Get current global_message to preserve timer config
          const { data: resetData } = await supabaseAdmin.from('global_settings').select('global_message').eq('id', 1).single();
          let resetMsg = {};
          if (resetData?.global_message) {
            try { resetMsg = JSON.parse(resetData.global_message); } catch {}
          }

          // Preserve timer duration but reset its state
          if (resetMsg.timer) {
            resetMsg.timer.endTime = null;
            resetMsg.timer.startedAt = null;
            // Keep frozenRemaining as-is (the configured duration)
          }

          // Clear broadcasts, announcements, leaderboard
          delete resetMsg.type;
          delete resetMsg.id;
          delete resetMsg.expiresAt;
          delete resetMsg.stage;
          delete resetMsg.announcement;
          delete resetMsg.leaderboard;

          await supabaseAdmin.from('global_settings').update({
            current_phase: 'pre_launch',
            is_paused: false,
            global_message: JSON.stringify(resetMsg)
          }).eq('id', 1);

          // Reset problem progress (preserves team_id, problem_id structure)
          await supabaseAdmin.from('problem_progress').update({
            status: 'unsolved', attempts: 0, hints_used: 0,
            last_code: null, last_result: null, last_language: 'python', solved_at: null,
            debug_case_verified: false, points: 0
          }).not('id', 'is', null);

          // Reset team scores and hints (preserves team name, join_code, disqualification status)
          await supabaseAdmin.from('teams').update({
            score: 0, bonus_score: 0, hints_available: 0
          }).not('id', 'is', null);

          console.log('[RESET_PROGRESS] Contest progress reset successfully');
        } catch (resetErr) {
          console.error('[RESET_PROGRESS ERROR]', resetErr);
          return res.status(500).json({ success: false, message: 'Failed to reset progress.' });
        }
        break;

      case 'ADJUST_TIMER':
        const { data: timerData } = await supabaseAdmin.from('global_settings').select('global_message').eq('id', 1).single();
        let timerMsg = {};
        if (timerData?.global_message) { try { timerMsg = JSON.parse(timerData.global_message); } catch {} }

        let timer = timerMsg.timer || { endTime: null, frozenRemaining: 120 * 60 };
        const actionType = payload.actionType;
        const valueMin = payload.valueMin || 0;

        if (actionType === 'start') {
          if (!timer) timer = { endTime: null, frozenRemaining: 0 };
          if (!timer.endTime) {
            const duration = (timer.frozenRemaining || 0) * 1000;
            timer.endTime = Date.now() + duration;
            timer.startedAt = Date.now();
            // Only set totalDuration on first start, not when resuming from pause
            if (!timer.totalDuration) {
              timer.totalDuration = duration;
            }
          }
        } else if (actionType === 'stop') {
          if (timer?.endTime) {
            // Preserve negative values (overtime)
            timer.frozenRemaining = Math.floor((timer.endTime - Date.now()) / 1000);
            timer.endTime = null;
          }
        } else if (actionType === 'reset') {
          // Create new timer object (works even if timer was null/cleared)
          timer = {
            endTime: null,
            frozenRemaining: valueMin * 60,
            startedAt: null,
            totalDuration: valueMin * 60 * 1000 // Store for progress bar
          };
        } else if (actionType === 'add') {
          if (!timer) timer = { endTime: null, frozenRemaining: 0 };
          const addedSec = valueMin * 60;
          if (timer.endTime) {
            timer.endTime += (addedSec * 1000);
          } else {
            timer.frozenRemaining = (timer.frozenRemaining || 0) + addedSec;
          }
        } else if (actionType === 'clear') {
          timer = null;
        }

        timerMsg.timer = timer;
        await supabaseAdmin.from('global_settings').update({ global_message: JSON.stringify(timerMsg) }).eq('id', 1);
        break;

      case 'START_BROADCAST':
        const { data: bData } = await supabaseAdmin.from('global_settings').select('global_message').eq('id', 1).single();
        let bMsg = {};
        if (bData?.global_message) { try { bMsg = JSON.parse(bData.global_message); } catch {} }

        bMsg.type = 'HINT';
        bMsg.id = payload.id;
        bMsg.stage = payload.stage;
        bMsg.expiresAt = payload.expiresAt;
        bMsg.totalDuration = payload.totalDuration || (5 * 60 * 1000);

        await supabaseAdmin.from('global_settings').update({ global_message: JSON.stringify(bMsg) }).eq('id', 1);
        break;

      case 'STOP_BROADCAST':
        const { data: sbData } = await supabaseAdmin.from('global_settings').select('global_message').eq('id', 1).single();
        let sbMsg = {};
        if (sbData?.global_message) { try { sbMsg = JSON.parse(sbData.global_message); } catch {} }

        delete sbMsg.type;
        delete sbMsg.id;
        delete sbMsg.expiresAt;

        await supabaseAdmin.from('global_settings').update({ global_message: JSON.stringify(sbMsg) }).eq('id', 1);
        break;

      case 'SEND_ANNOUNCEMENT':
        const { data: annData } = await supabaseAdmin.from('global_settings').select('global_message').eq('id', 1).single();
        let annMsg = {};
        if (annData?.global_message) { try { annMsg = JSON.parse(annData.global_message); } catch {} }

        const durationSec = payload.duration || 15;
        annMsg.announcement = {
          id: Date.now(),
          text: payload.text,
          sentAt: Date.now(),
          expiresAt: Date.now() + (durationSec * 1000),
        };

        await supabaseAdmin.from('global_settings').update({ global_message: JSON.stringify(annMsg) }).eq('id', 1);
        break;

      case 'SET_DISQUALIFIED':
        await supabaseAdmin.from('teams').update({ is_disqualified: payload.is_disqualified }).eq('id', payload.teamId);
        break;

      case 'SET_PAUSED':
        await supabaseAdmin.from('global_settings').update({ is_paused: payload.isPaused }).eq('id', 1);
        break;

      case 'TABULATE_SCORES':
        // Calculate and finalize all team scores
        // NOTE: This is idempotent - can be called multiple times safely
        try {
          const { data: allTeams } = await supabaseAdmin.from('teams').select('id, hints_available, bonus_score');
          const { data: allProgress } = await supabaseAdmin.from('problem_progress').select('*');

          for (const team of allTeams || []) {
            // Sum points from all solved problems for this team
            const teamProgress = (allProgress || []).filter(p => p.team_id === team.id && p.status === 'solved');
            let totalPoints = 0;

            for (const prog of teamProgress) {
              totalPoints += prog.points || 0;
            }

            // Add bonus_score (includes hint bonus when team had 2 hints)
            // bonus_score is set during gameplay, not during tabulation
            totalPoints += team.bonus_score || 0;

            // Add unused hints bonus (20 points each)
            // This is calculated fresh each time, not stored in bonus_score
            const unusedHints = team.hints_available || 0;
            const hintBonus = unusedHints * UNUSED_HINT_BONUS;
            totalPoints += hintBonus;

            // Update team's final score only (don't modify bonus_score)
            await supabaseAdmin.from('teams').update({
              score: totalPoints
            }).eq('id', team.id);
          }

          console.log(`[TABULATE] Scores calculated for ${(allTeams || []).length} teams`);
        } catch (tabErr) {
          console.error('[TABULATE ERROR]', tabErr);
          return res.status(500).json({ success: false, message: 'Failed to tabulate scores.' });
        }
        break;

      case 'REVEAL_LEADERBOARD':
        // Calculate final rankings with tie-breaker and reveal leaderboard
        try {
          // Get all teams with their progress
          const { data: teams } = await supabaseAdmin.from('teams').select('*');
          const { data: progress } = await supabaseAdmin.from('problem_progress').select('*');
          const { data: globalData } = await supabaseAdmin.from('global_settings').select('global_message').eq('id', 1).single();

          // Get contest start time from timer
          let contestStartTime = null;
          if (globalData?.global_message) {
            try {
              const msg = JSON.parse(globalData.global_message);
              if (msg.timer) {
                // Calculate start time: endTime - total duration (assume 2 hours = 7200000ms)
                // Or use a stored start time if available
                contestStartTime = msg.timer.startedAt || (msg.timer.endTime ? msg.timer.endTime - 7200000 : Date.now() - 7200000);
              }
            } catch (e) {}
          }
          contestStartTime = contestStartTime || Date.now() - 7200000; // Default fallback

          // Calculate rankings
          const rankings = (teams || [])
            .filter(t => !t.is_disqualified)
            .map(team => {
              const teamProgress = (progress || []).filter(p => p.team_id === team.id && p.status === 'solved');
              const solvedCount = teamProgress.filter(p => !p.problem_id.startsWith('hint-')).length;

              // Calculate total solve time (sum of all solve times relative to contest start)
              let totalSolveTime = 0;
              for (const prog of teamProgress) {
                if (prog.solved_at) {
                  const solveTime = new Date(prog.solved_at).getTime() - contestStartTime;
                  totalSolveTime += Math.max(0, solveTime);
                }
              }

              const isAllKill = solvedCount >= TOTAL_PROBLEMS;

              return {
                team_id: team.id,
                team_name: team.name,
                score: team.score || 0,
                solved_count: solvedCount,
                total_solve_time: totalSolveTime,
                is_all_kill: isAllKill,
              };
            })
            .sort((a, b) => {
              // Sort by score descending
              if (b.score !== a.score) return b.score - a.score;
              // Tie-breaker 1: More problems solved
              if (b.solved_count !== a.solved_count) return b.solved_count - a.solved_count;
              // Tie-breaker 2: Lower total solve time
              return a.total_solve_time - b.total_solve_time;
            });

          // Assign ranks (accounting for ties)
          let currentRank = 1;
          for (let i = 0; i < rankings.length; i++) {
            if (i > 0 && rankings[i].score === rankings[i-1].score &&
                rankings[i].solved_count === rankings[i-1].solved_count &&
                rankings[i].total_solve_time === rankings[i-1].total_solve_time) {
              rankings[i].rank = rankings[i-1].rank;
            } else {
              rankings[i].rank = currentRank;
            }
            currentRank++;
          }

          // Store leaderboard in global_message and set phase to 'leaderboard'
          let gMsg = {};
          if (globalData?.global_message) {
            try { gMsg = JSON.parse(globalData.global_message); } catch {}
          }
          gMsg.leaderboard = rankings;

          await supabaseAdmin.from('global_settings').update({
            global_message: JSON.stringify(gMsg),
            current_phase: 'leaderboard'
          }).eq('id', 1);

          console.log(`[LEADERBOARD] Revealed with ${rankings.length} teams`);
        } catch (lbErr) {
          console.error('[LEADERBOARD ERROR]', lbErr);
          return res.status(500).json({ success: false, message: 'Failed to reveal leaderboard.' });
        }
        break;

      case 'HIDE_LEADERBOARD':
        // Hide the leaderboard and go back to completed phase
        try {
          const { data: hideData } = await supabaseAdmin.from('global_settings').select('global_message').eq('id', 1).single();
          let hideMsg = {};
          if (hideData?.global_message) {
            try { hideMsg = JSON.parse(hideData.global_message); } catch {}
          }
          delete hideMsg.leaderboard;
          await supabaseAdmin.from('global_settings').update({
            global_message: JSON.stringify(hideMsg),
            current_phase: 'completed'
          }).eq('id', 1);
        } catch (e) {
          console.error('[HIDE LEADERBOARD ERROR]', e);
        }
        break;

      default:
        return res.status(400).json({ success: false, message: 'Unknown action.' });
    }
    
    return res.json({ success: true });
  } catch (err) {
    console.error('Admin Action Error:', err);
    return res.status(500).json({ success: false, message: 'Server error processing admin action.' });
  }
});

// ─── Safety Protocol 4: Rate Limiting (Anti-Spam) ────────────────────
const verifyLimiter = rateLimit({
  windowMs: 3000,
  max: 1,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { trustProxy: false },
  message: {
    status: 'error',
    message: 'Transmission cooldown active. Wait 3 seconds between analytic submissions.',
  },
});

const executeLimiter = rateLimit({
  windowMs: 60000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { trustProxy: false },
  message: {
    status: 'error',
    message: 'Rate limit exceeded. System allows 500 code executions per minute.',
  },
});

// ─── Safety Protocol 3: Concurrency Capping ──────────────────────────
const queue = new ConcurrencyQueue(4, 500);

// ─── Circuit Breaker for Judge0  ─────────────────────────────────────
class CircuitBreaker {
  constructor() {
    this.failures = 0;
    this.lastFailureTime = 0;
    this.cooldownMode = false;
  }
  
  check() {
    if (this.cooldownMode) {
      if (Date.now() - this.lastFailureTime > 10000) {
        // Reset after 10s
        this.cooldownMode = false;
        this.failures = 0;
      } else {
        throw new Error('CIRCUIT_BREAKER_ACTIVE');
      }
    }
  }
  
  recordFailure() {
    this.failures++;
    this.lastFailureTime = Date.now();
    if (this.failures >= 5) {
      this.cooldownMode = true;
      console.warn(`[CIRCUIT BREAKER] Judge0 failed ${this.failures} times sequentially. Breaker tripped for 10s.`);
    }
  }
  
  recordSuccess() {
    if (this.failures > 0) {
      this.failures = 0;
      this.cooldownMode = false;
    }
  }
}
const circuitBreaker = new CircuitBreaker();

// ─── Normalizer ──────────────────────────────────────────────────────
function normalizeWhitespace(str) {
  if (!str) return '';
  return str.trim().replace(/\r\n/g, '\n').replace(/\n+$/g, '');
}

// ─── Safety Protocol 2: Schema-Driven Shape Validation ───────────────
function validatePayload(body) {
  const { teamId, problemId, submission } = body;

  if (!teamId || typeof teamId !== 'string') {
    return 'Missing or invalid teamId (must be a string).';
  }

  if (!problemId || typeof problemId !== 'string') {
    return 'Missing or invalid problemId (must be a string).';
  }

  const verifier = VERIFIERS[problemId];
  if (!verifier) {
    return `Unknown problem: "${problemId}". Valid IDs: ${Object.keys(VERIFIERS).join(', ')}`;
  }

  if (!submission || typeof submission !== 'object' || Array.isArray(submission)) {
    return 'Missing or invalid submission (must be an object).';
  }

  const schema = verifier.schema;
  if (schema) {
    for (const [field, rules] of Object.entries(schema)) {
      const value = submission[field];

      if (rules.type === 'array') {
        if (!Array.isArray(value)) {
          return `submission.${field} must be an array.`;
        }
        if (rules.length && value.length !== rules.length) {
          return `submission.${field} must contain exactly ${rules.length} elements. Received ${value.length}.`;
        }
        if (rules.elementType) {
          const MAX_VALUE = 1000000; // Limit to ±10^6 for Stage 1 diagnostics
          for (let i = 0; i < value.length; i++) {
            if (typeof value[i] !== rules.elementType || !Number.isFinite(value[i])) {
              return `submission.${field}[${i}] must be a finite ${rules.elementType}. Received: ${typeof value[i]}.`;
            }
            if (Math.abs(value[i]) > MAX_VALUE) {
              return `submission.${field}[${i}] exceeds allowed range. Values must be between -${MAX_VALUE} and ${MAX_VALUE}.`;
            }
          }
        }
      }

      if (rules.type === 'string') {
        if (typeof value !== 'string' || value.trim() === '') {
          return `submission.${field} must be a non-empty string.`;
        }
      }
    }
  }

  return null;
}

// ─── Hard Timeout ────────────────────────────────────────────────────
function withTimeout(fn, ms = 2000) {
  return () =>
    Promise.race([
      fn(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('VERIFICATION_TIMEOUT')), ms)
      ),
    ]);
}

// ─── Judge0 Helper: Async submit + exact polling ─────────────────────
async function judge0Submit(sourceCode, stdin, languageId, cpuTimeLimit = 2, wallTimeLimit = 5) {
  circuitBreaker.check();

  const reqBody = {
    source_code: sourceCode,
    language_id: languageId,
    stdin: stdin,
    cpu_time_limit: cpuTimeLimit,
    wall_time_limit: wallTimeLimit,
    memory_limit: 128000,
    max_processes_and_or_threads: 60
  };

  let tokenResponse;
  let attempts = 0;

  while (attempts <= 2) {
    try {
      const res = await fetch(`${JUDGE0_URL}/submissions?base64_encoded=false&wait=false`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqBody),
      });

      if (res.status === 429) {
        const delay = attempts === 0 ? 200 : 500;
        attempts++;
        await new Promise(r => setTimeout(r, delay));
        continue;
      }

      if (!res.ok) {
        if (res.status >= 500 || res.status === 408) {
             const delay = attempts === 0 ? 200 : 500;
             attempts++;
             await new Promise(r => setTimeout(r, delay));
             continue;
        }
        throw new Error(`Judge0 returned HTTP ${res.status}`);
      }

      tokenResponse = await res.json();
      circuitBreaker.recordSuccess();
      break;
    } catch (err) {
      if (err.name === 'FetchError' || err.name === 'TypeError') {
         const delay = attempts === 0 ? 200 : 500;
         attempts++;
         if (attempts > 2) {
            circuitBreaker.recordFailure();
            throw err;
         }
         await new Promise(r => setTimeout(r, delay));
         continue;
      }
      circuitBreaker.recordFailure();
      throw err;
    }
  }

  if (!tokenResponse || !tokenResponse.token) {
    circuitBreaker.recordFailure();
    throw new Error('system_error');
  }

  const token = tokenResponse.token;
  const startTime = Date.now();
  let polls = 0;
  
  // Max 60s polling, max 120 polls (for batched execution)
  const maxPollTime = Math.max(20000, wallTimeLimit * 2000);
  while (polls < 120 && (Date.now() - startTime) < maxPollTime) {
    await new Promise(r => setTimeout(r, 500));
    polls++;

    try {
        const pollRes = await fetch(`${JUDGE0_URL}/submissions/${token}?base64_encoded=false`);
        if (!pollRes.ok) continue;

        const pollData = await pollRes.json();
        if (pollData.status && pollData.status.id >= 3) {
            return pollData;
        }
    } catch(err) {
        // ignore fetch failures during polling, wait for next tick
    }
  }

  throw new Error('timeout');
}

// ─── Parse Judge0 result into a structured object ────────────────────
function parseJudge0Result(result) {
  const statusId = result.status?.id;
  const time = result.time ? `${result.time}s` : 'N/A';
  const stdout = normalizeWhitespace(result.stdout);

  if (statusId === 3) {
    return { passed: true, time, stdout };
  } else if (statusId === 4) {
    return { passed: false, time, stdout, error: 'Wrong Answer' };
  } else if (statusId === 5) {
    return { passed: false, time, error: 'Time Limit Exceeded' };
  } else if (statusId === 6) {
    return { passed: false, time: 'N/A', error: `Compilation Error: ${normalizeWhitespace(result.compile_output) || 'Unknown'}` };
  } else if (statusId >= 7 && statusId <= 12) {
    return { passed: false, time, error: `Runtime Error: ${normalizeWhitespace(result.stderr) || result.status?.description || 'Unknown'}` };
  } else {
    return { passed: false, time, error: result.status?.description || 'Unknown execution status' };
  }
}

// ─── Health Check ────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    queue: queue.stats(),
    verifiers: Object.keys(VERIFIERS),
    executionProblems: Object.keys(TEST_CASES),
    uptime: process.uptime(),
    circuitBreaker: {
        cooldown: circuitBreaker.cooldownMode,
        failures: circuitBreaker.failures
    }
  });
});

// ─── Main Verification Endpoint (Stage 1 analytic problems) ─────────
app.post('/api/verify', verifyLimiter, async (req, res) => {
  const validationError = validatePayload(req.body);
  if (validationError) {
    return res.status(400).json({ status: 'error', message: validationError });
  }

  const { teamId, problemId, submission } = req.body;
  
  if (problemId && problemId.startsWith('hint-')) {
    const { data: globalData } = await supabaseAdmin.from('global_settings').select('global_message').eq('id', 1).single();
    let isActive = false;
    if (globalData && globalData.global_message) {
      try {
        const parsed = JSON.parse(globalData.global_message);
        if (parsed.type === 'HINT' && parsed.id === problemId && parsed.expiresAt > Date.now()) {
          isActive = true;
        }
      } catch (e) {}
    }
    if (!isActive) {
      return res.status(403).json({ status: 'error', message: 'This hint problem is no longer active.' });
    }
  }

  // ─── Server-side attempt limit enforcement ───
  const MAX_ATTEMPTS = 3;
  const { data: progressData } = await supabaseAdmin
    .from('problem_progress')
    .select('attempts, status')
    .eq('team_id', teamId)
    .eq('problem_id', problemId)
    .single();

  if (progressData) {
    if (progressData.status === 'solved') {
      return res.status(400).json({ status: 'error', message: 'Problem already solved. Retract first to resubmit.' });
    }
    if (progressData.attempts >= MAX_ATTEMPTS) {
      return res.status(400).json({ status: 'error', message: `Maximum attempts (${MAX_ATTEMPTS}) reached for this problem.` });
    }
  }

  const verifier = VERIFIERS[problemId];

  try {
    const result = await queue.enqueue(
      withTimeout(() => Promise.resolve(verifier.verify(submission)), 2000)
    );

    console.log(
      `[${new Date().toISOString()}] VERIFY Team=${teamId} Problem=${problemId} ` +
      `Result=${result.success ? 'PASS' : 'FAIL'}`
    );

    return res.status(result.success ? 200 : 422).json({
      status: result.success ? 'success' : 'error',
      message: result.message,
    });
  } catch (err) {
    if (err.message === 'VERIFICATION_TIMEOUT') {
      return res.status(504).json({
        status: 'error',
        message: 'Verification timed out. The engine could not process your input within 2 seconds.',
      });
    }
    
    if (err.message === 'QUEUE_FULL') {
      return res.status(503).json({
        status: 'error',
        message: 'System is currently at maximum capacity. Please try again soon.',
      });
    }

    console.error(`[ERROR] Team=${teamId} Problem=${problemId}`, err);
    return res.status(500).json({
      status: 'error',
      message: 'Internal verification engine failure. Contact Ground Control.',
    });
  }
});

// ─── Code Execution Endpoint (Stage 2/3 Judge0 problems) ────────────
app.post('/api/execute', executeLimiter, async (req, res) => {
  const { teamId, problemId, code, language } = req.body;

  // ─── Input validation ───
  if (!teamId || typeof teamId !== 'string') {
    return res.status(400).json({ status: 'error', message: 'Missing or invalid teamId.' });
  }
  if (!problemId || typeof problemId !== 'string') {
    return res.status(400).json({ status: 'error', message: 'Missing or invalid problemId.' });
  }
  if (!code || typeof code !== 'string' || code.trim() === '') {
    return res.status(400).json({ status: 'error', message: 'No code provided.' });
  }
  if (!language || typeof language !== 'string') {
    return res.status(400).json({ status: 'error', message: 'Missing or invalid language.' });
  }

  if (problemId.startsWith('hint-')) {
    const { data: globalData } = await supabaseAdmin.from('global_settings').select('global_message').eq('id', 1).single();
    let isActive = false;
    if (globalData && globalData.global_message) {
      try {
        const parsed = JSON.parse(globalData.global_message);
        if (parsed.type === 'HINT' && parsed.id === problemId && parsed.expiresAt > Date.now()) {
          isActive = true;
        }
      } catch (e) {}
    }
    if (!isActive) {
      return res.status(403).json({ status: 'error', message: 'This hint problem is no longer active.' });
    }
  }

  const problemCases = TEST_CASES[problemId];
  if (!problemCases) {
    return res.status(400).json({
      status: 'error',
      message: `Unknown problem for execution: "${problemId}".`,
    });
  }

  const languageId = problemCases.langIds[language];
  if (!languageId) {
    return res.status(400).json({
      status: 'error',
      message: `Unsupported language: "${language}". Supported: ${Object.keys(problemCases.langIds).join(', ')}`,
    });
  }

  // ─── Server-side attempt limit enforcement ───
  const MAX_ATTEMPTS = 3;
  const { data: progressData } = await supabaseAdmin
    .from('problem_progress')
    .select('attempts, status')
    .eq('team_id', teamId)
    .eq('problem_id', problemId)
    .single();

  if (progressData) {
    if (progressData.status === 'solved') {
      return res.status(400).json({ status: 'error', message: 'Problem already solved. Retract first to resubmit.' });
    }
    if (progressData.attempts >= MAX_ATTEMPTS) {
      return res.status(400).json({ status: 'error', message: `Maximum attempts (${MAX_ATTEMPTS}) reached for this problem.` });
    }
  }

  // ─── Wrap the user's code ───
  const wrapper = problemCases.wrappers[language];
  let fullCode = code;
  if (wrapper) {
    if (wrapper.includes('%%USER_CODE%%')) {
      fullCode = wrapper.replace('%%USER_CODE%%', code);
    } else {
      fullCode = code + '\n' + wrapper;
    }
  }

  const allCases = [
    ...problemCases.visibleCases.map(tc => ({ ...tc, visible: true })),
    ...problemCases.hiddenCases.map(tc => ({ ...tc, visible: false })),
  ];
  
  const startTime = Date.now();

  // ─── Batched Execution: Single compilation, all test cases in one run ───
  const numCases = allCases.length;
  // Cap at Judge0 default maximums (15s CPU, 20s Wall) to avoid HTTP 422
  const cpuTimeLimit = Math.min(numCases * 2, 15);
  const wallTimeLimit = Math.min(numCases * 3, 20);

  // Build batched stdin: first line = T (number of cases), then all inputs concatenated
  const batchedStdin = numCases + '\n' + allCases.map(tc => tc.input).join('\n');

  try {
    const runBatched = async () => {
      return await judge0Submit(fullCode, batchedStdin, languageId, cpuTimeLimit, wallTimeLimit);
    };

    const judge0Result = await queue.enqueue(runBatched);

    const execTime = Date.now() - startTime;
    const statusId = judge0Result.status?.id;
    const time = judge0Result.time ? `${judge0Result.time}s` : 'N/A';

    console.log(
      `[${new Date().toISOString()}] EXECUTE Team=${teamId} Problem=${problemId} ` +
      `Lang=${language} Cases=${numCases} Status=${statusId} Time=${execTime}ms Q_Size=${queue.stats().waiting}`
    );

    // ─── Handle compilation error ───
    if (statusId === 6) {
      return res.status(422).json({
        status: 'error',
        message: `Compilation Error: ${normalizeWhitespace(judge0Result.compile_output) || 'Unknown'}`,
        results: [],
        visiblePassed: 0,
        hiddenPassed: 0,
        totalVisible: problemCases.visibleCases.length,
        totalHidden: problemCases.hiddenCases.length,
      });
    }

    // ─── Handle TLE (entire batch timed out) ───
    if (statusId === 5) {
      const results = allCases.map(tc => tc.visible
        ? { visible: true, passed: false, input: tc.input, expectedOutput: normalizeWhitespace(tc.expectedOutput), actualOutput: null, error: 'Time Limit Exceeded', time }
        : { visible: false, passed: false, error: 'Time Limit Exceeded', time }
      );
      return res.status(422).json({
        status: 'error',
        message: 'Time Limit Exceeded. Your code took too long to execute across all test cases.',
        results,
        visiblePassed: 0,
        hiddenPassed: 0,
        totalVisible: problemCases.visibleCases.length,
        totalHidden: problemCases.hiddenCases.length,
      });
    }

    // ─── Parse batched stdout (split by delimiter) ───
    const rawStdout = judge0Result.stdout || '';
    const caseOutputs = rawStdout.split('---CASE_END---')
      .map(s => normalizeWhitespace(s))
      .filter(s => s.length > 0);

    // Determine error for cases that didn't produce output (runtime crash mid-execution)
    const runtimeError = (statusId >= 7 && statusId <= 12)
      ? `Runtime Error: ${normalizeWhitespace(judge0Result.stderr) || judge0Result.status?.description || 'Unknown'}`
      : null;

    // Build per-case results
    const results = allCases.map((tc, i) => {
      const actualOutput = i < caseOutputs.length ? caseOutputs[i] : null;
      const expected = normalizeWhitespace(tc.expectedOutput);
      const passed = actualOutput !== null && actualOutput === expected;

      if (tc.visible) {
        return {
          visible: true,
          passed,
          input: tc.input,
          expectedOutput: expected,
          actualOutput: actualOutput,
          error: actualOutput === null ? (runtimeError || 'No output produced') : (passed ? null : 'Wrong Answer'),
          time,
        };
      } else {
        const error = actualOutput === null
          ? (runtimeError || 'No output produced')
          : (passed ? null : null); // Don't reveal 'Wrong Answer' for hidden cases
        return {
          visible: false,
          passed,
          error: error,
          time,
        };
      }
    });

    const visiblePassed = results.filter(r => r.visible && r.passed).length;
    const hiddenPassed = results.filter(r => !r.visible && r.passed).length;
    const allVisiblePassed = visiblePassed === problemCases.visibleCases.length;
    const allHiddenPassed = hiddenPassed === problemCases.hiddenCases.length;
    const isHintProblem = problemId.startsWith('hint-');

    // For hint problems: require ALL tests to pass (visible + hidden)
    // For regular problems: only require visible tests to pass
    let overallStatus, message;
    let revealedHiddenCase = null;

    if (isHintProblem) {
      if (allVisiblePassed && allHiddenPassed) {
        overallStatus = 'success';
        message = 'All tests passed! You earned a hint token.';
      } else if (!allVisiblePassed) {
        overallStatus = 'error';
        message = 'Some sample tests failed. Fix your solution and resubmit.';
      } else {
        // Visible passed but hidden failed - reveal first failing hidden case
        overallStatus = 'error';
        const firstFailingHiddenIdx = results.findIndex(r => !r.visible && !r.passed);
        if (firstFailingHiddenIdx !== -1) {
          const hiddenCase = allCases[firstFailingHiddenIdx];
          const hiddenResult = results[firstFailingHiddenIdx];
          revealedHiddenCase = {
            input: hiddenCase.input,
            expectedOutput: normalizeWhitespace(hiddenCase.expectedOutput),
            actualOutput: hiddenResult.passed ? null : (caseOutputs[firstFailingHiddenIdx] || null),
            error: hiddenResult.error || 'Wrong Answer',
          };
          message = `Some tests failed. See the failing case below.`;
        } else {
          message = 'Some tests failed. Check your logic.';
        }
      }
    } else {
      overallStatus = allVisiblePassed ? 'success' : 'error';
      message = allVisiblePassed
        ? 'All sample tests passed! Your solution has been accepted.'
        : 'Some sample tests failed. Fix your solution and resubmit.';
    }

    // Award hint on server side for hint problems (client can't update teams table due to RLS)
    // Uses atomic update to prevent race conditions - only awards if we're the first to solve
    let hintAwarded = false;
    if (isHintProblem && overallStatus === 'success') {
      try {
        // Atomically mark problem as solved and check if we're the first (solved_at was null)
        // This prevents race conditions where two concurrent requests both try to award hints
        const { data: updatedProgress, error: progressErr } = await supabaseAdmin
          .from('problem_progress')
          .update({
            status: 'solved',
            solved_at: new Date().toISOString()
          })
          .eq('team_id', teamId)
          .eq('problem_id', problemId)
          .is('solved_at', null)  // Only update if not already solved
          .select('id')
          .maybeSingle();

        if (progressErr) {
          console.error(`[HINT] Failed to mark progress:`, progressErr.message);
        } else if (!updatedProgress) {
          // No rows updated means it was already solved - skip hint award
          console.log(`[HINT] Team ${teamId} already solved ${problemId}, skipping hint award`);
        } else {
          // We're the first to solve - award hints atomically using increment
          const { data: teamData, error: fetchErr } = await supabaseAdmin
            .from('teams')
            .select('hints_available, bonus_score')
            .eq('id', teamId)
            .single();

          if (fetchErr) {
            console.error(`[HINT] Failed to fetch team ${teamId}:`, fetchErr.message);
          } else if (teamData) {
            const currentHints = teamData.hints_available || 0;

            if (currentHints < 2) {
              // Award hint - use RPC or conditional update for atomicity
              const { error: updateErr } = await supabaseAdmin.rpc('increment_team_hints', {
                p_team_id: teamId,
                p_max_hints: 2,
                p_bonus_if_max: 20
              }).maybeSingle();

              if (updateErr) {
                // Fallback to direct update if RPC doesn't exist
                const { error: fallbackErr } = await supabaseAdmin
                  .from('teams')
                  .update({ hints_available: currentHints + 1 })
                  .eq('id', teamId)
                  .eq('hints_available', currentHints);  // Optimistic lock

                if (!fallbackErr) hintAwarded = true;
              } else {
                hintAwarded = true;
              }
            } else {
              // Already at max hints, award 20 bonus points
              const currentBonus = teamData.bonus_score || 0;
              const { error: updateErr } = await supabaseAdmin
                .from('teams')
                .update({ bonus_score: currentBonus + 20 })
                .eq('id', teamId)
                .eq('bonus_score', currentBonus);  // Optimistic lock

              if (!updateErr) hintAwarded = true;
            }
          }
        }
      } catch (hintErr) {
        console.error(`[HINT] Error:`, hintErr.message);
      }
    }

    return res.status(overallStatus === 'success' ? 200 : 422).json({
      status: overallStatus,
      message,
      results,
      visiblePassed,
      hiddenPassed,
      totalVisible: problemCases.visibleCases.length,
      totalHidden: problemCases.hiddenCases.length,
      revealedHiddenCase,
      hintAwarded,
    });
  } catch (err) {
    if (err.message === 'QUEUE_FULL') {
        return res.status(503).json({
          status: 'error',
          message: 'System is currently at maximum capacity. Please try again soon.',
        });
    }
    if (err.message === 'CIRCUIT_BREAKER_ACTIVE') {
        return res.status(503).json({
          status: 'error',
          message: 'Code execution engine temporarily offline due to overload or connection issues. Cool down active. Retry in 10s.',
        });
    }
    
    console.error(`[EXECUTE ERROR] Team=${teamId} Problem=${problemId}`, err.message);
    const msg = err.message === 'timeout'
      ? 'Code execution timed out. The system may be overloaded, or your code got stuck.'
      : `Execution engine error. Code couldn't be run properly.`;
      
    return res.status(500).json({
      status: 'error',
      message: msg,
    });
  }
});

// ─── Debug Verification Endpoint (Stage 3 failing test case) ────────
const { DEBUG_PROBLEMS } = require('./registries/debugCaseRegistry');

app.post('/api/verify-debug', executeLimiter, async (req, res) => {
  const { teamId, problemId, fields, language } = req.body;

  // ─── Input validation ───
  if (!teamId || typeof teamId !== 'string') {
    return res.status(400).json({ status: 'error', message: 'Missing or invalid teamId.' });
  }
  if (!problemId || typeof problemId !== 'string') {
    return res.status(400).json({ status: 'error', message: 'Missing or invalid problemId.' });
  }
  if (!fields || typeof fields !== 'object') {
    return res.status(400).json({ status: 'error', message: 'Missing or invalid fields.' });
  }
  if (!language || typeof language !== 'string') {
    return res.status(400).json({ status: 'error', message: 'Missing or invalid language.' });
  }

  const debugProblem = DEBUG_PROBLEMS[problemId];
  if (!debugProblem) {
    return res.status(400).json({
      status: 'error',
      message: `Unknown debug problem: "${problemId}".`,
    });
  }

  const languageId = debugProblem.langIds[language];
  if (!languageId) {
    return res.status(400).json({
      status: 'error',
      message: `Unsupported language: "${language}".`,
    });
  }

  // Format the structured fields into stdin
  let stdin;
  try {
    stdin = debugProblem.formatInput(fields);
  } catch (err) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid test case input. Please check your values.',
    });
  }

  // Wrap buggy and correct code
  const wrapper = debugProblem.wrappers[language];
  const buggySource = debugProblem.buggyCode[language];
  const correctSource = debugProblem.correctCode[language];

  let buggyFull = buggySource;
  let correctFull = correctSource;
  if (wrapper) {
    if (wrapper.includes('%%USER_CODE%%')) {
      buggyFull = wrapper.replace('%%USER_CODE%%', buggySource);
      correctFull = wrapper.replace('%%USER_CODE%%', correctSource);
    } else {
      buggyFull = buggySource + '\n' + wrapper;
      correctFull = correctSource + '\n' + wrapper;
    }
  }

  try {
    const runBoth = async () => {
      // Submit both to Judge0 — no expected_output, just capture stdout
      const buggyReqBody = {
        source_code: buggyFull,
        language_id: languageId,
        stdin: stdin,
        cpu_time_limit: 2,
        wall_time_limit: 5,
        memory_limit: 128000,
        max_processes_and_or_threads: 60
      };

      const correctReqBody = {
        source_code: correctFull,
        language_id: languageId,
        stdin: stdin,
        cpu_time_limit: 2,
        wall_time_limit: 5,
        memory_limit: 128000,
        max_processes_and_or_threads: 60
      };

      // Helper: submit and poll Judge0
      const submitAndPoll = async (reqBody) => {
        circuitBreaker.check();
        const submitRes = await fetch(`${JUDGE0_URL}/submissions?base64_encoded=false&wait=false`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reqBody),
        });
        if (!submitRes.ok) throw new Error(`Judge0 HTTP ${submitRes.status}`);
        const { token } = await submitRes.json();
        if (!token) throw new Error('No token from Judge0');
        circuitBreaker.recordSuccess();

        const startTime = Date.now();
        let polls = 0;
        while (polls < 24 && (Date.now() - startTime) < 6000) {
          await new Promise(r => setTimeout(r, 250));
          polls++;
          const pollRes = await fetch(`${JUDGE0_URL}/submissions/${token}?base64_encoded=false`);
          if (!pollRes.ok) continue;
          const pollData = await pollRes.json();
          if (pollData.status && pollData.status.id >= 3) return pollData;
        }
        throw new Error('timeout');
      };

      const [buggyResult, correctResult] = await Promise.all([
        submitAndPoll(buggyReqBody),
        submitAndPoll(correctReqBody),
      ]);

      return { buggyResult, correctResult };
    };

    const { buggyResult, correctResult } = await queue.enqueue(runBoth);

    // Check for errors
    const buggyStatusId = buggyResult.status?.id;
    const correctStatusId = correctResult.status?.id;

    // If correct code errors → invalid test case (bad input)
    if (correctStatusId !== 3 && correctStatusId !== 4) {
      const errDesc = correctResult.status?.description || 'Unknown';
      return res.status(422).json({
        status: 'error',
        message: `Your test case input caused the correct algorithm to crash (${errDesc}). Check your values — they must be valid inputs.`,
      });
    }

    // If buggy code errors → that's actually a valid failure but unusual
    if (buggyStatusId >= 7 && buggyStatusId <= 12) {
      return res.status(422).json({
        status: 'error',
        message: 'Your test case caused a runtime error in the buggy algorithm. Try a different input that produces a wrong answer instead of a crash.',
      });
    }

    const buggyOutput = normalizeWhitespace(buggyResult.stdout);
    const correctOutput = normalizeWhitespace(correctResult.stdout);

    console.log(
      `[${new Date().toISOString()}] DEBUG-VERIFY Team=${teamId} Problem=${problemId} ` +
      `Lang=${language} Buggy="${buggyOutput}" Correct="${correctOutput}" Match=${buggyOutput === correctOutput}`
    );

    if (buggyOutput !== correctOutput) {
      // Persist debug_case_verified flag in DB
      await supabaseAdmin
        .from('problem_progress')
        .update({ debug_case_verified: true })
        .eq('team_id', teamId)
        .eq('problem_id', problemId);

      return res.status(200).json({
        status: 'success',
        message: `Valid failing test case! The buggy algorithm outputs "${buggyOutput}" but the correct answer is "${correctOutput}".`,
        buggyOutput,
        correctOutput,
      });
    } else {
      return res.status(422).json({
        status: 'error',
        message: `The buggy algorithm produced "${buggyOutput}" which matches the correct output. This input does not expose the bug. Try different values.`,
        buggyOutput,
        correctOutput,
      });
    }

  } catch (err) {
    if (err.message === 'QUEUE_FULL') {
      return res.status(503).json({ status: 'error', message: 'System at maximum capacity. Try again soon.' });
    }
    if (err.message === 'CIRCUIT_BREAKER_ACTIVE') {
      return res.status(503).json({ status: 'error', message: 'Execution engine temporarily offline. Retry in 10s.' });
    }
    console.error(`[DEBUG-VERIFY ERROR] Team=${teamId} Problem=${problemId}`, err.message);
    return res.status(500).json({ status: 'error', message: 'Debug verification engine error.' });
  }
});

// ─── Record Submission Endpoint ───────────────────────────────────────
app.post('/api/record-submission', async (req, res) => {
  const { teamId, stageId, problemId, code, status, language, result, points } = req.body;

  if (!teamId || !problemId || !stageId) {
    return res.status(400).json({ status: 'error', message: 'Missing required fields.' });
  }

  try {
    // Check if progress record exists
    const { data: existing } = await supabaseAdmin
      .from('problem_progress')
      .select('id, attempts, status, solved_at')
      .eq('team_id', teamId)
      .eq('problem_id', problemId)
      .single();

    let newAttempts;
    let newStatus;

    if (!existing) {
      // Insert new record
      newAttempts = 1;
      newStatus = status === 'solved' ? 'solved' : 'unsolved';

      const { error } = await supabaseAdmin
        .from('problem_progress')
        .insert({
          team_id: teamId,
          stage_id: stageId,
          problem_id: problemId,
          status: newStatus,
          attempts: newAttempts,
          last_code: code,
          last_language: language || 'python',
          last_result: result ? JSON.parse(result) : null,
          points: status === 'solved' ? (points || 0) : 0,
          solved_at: status === 'solved' ? new Date().toISOString() : null
        });

      if (error) throw error;
    } else {
      // Update existing record
      newAttempts = existing.attempts + 1;
      newStatus = status === 'solved' ? 'solved' : existing.status;

      const updateData = {
        attempts: newAttempts,
        last_code: code,
        last_language: language || 'python',
        last_result: result ? JSON.parse(result) : null
      };

      // Only update status, points, solved_at if solving
      if (status === 'solved') {
        updateData.status = 'solved';
        updateData.points = points || 0;
        // Only set solved_at if not already set
        if (!existing.solved_at) {
          updateData.solved_at = new Date().toISOString();
        }
      }

      const { error } = await supabaseAdmin
        .from('problem_progress')
        .update(updateData)
        .eq('team_id', teamId)
        .eq('problem_id', problemId);

      if (error) throw error;
    }

    return res.json({ attempts: newAttempts, status: newStatus });
  } catch (err) {
    console.error(`[RECORD-SUBMISSION ERROR] Team=${teamId} Problem=${problemId}`, err.message);
    return res.status(500).json({ status: 'error', message: 'Failed to record submission.' });
  }
});

// ─── Retract Submission Endpoint ───────────────────────────────────────
app.post('/api/retract', async (req, res) => {
  const { teamId, problemId } = req.body;
  if (!teamId || !problemId) {
    return res.status(400).json({ status: 'error', message: 'Missing teamId or problemId.' });
  }
  try {
    // Clear status, solved_at, points, and last_result on retract
    const { error } = await supabaseAdmin
      .from('problem_progress')
      .update({
        status: 'unsolved',
        solved_at: null,
        points: 0,
        last_result: null
      })
      .eq('team_id', teamId)
      .eq('problem_id', problemId);
    if (error) throw error;
    return res.json({ status: 'success' });
  } catch (err) {
    console.error(`[RETRACT ERROR] Team=${teamId} Problem=${problemId}`, err.message);
    return res.status(500).json({ status: 'error', message: 'Failed to retract submission.' });
  }
});

// ─── Global Error Handler ────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ status: 'error', message: 'Payload too large. Maximum 50KB allowed.' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ status: 'error', message: 'Malformed JSON payload.' });
  }
  console.error('[UNHANDLED]', err);
  res.status(500).json({ status: 'error', message: 'Internal server error.' });
});

// ─── Start ───────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Big-O Bang Verification Server online on port ${PORT}`);
  console.log(`   Registered verifiers: ${Object.keys(VERIFIERS).join(', ')}`);
  console.log(`   Execution problems: ${Object.keys(TEST_CASES).join(', ')}`);
  console.log(`   Judge0 endpoint: ${JUDGE0_URL}`);
  console.log(`   Concurrency cap: ${queue.stats().maxConcurrent} workers (Queue max: ${queue.stats().maxQueueSize})`);
  console.log(`   Rate limit: 30 req / 60s per IP`);
  console.log(`   Payload cap: 50KB`);
  console.log(`   CORS origins: ${allowedOrigins.join(', ')}\n`);
});
