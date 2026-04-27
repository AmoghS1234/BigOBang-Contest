/**
 * Dual Signal Merge Engine — Verifier for Problem 1-4
 *
 * Simulates the merge step in Merge Sort to find the best-case execution bounds.
 */

const N = 3; // Length of each sorted array
const BEST_CASE_TARGET = 3; // One array completely empties before the other starts

function isSorted(arr) {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < arr[i - 1]) return false;
  }
  return true;
}

function countMainLoopComparisons(A, B) {
  let i = 0;
  let j = 0;
  let comparisons = 0;

  while (i < A.length && j < B.length) {
    comparisons++;
    if (A[i] < B[j]) {
      i++;
    } else {
      j++;
    }
  }

  return comparisons;
}

function verify(submission) {
  const { arrayA, arrayB, bestComplexity, bestSpace } = submission;

  if (!Array.isArray(arrayA) || arrayA.length !== N || !Array.isArray(arrayB) || arrayB.length !== N) {
    return { success: false, message: `Both signal streams must contain exactly ${N} integers each.` };
  }

  if (!arrayA.every(v => typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v)) ||
      !arrayB.every(v => typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v))) {
    return { success: false, message: 'All signal values must be finite integers.' };
  }

  if (!isSorted(arrayA)) {
    return { success: false, message: 'Signal stream A must be sorted in ascending order.' };
  }

  if (!isSorted(arrayB)) {
    return { success: false, message: 'Signal stream B must be sorted in ascending order.' };
  }

  // Combine arrays to check for uniqueness if required? The prompt doesn't strictly require
  // uniqueness across A and B, but it makes the best-case cleanly executable.
  
  const comparisons = countMainLoopComparisons(arrayA, arrayB);

  if (comparisons !== BEST_CASE_TARGET) {
    return {
      success: false,
      message: `These streams produced ${comparisons} core execution cycles. Expected an absolute minimum of ${BEST_CASE_TARGET}. The merge engine isn't achieving theoretical peak efficiency.`,
    };
  }

  if (bestComplexity !== 'O(n)') {
    return {
      success: false,
      message: 'Incorrect Time Complexity. How many total elements must be added to the result array globally?',
    };
  }

  if (bestSpace !== 'O(n)') {
    return {
      success: false,
      message: 'Incorrect Space Complexity. Consider what data structure the `result` variable builds up.',
    };
  }

  return {
    success: true,
    message: 'Signal processing path optimized. Best-case merge scenario confirmed. Latency minimized.',
  };
}

const schema = {
  arrayA: { type: 'array', length: N, elementType: 'number' },
  arrayB: { type: 'array', length: N, elementType: 'number' },
  bestComplexity: { type: 'string' },
  bestSpace: { type: 'string' },
};

module.exports = { verify, schema, countMainLoopComparisons, BEST_CASE_TARGET };
