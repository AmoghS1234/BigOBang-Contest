const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

// Sanitize individual field values before submission
const sanitizeFieldInput = (value) => {
  if (typeof value !== 'string') return '';
  let clean = value
    .replace(/[`${}]/g, '')
    .replace(/<\/?script[^>]*>/gi, '')
    .replace(/\b(import|require|eval|exec|Function|setTimeout|setInterval)\b/gi, '')
    .replace(/\\x[0-9a-fA-F]{2}/g, '')
    .replace(/\\u[0-9a-fA-F]{4}/g, '');
  return clean.trim();
};

/**
 * Verify a Stage 1 analytic submission against the server's mathematical engine.
 */
export const verifySubmission = async (teamId, problemId, submission) => {
  const cleanSubmission = {};
  for (const [key, value] of Object.entries(submission)) {
    if (Array.isArray(value)) {
      const cleaned = value.map(v => typeof v === 'number' ? v : parseInt(v, 10));
      if (cleaned.some(v => !Number.isFinite(v))) {
        return {
          status: 'error',
          message: `Invalid value in ${key.replace(/([A-Z])/g, ' $1').toLowerCase()}. All elements must be integers.`,
        };
      }
      cleanSubmission[key] = cleaned;
    } else if (typeof value === 'string') {
      cleanSubmission[key] = sanitizeFieldInput(value);
    } else {
      cleanSubmission[key] = value;
    }
  }

  const res = await fetch(`${API_BASE}/api/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ teamId, problemId, submission: cleanSubmission }),
  });

  const data = await res.json();

  if (!res.ok && !data.message) {
    throw new Error(`Server returned ${res.status}`);
  }

  return {
    status: data.status || (res.ok ? 'success' : 'error'),
    message: data.message || 'Unknown response from verification engine.',
  };
};

/**
 * Execute code against the server's Judge0 engine.
 * Returns structured visible/hidden test case results.
 */
export const executeCode = async (teamId, problemId, code, language) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120000); // 120s timeout for multi-case execution

  try {
    const res = await fetch(`${API_BASE}/api/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teamId, problemId, code, language }),
      signal: controller.signal,
    });

    const data = await res.json();

    if (!res.ok && !data.message) {
      throw new Error(`Server returned ${res.status}`);
    }

    return {
      status: data.status || (res.ok ? 'success' : 'error'),
      message: data.message || 'Unknown response from execution engine.',
      results: data.results || [],
      visiblePassed: data.visiblePassed || 0,
      hiddenPassed: data.hiddenPassed || 0,
      totalVisible: data.totalVisible || 0,
      totalHidden: data.totalHidden || 0,
      revealedHiddenCase: data.revealedHiddenCase || null,
      hintAwarded: data.hintAwarded || false,
    };
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Code execution timed out. The server took too long to respond. Try simplifying your code or try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Verify a failing test case for Stage 3 debugging problems.
 * Sends structured field inputs; backend runs buggy vs correct code.
 */
export const verifyDebugCase = async (teamId, problemId, fields, language) => {
  const res = await fetch(`${API_BASE}/api/verify-debug`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ teamId, problemId, fields, language }),
  });

  const data = await res.json();

  if (!res.ok && !data.message) {
    throw new Error(`Server returned ${res.status}`);
  }

  return {
    status: data.status || (res.ok ? 'success' : 'error'),
    message: data.message || 'Unknown response from debug verification.',
    buggyOutput: data.buggyOutput,
    correctOutput: data.correctOutput,
  };
};