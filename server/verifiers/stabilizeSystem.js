/**
 * Data Stabilization System — Verifier for Problem 1-3
 *
 * Simulates Insertion Sort.
 * - Worst case: reverse-sorted → n(n-1)/2 shifts = 10 for n=5
 * - Best case: already sorted → 0 shifts
 */

const N = 5;
const WORST_CASE_TARGET = (N * (N - 1)) / 2; // 10
const BEST_CASE_TARGET = 0;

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
  const { bestCase, bestComplexity, bestSpace, worstCase, worstComplexity, worstSpace } = submission;

  // --- Validate bestCase ---
  if (!Array.isArray(bestCase) || bestCase.length !== N) {
    return { success: false, message: `Best-case array must contain exactly ${N} integers.` };
  }
  if (!bestCase.every(v => typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v))) {
    return { success: false, message: 'All values must be finite integers.' };
  }
  const uniqueBest = new Set(bestCase);
  if (uniqueBest.size !== N) {
    return { success: false, message: `All ${N} best-case values must be unique.` };
  }

  const bestShifts = countShifts(bestCase);
  if (bestShifts !== BEST_CASE_TARGET) {
    return {
      success: false,
      message: `Best-case array produced ${bestShifts} shifts. Expected ${BEST_CASE_TARGET}. The system isn't at its best.`,
    };
  }

  if (bestComplexity !== 'O(n)') {
    return { success: false, message: 'Incorrect Best-Case Time Complexity. When no shifts happen, the outer loop still runs. How many times?' };
  }
  if (bestSpace !== 'O(1)') {
    return { success: false, message: 'Incorrect Best-Case Space Complexity. The algorithm works in-place regardless of input.' };
  }

  // --- Validate worstCase ---
  if (!Array.isArray(worstCase) || worstCase.length !== N) {
    return { success: false, message: `Worst-case array must contain exactly ${N} integers.` };
  }
  if (!worstCase.every(v => typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v))) {
    return { success: false, message: 'All values must be finite integers.' };
  }
  const uniqueWorst = new Set(worstCase);
  if (uniqueWorst.size !== N) {
    return { success: false, message: `All ${N} worst-case values must be unique.` };
  }

  const worstShifts = countShifts(worstCase);
  if (worstShifts !== WORST_CASE_TARGET) {
    return {
      success: false,
      message: `Worst-case array produced ${worstShifts} shifts. Expected ${WORST_CASE_TARGET}. The system hasn't reached its breaking point.`,
    };
  }

  if (worstComplexity !== 'O(n²)') {
    return { success: false, message: 'Incorrect Worst-Case Time Complexity. Consider the total number of shifts as packet size grows.' };
  }
  if (worstSpace !== 'O(1)') {
    return { success: false, message: 'Incorrect Worst-Case Space Complexity. The stabilization process shifts items in place.' };
  }

  return {
    success: true,
    message: 'Data packets fully analyzed. Both best-case and worst-case confirmed. System resilience improved.',
  };
}

const schema = {
  bestCase: { type: 'array', length: N, elementType: 'number' },
  bestComplexity: { type: 'string' },
  bestSpace: { type: 'string' },
  worstCase: { type: 'array', length: N, elementType: 'number' },
  worstComplexity: { type: 'string' },
  worstSpace: { type: 'string' },
};

module.exports = { verify, schema, countShifts, WORST_CASE_TARGET, BEST_CASE_TARGET };
