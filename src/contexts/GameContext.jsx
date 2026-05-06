import { createContext, useState, useContext, useCallback, useEffect, useRef } from 'react';
import { STAGES } from '../data/problems';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const GameContext = createContext();

// Points configuration matching server
const POINTS_CONFIG = {
  '1-1': { base: 20, split: false },
  '1-2': { base: 20, split: false },
  '1-3': { base: 20, split: false },
  '1-4': { base: 20, split: false },
  '2-1': { base: 30, split: true },
  '2-2': { base: 50, split: true },
  '2-3': { base: 75, split: true },
  '3-1': { base: 100, split: true },
  '3-2': { base: 100, split: true },
  'hint-1': { base: 20, isHint: true },
  'hint-2': { base: 20, isHint: true },
  'hint-3': { base: 20, isHint: true },
};

const buildInitialProgress = () => {
  const p = {};
  STAGES.forEach(s => { 
    const visibleCount = s.problems.filter(prob => !prob.isHidden).length;
    p[s.id] = { solved: [], total: visibleCount }; 
  });
  return p;
};

export const GameProvider = ({ children }) => {
  const { session, userProfile, userRole } = useAuth();
  const { addToast } = useToast();

  const [currentLevel, setCurrentLevel] = useState(1);
  const [teamName, setTeamName] = useState('UNASSIGNED');
  const [teamId, setTeamId] = useState(null);
  const [levelProgress, setLevelProgress] = useState(buildInitialProgress());
  const [hints, setHints] = useState({ available: 0, bonusPoints: 0 });
  const [globalPhase, setGlobalPhase] = useState('pre_launch');
  const [isGlobalPaused, setIsGlobalPaused] = useState(false);
  const [globalMessage, setGlobalMessage] = useState(null);
  const [isGlobalLoaded, setIsGlobalLoaded] = useState(false);
  const [isDisqualified, setIsDisqualified] = useState(false);
  const [submissionCounts, setSubmissionCounts] = useState({});
  const [problemHints, setProblemHints] = useState({});
  const [savedResults, setSavedResults] = useState({});    // { [problemId]: lastResultJSON }
  const [savedCode, setSavedCode] = useState({});           // { [problemId]: { code, language } }
  const [debugVerified, setDebugVerified] = useState({});   // { [problemId]: true }
  const lastBroadcastId = useRef(null);
  const lastAnnouncementId = useRef((() => {
    try { return sessionStorage.getItem('lastAnnouncementId'); } catch { return null; }
  })());

  useEffect(() => {
    if (!userProfile?.team_id || userRole === 'admin') return;

    const tid = userProfile.team_id;
    setTeamId(tid);

    const loadData = async () => {
      try {
        const { data: team } = await supabase.from('teams').select('*').eq('id', tid).single();
        if (team) {
          setTeamName(team.name);
          setHints({ available: team.hints_available, bonusPoints: team.bonus_score });
        }

        const { data: prog } = await supabase.from('problem_progress').select('*').eq('team_id', tid);
        if (prog) {
          const newProg = buildInitialProgress();
          const counts = {};
          const hintMap = {};
          const results = {};
          const codes = {};
          const debugVerifiedMap = {};
          prog.forEach(p => {
            counts[p.problem_id] = p.attempts || 0;
            if (p.hints_used) hintMap[p.problem_id] = p.hints_used;
            if (p.last_result) results[p.problem_id] = p.last_result;
            if (p.last_code) codes[p.problem_id] = { code: p.last_code, language: p.last_language || 'python' };
            if (p.debug_case_verified) debugVerifiedMap[p.problem_id] = true;
            if (p.status === 'solved' && newProg[p.stage_id]) {
              newProg[p.stage_id].solved.push(p.problem_id);
            }
          });
          setLevelProgress(newProg);
          setSubmissionCounts(counts);
          setProblemHints(hintMap);
          setSavedResults(results);
          setSavedCode(codes);
          setDebugVerified(debugVerifiedMap);
        }
      } catch (err) {
        console.error('Failed to load game data:', err);
      }
    };
    loadData();
  }, [userRole, userProfile]);

  useEffect(() => {
    const pollStates = async () => {
      try {
        const { data: globalData } = await supabase.from('global_settings').select('current_phase, global_message, is_paused').eq('id', 1).single();
        if (globalData) {
           setGlobalPhase(globalData.current_phase);
           setIsGlobalPaused(globalData.is_paused);
           if (globalData.global_message) {
              try {
                 setGlobalMessage(JSON.parse(globalData.global_message));
              } catch(e) {
                 setGlobalMessage(null);
              }
           } else {
              setGlobalMessage(null);
           }
        }

        if (teamId) {
            const { data: teamData } = await supabase.from('teams').select('is_disqualified, hints_available').eq('id', teamId).single();
            if (teamData) {
              setIsDisqualified(teamData.is_disqualified);
              setHints(prev => ({ ...prev, available: teamData.hints_available }));
            }

            // Sync problem progress with teammates
            const { data: prog } = await supabase.from('problem_progress').select('problem_id, stage_id, status, attempts').eq('team_id', teamId);
            if (prog) {
              const newProg = buildInitialProgress();
              const counts = {};
              prog.forEach(p => {
                counts[p.problem_id] = p.attempts || 0;
                if (p.status === 'solved' && newProg[p.stage_id]) {
                  if (!newProg[p.stage_id].solved.includes(p.problem_id)) {
                    newProg[p.stage_id].solved.push(p.problem_id);
                  }
                }
              });
              setLevelProgress(newProg);
              setSubmissionCounts(counts);
            }
        }
        setIsGlobalLoaded(true);
      } catch (err) {
        console.error('Poll failed:', err);
      }
    };

    pollStates();
    const interval = setInterval(pollStates, teamId ? 15000 : 30000);
    return () => clearInterval(interval);
  }, [teamId]);

  // Show toast notification when a new hint broadcast arrives
  useEffect(() => {
    if (globalMessage?.type === 'HINT' && globalMessage.id && globalMessage.expiresAt > Date.now()) {
      if (lastBroadcastId.current !== globalMessage.id) {
        lastBroadcastId.current = globalMessage.id;
        const timeLeft = Math.ceil((globalMessage.expiresAt - Date.now()) / 1000);
        addToast(
          `EMERGENCY BROADCAST: Hint challenge available! ${Math.floor(timeLeft / 60)}m ${timeLeft % 60}s remaining.`,
          'broadcast',
          8000
        );
      }
    }
  }, [globalMessage, addToast]);

  // Show toast notification when admin sends an announcement (only if not expired)
  useEffect(() => {
    const ann = globalMessage?.announcement;
    // Must have id, text, AND a valid non-expired expiresAt
    if (ann?.id && ann.text && ann.expiresAt && ann.expiresAt > Date.now()) {
      const annIdStr = String(ann.id);
      if (lastAnnouncementId.current !== annIdStr) {
        lastAnnouncementId.current = annIdStr;
        try { sessionStorage.setItem('lastAnnouncementId', annIdStr); } catch {}
        addToast(ann.text, 'announcement', 10000);
      }
    }
  }, [globalMessage, addToast]);

  // Called on EVERY submission attempt (pass or fail)
  const recordSubmission = useCallback(async (stageId, problemId, code, status, language = 'python', resultObj = null) => {
    if (!teamId) return;

    let calculatedPoints = 0;
    if (status === 'solved') {
      const config = POINTS_CONFIG[problemId];
      if (config) {
        if (config.isHint) {
          // Hint problems: 0 points via points_earned
          // If team already had 2 hints, server adds 20 to bonus_score instead
          calculatedPoints = 0;
        } else if (config.split && resultObj) {
          // Stage 2/3: Points proportional to total test cases passed (visible + hidden)
          const totalPassed = (resultObj.visiblePassed || 0) + (resultObj.hiddenPassed || 0);
          const totalCases = (resultObj.totalVisible || 0) + (resultObj.totalHidden || 0);
          calculatedPoints = totalCases > 0 ? Math.round((totalPassed / totalCases) * config.base) : 0;
          console.log('[POINTS DEBUG]', {
            problemId,
            visiblePassed: resultObj.visiblePassed,
            hiddenPassed: resultObj.hiddenPassed,
            totalVisible: resultObj.totalVisible,
            totalHidden: resultObj.totalHidden,
            totalPassed,
            totalCases,
            base: config.base,
            calculatedPoints,
            resultObj
          });
        } else {
          // Stage 1: Full points only if answer was actually correct
          // (Stage 1 always marks as 'solved' but points depend on verification result)
          const isActuallyCorrect = resultObj && resultObj.status === 'success';
          calculatedPoints = isActuallyCorrect ? config.base : 0;
        }
      } else {
        // Fallback for unknown problems
        calculatedPoints = 20;
      }
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/record-submission`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId,
          stageId,
          problemId,
          code,
          status,
          language,
          result: resultObj ? JSON.stringify(resultObj) : null,
          points: calculatedPoints,
        })
      });

      if (!response.ok) {
        console.error('record_submission error:', response.statusText);
        return;
      }

      const result = await response.json();
      // result is { attempts: N, status: 'solved'|'unsolved' }
      if (result) {
        setSubmissionCounts(prev => ({
          ...prev,
          [problemId]: result.attempts
        }));
        // Use the DB-authoritative status (handles case where it was already solved)
        status = result.status;
      }
    } catch (err) {
      console.error('record_submission error:', err.message);
      return;
    }

    // Update local saved result
    if (resultObj) {
      setSavedResults(prev => ({ ...prev, [problemId]: resultObj }));
    }
    setSavedCode(prev => ({ ...prev, [problemId]: { code, language } }));

    if (status === 'solved') {
      setLevelProgress(prev => {
        const stage = prev[stageId];
        if (!stage || stage.solved.includes(problemId)) return prev;
        return { ...prev, [stageId]: { ...stage, solved: [...stage.solved, problemId] } };
      });

      // Hint awarding is handled server-side for security
      // Immediately refresh hints from DB when server confirms award
      if (problemId.startsWith('hint-') && resultObj?.hintAwarded) {
        const { data: freshTeam } = await supabase
          .from('teams')
          .select('hints_available, bonus_score')
          .eq('id', teamId)
          .single();
        if (freshTeam) {
          setHints({ available: freshTeam.hints_available || 0, bonusPoints: freshTeam.bonus_score || 0 });
        }
      }
    }
  }, [teamId]);

  const retractSubmission = useCallback(async (stageId, problemId) => {
    if (!teamId) return false;
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/retract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId, problemId })
      });
      
      if (res.ok) {
        // Update local state to mark it unsolved
        setLevelProgress(prev => {
          const stage = prev[stageId];
          if (!stage) return prev;
          return {
            ...prev,
            [stageId]: {
              ...stage,
              solved: stage.solved.filter(id => id !== problemId)
            }
          };
        });
        // Clear saved result so UI doesn't show old submission status
        setSavedResults(prev => {
          const updated = { ...prev };
          delete updated[problemId];
          return updated;
        });
        return true;
      }
    } catch (err) {
      console.error('Failed to retract submission:', err);
    }
    return false;
  }, [teamId]);

  const useHintOnProblem = useCallback(async (problemId, stageId) => {
    const currentOnProblem = problemHints[problemId] || 0;
    if (currentOnProblem >= 1) return;
    if (hints.available <= 0) return;

    setHints(prev => ({ ...prev, available: prev.available - 1 }));
    setProblemHints(prev => ({ ...prev, [problemId]: currentOnProblem + 1 }));

    if (teamId) {
      try {
        const { error: hintErr } = await supabase.rpc('increment_problem_hint', {
          p_team_id: teamId,
          p_problem_id: problemId,
          p_stage_id: stageId
        });
        if (hintErr) throw hintErr;
      } catch (err) {
        console.error('Failed to save hint usage:', err);
        setHints(prev => ({ ...prev, available: prev.available + 1 }));
        setProblemHints(prev => ({ ...prev, [problemId]: currentOnProblem }));
      }
    }
  }, [teamId, hints, problemHints]);

  const hintsRemaining = Math.max(0, hints.available);

  const isProblemSolved = useCallback((problemId) => {
    for (const stage of Object.values(levelProgress)) {
      if (stage.solved.includes(problemId)) return true;
    }
    return false;
  }, [levelProgress]);

  const totalSolved = Object.values(levelProgress).reduce((s, l) => s + l.solved.filter(id => !id.startsWith('hint-')).length, 0);
  const totalProblems = Object.values(levelProgress).reduce((s, l) => s + l.total, 0);

  const resetGame = useCallback(() => {
    setCurrentLevel(1);
    setLevelProgress(buildInitialProgress());
    setHints({ available: 0, bonusPoints: 0 });
    setDebugVerified({});
  }, []);

  return (
    <GameContext.Provider value={{
      currentLevel, setCurrentLevel, levelProgress, isProblemSolved,
      teamId, teamName, hints, hintsRemaining, useHintOnProblem,
      totalSolved, totalProblems, resetGame,
      globalPhase, isGlobalPaused, globalMessage, isGlobalLoaded, isDisqualified,
      submissionCounts, recordSubmission, retractSubmission, problemHints,
      savedResults, savedCode, debugVerified, setDebugVerified,
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => useContext(GameContext);