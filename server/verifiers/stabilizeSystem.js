/**
 * Data Stabilization System — Verifier for Problem 1-3
 *
 * Simulates Insertion Sort to find the absolute worst-case operation count.
 */

const N = 5;
const WORST_CASE_TARGET = (N * (N - 1)) / 2; // 10

function countShifts(data) {
  const arr = [...data];
  const n = arr.length;
  let shifts = 0;

  for (let i = 1; i < n; i++) {
    let key = arr[i];
    let j = i - 1;
    
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j = j - 1;
      shifts++;
    }
    arr[j + 1] = key;
  }
  return shifts;
}

function verify(submission) {
  const { worstCase, worstComplexity, worstSpace } = submission;

  if (!Array.isArray(worstCase) || worstCase.length !== N) {
    return { success: false, message: `Data packet array must contain exactly ${N} integers.` };
  }
  if (!worstCase.every(v => typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v))) {
    return { success: false, message: 'All packet values must be finite integers.' };
  }

  const unique = new Set(worstCase);
  if (unique.size !== N) {
    return { success: false, message: `All ${N} packets must be unique values.` };
  }

  const shifts = countShifts(worstCase);

  if (shifts !== WORST_CASE_TARGET) {
    return {
      success: false,
      message: `Packet array produced ${shifts} stabilization shifts. Expected the absolute maximum of ${WORST_CASE_TARGET}. The system hasn't reached its breaking point.`,
    };
  }

  if (worstComplexity !== 'O(n²)') {
    return {
      success: false,
      message: 'Incorrect Time Complexity. Consider the total number of shifts as the packet size grows.',
    };
  }

  if (worstSpace !== 'O(1)') {
    return {
      success: false,
      message: 'Incorrect Space Complexity. Does the stabilization process require an entirely new array structure, or does it shift items in place?',
    };
  }

  return {
    success: true,
    message: 'Data packets mapped. Absolute worst-case scenario confirmed and documented. System resilience improved.',
  };
}

const schema = {
  worstCase: { type: 'array', length: N, elementType: 'number' },
  worstComplexity: { type: 'string' },
  worstSpace: { type: 'string' },
};

module.exports = { verify, schema, countShifts, WORST_CASE_TARGET };
