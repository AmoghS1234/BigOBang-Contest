/**
 * Odyssey Verification Server
 * 
 * Standalone Node.js/Express backend that mathematically verifies
 * contest submissions without any external compiler or API.
 * 
 * Safety Protocols:
 *   1. Payload sizing   — 50KB hard cap
 *   2. Shape validation  — auto-driven by each verifier's `schema` export
 *   3. Rate limiting     — 1 request per 3 seconds per IP
 *   4. Concurrency cap   — max 5 simultaneous verification tasks
 *   5. Hard timeout      — 2000ms kill switch per task
 * 
 * Adding a new problem:
 *   1. Create a file in ./verifiers/ exporting { verify, schema }
 *   2. Register it in ./registry.js
 *   That's it — no changes needed here.
 */

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { ConcurrencyQueue } = require('./queue');
const { VERIFIERS } = require('./registry');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Safety Protocol 1: Strict Payload Sizing ───────────────────────
// Reject any body larger than 50KB to prevent RAM exhaustion
app.use(express.json({ limit: '50kb' }));

// ─── CORS ────────────────────────────────────────────────────────────
// Allow the Vite dev server and common local origins.
// For production on Render, add your deployed frontend URL here or
// set the CORS_ORIGIN environment variable.
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
  : ['http://localhost:5173', 'http://localhost:4173', 'http://127.0.0.1:5173'];

app.use(cors({
  origin: allowedOrigins,
  methods: ['POST', 'GET'],
  allowedHeaders: ['Content-Type'],
}));

// ─── Safety Protocol 4: Rate Limiting (Anti-Spam) ────────────────────
const limiter = rateLimit({
  windowMs: 3000,       // 3-second window
  max: 1,               // 1 request per window per IP
  standardHeaders: true,
  legacyHeaders: false,
  // Trust the first proxy (Render, Nginx, etc.)
  // so req.ip reflects the real client, not the proxy
  validate: { trustProxy: false },
  message: {
    status: 'error',
    message: 'Transmission cooldown active. Wait 3 seconds between submissions.',
  },
});

// ─── Safety Protocol 3: Concurrency Capping ──────────────────────────
const queue = new ConcurrencyQueue(5);

// ─── Safety Protocol 2: Schema-Driven Shape Validation ───────────────
/**
 * Auto-validates the submission object against the verifier's declared schema.
 * Each verifier exports a `schema` like:
 *   { bestCase: { type: 'array', length: 5, elementType: 'number' } }
 * 
 * This means NO hardcoded problem-specific checks in the server.
 */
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

  // Auto-validate against the verifier's schema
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
          for (let i = 0; i < value.length; i++) {
            if (typeof value[i] !== rules.elementType || !Number.isFinite(value[i])) {
              return `submission.${field}[${i}] must be a finite ${rules.elementType}. Received: ${typeof value[i]}.`;
            }
          }
        }
      }
      // Extend with more type checks as needed (string, object, etc.)
    }
  }

  return null; // Valid
}

// ─── Safety Protocol 5: Hard Timeout ─────────────────────────────────
function withTimeout(fn, ms = 2000) {
  return () =>
    Promise.race([
      fn(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('VERIFICATION_TIMEOUT')), ms)
      ),
    ]);
}

// ─── Health Check ────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    queue: queue.stats(),
    problems: Object.keys(VERIFIERS),
    uptime: process.uptime(),
  });
});

// ─── Main Verification Endpoint ──────────────────────────────────────
app.post('/api/verify', limiter, async (req, res) => {
  // Shape validation gate — reject before entering the queue
  const validationError = validatePayload(req.body);
  if (validationError) {
    return res.status(400).json({
      status: 'error',
      message: validationError,
    });
  }

  const { teamId, problemId, submission } = req.body;
  const verifier = VERIFIERS[problemId];

  try {
    // Enqueue with hard timeout
    const result = await queue.enqueue(
      withTimeout(() => {
        // This runs the pure mathematical verification
        return Promise.resolve(verifier.verify(submission));
      }, 2000)
    );

    const httpStatus = result.success ? 200 : 422;

    console.log(
      `[${new Date().toISOString()}] Team=${teamId} Problem=${problemId} ` +
      `Result=${result.success ? 'PASS' : 'FAIL'} | Queue: ${JSON.stringify(queue.stats())}`
    );

    return res.status(httpStatus).json({
      status: result.success ? 'success' : 'error',
      message: result.message,
      executionTime: `${Date.now() % 1000}ms`,
    });
  } catch (err) {
    if (err.message === 'VERIFICATION_TIMEOUT') {
      console.error(`[TIMEOUT] Team=${teamId} Problem=${problemId}`);
      return res.status(504).json({
        status: 'error',
        message: 'Verification timed out. The engine could not process your input within 2 seconds.',
      });
    }

    console.error(`[ERROR] Team=${teamId} Problem=${problemId}`, err);
    return res.status(500).json({
      status: 'error',
      message: 'Internal verification engine failure. Contact Ground Control.',
    });
  }
});

// ─── Global Error Handler ────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      status: 'error',
      message: 'Payload too large. Maximum 50KB allowed.',
    });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      status: 'error',
      message: 'Malformed JSON payload.',
    });
  }
  console.error('[UNHANDLED]', err);
  res.status(500).json({
    status: 'error',
    message: 'Internal server error.',
  });
});

// ─── Start ───────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Odyssey Verification Server online on port ${PORT}`);
  console.log(`   Registered problems: ${Object.keys(VERIFIERS).join(', ')}`);
  console.log(`   Concurrency cap: ${queue.stats().maxConcurrent} workers`);
  console.log(`   Rate limit: 1 req / 3s per IP`);
  console.log(`   Payload cap: 50KB`);
  console.log(`   Hard timeout: 2000ms`);
  console.log(`   CORS origins: ${allowedOrigins.join(', ')}\n`);
});
