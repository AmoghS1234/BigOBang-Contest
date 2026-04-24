const API_BASE = import.meta.env.VITE_API_URL || '';
const JUDGE0_URL = import.meta.env.DEV ? '/judge0-bypass' : (import.meta.env.VITE_JUDGE0_URL || '');

// Sanitize individual field values before submission
const sanitizeFieldInput = (value) => {
  if (typeof value !== 'string') return '';
  // Strip anything that looks like code injection
  let clean = value
    .replace(/[`${}]/g, '')                    // template literals
    .replace(/<\/?script[^>]*>/gi, '')         // script tags
    .replace(/\b(import|require|eval|exec|Function|setTimeout|setInterval)\b/gi, '') // dangerous keywords
    .replace(/\\x[0-9a-fA-F]{2}/g, '')        // hex escapes
    .replace(/\\u[0-9a-fA-F]{4}/g, '');       // unicode escapes
  return clean.trim();
};

// Validate that a value looks like a comma-separated list of integers
const isValidIntegerList = (value) => {
  return /^-?\d+\s*(,\s*-?\d+\s*)*$/.test(value.trim());
};

export const verifySubmission = async (teamId, problemId, submission) => {
  // Sanitize all field values before sending
  const cleanSubmission = {};
  for (const [key, value] of Object.entries(submission)) {
    if (typeof value === 'string') {
      cleanSubmission[key] = sanitizeFieldInput(value);
    } else {
      cleanSubmission[key] = value;
    }
  }

  // Validate array-type fields (best_case, worst_case) match expected format
  const arrayFields = ['bestCase', 'worstCase'];
  for (const field of arrayFields) {
    if (cleanSubmission[field] && !isValidIntegerList(cleanSubmission[field])) {
      return {
        status: 'error',
        message: `Invalid format for ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}. Use a comma-separated list of integers like: 5, 4, 3, 2, 1`,
        executionTime: 'N/A',
      };
    }
  }

  const res = await fetch(`${API_BASE}/api/verify`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': '1'
    },
    body: JSON.stringify({ teamId, problemId, submission: cleanSubmission }),
  });

  const data = await res.json();

  if (!res.ok && !data.message) {
    throw new Error(`Server returned ${res.status}`);
  }

  return {
    status: data.status || (res.ok ? 'success' : 'error'),
    message: data.message || 'Unknown response from verification engine.',
    executionTime: data.executionTime || 'N/A',
  };
};

const fetchWithTimeout = (url, options, timeoutMs = 30000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
};

export const submitToJudge0 = async (code, stdin, expectedOut, languageId = 71) => {
  if (!JUDGE0_URL) {
    return {
      status: 'error',
      message: 'Judge0 server not configured. Set VITE_JUDGE0_URL in .env.local.',
      executionTime: 'N/A',
    };
  }

  const attempt = async () => {
    const createRes = await fetchWithTimeout(`${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': '1'
      },
      body: JSON.stringify({
        source_code: code,
        language_id: languageId,
        stdin: stdin,
        expected_output: expectedOut,
        cpu_time_limit: 5,
        memory_limit: 256000,
      }),
    }, 30000);

    if (createRes.status === 429) {
      throw new Error('RATE_LIMITED');
    }

    if (!createRes.ok) {
      throw new Error(`Judge0 returned ${createRes.status}`);
    }

    return createRes.json();
  };

  try {
    let result;
    try {
      result = await attempt();
    } catch (firstErr) {
      if (firstErr.message === 'RATE_LIMITED' || firstErr.name === 'AbortError') {
        await new Promise(r => setTimeout(r, 2000));
        result = await attempt();
      } else {
        throw firstErr;
      }
    }

    const statusId = result.status?.id;
    const time = result.time ? `${result.time}s` : 'N/A';

    if (statusId === 3) {
      return { status: 'success', message: 'All test cases passed. System restored.', executionTime: time };
    } else if (statusId === 4) {
      return { status: 'error', message: `Wrong Answer. Got: ${(result.stdout || '').trim()}`, executionTime: time };
    } else if (statusId === 5) {
      return { status: 'error', message: 'Time Limit Exceeded.', executionTime: time };
    } else if (statusId === 6) {
      return { status: 'error', message: `Compilation Error: ${result.compile_output || 'Unknown'}`, executionTime: 'N/A' };
    } else if (statusId >= 7 && statusId <= 12) {
      return { status: 'error', message: `Runtime Error: ${result.stderr || result.status?.description || 'Unknown'}`, executionTime: time };
    } else {
      return { status: 'error', message: result.status?.description || 'Unknown execution status.', executionTime: time };
    }
  } catch (err) {
    const msg = err.name === 'AbortError'
      ? 'Judge0 request timed out (30s). The server may be overloaded — try again.'
      : `Judge0 connection failed: ${err.message}`;
    return { status: 'error', message: msg, executionTime: 'N/A' };
  }
};