/**
 * Dual Signal Merge Engine — Verifier for Problem 1-4
 *
 * Simulates the merge step of Merge Sort.
 *
 * For two sorted arrays A and B of size 3 each:
 *   - BEST CASE: One array's values are all less than the other's.
 *     The main loop exits after min(|A|,|B|) = 3 comparisons.
 *   - WORST CASE: Values interleave perfectly.
 *     The main loop runs |A|+|B|-1 = 5 comparisons.
 */

const N = 3; // Length of each sorted array
const BEST_CASE_TARGET = 3;
const WORST_CASE_TARGET = 5; // 2*N - 1 = 5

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
  const { bestArrayA, bestArrayB, bestComplexity, bestSpace,
          worstArrayA, worstArrayB, worstComplexity, worstSpace } = submission;

  // --- Validate best-case arrays ---
  if (!Array.isArray(bestArrayA) || bestArrayA.length !== N || !Array.isArray(bestArrayB) || bestArrayB.length !== N) {
    return { success: false, message: `Both best-case signal streams must contain exactly ${N} integers each.` };
  }
  if (!bestArrayA.every(v => typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v)) ||
      !bestArrayB.every(v => typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v))) {
    return { success: false, message: 'All signal values must be finite integers.' };
  }
  if (!isSorted(bestArrayA)) {
    return { success: false, message: 'Best-case Array A must be sorted in ascending order.' };
  }
  if (!isSorted(bestArrayB)) {
    return { success: false, message: 'Best-case Array B must be sorted in ascending order.' };
  }

  const bestComparisons = countMainLoopComparisons(bestArrayA, bestArrayB);
  if (bestComparisons !== BEST_CASE_TARGET) {
    return {
      success: false,
      message: `Best-case produced ${bestComparisons} comparisons. Expected ${BEST_CASE_TARGET}. The merge engine isn't at peak efficiency.`,
    };
  }

  if (bestComplexity !== 'O(n)') {
    return { success: false, message: 'Incorrect Best-Case Time Complexity. Even in the best case, how many elements are appended to the result?' };
  }
  if (bestSpace !== 'O(n)') {
    return { success: false, message: 'Incorrect Best-Case Space Complexity. The result array stores all elements regardless.' };
  }

  // --- Validate worst-case arrays ---
  if (!Array.isArray(worstArrayA) || worstArrayA.length !== N || !Array.isArray(worstArrayB) || worstArrayB.length !== N) {
    return { success: false, message: `Both worst-case signal streams must contain exactly ${N} integers each.` };
  }
  if (!worstArrayA.every(v => typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v)) ||
      !worstArrayB.every(v => typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v))) {
    return { success: false, message: 'All signal values must be finite integers.' };
  }
  if (!isSorted(worstArrayA)) {
    return { success: false, message: 'Worst-case Array A must be sorted in ascending order.' };
  }
  if (!isSorted(worstArrayB)) {
    return { success: false, message: 'Worst-case Array B must be sorted in ascending order.' };
  }

  const worstComparisons = countMainLoopComparisons(worstArrayA, worstArrayB);
  if (worstComparisons !== WORST_CASE_TARGET) {
    return {
      success: false,
      message: `Worst-case produced ${worstComparisons} comparisons. Expected ${WORST_CASE_TARGET}. The merge engine isn't at its worst.`,
    };
  }

  if (worstComplexity !== 'O(n)') {
    return { success: false, message: 'Incorrect Worst-Case Time Complexity. Even in the worst case, each element is visited at most once.' };
  }
  if (worstSpace !== 'O(n)') {
    return { success: false, message: 'Incorrect Worst-Case Space Complexity. The result array always stores all elements.' };
  }

  return {
    success: true,
    message: 'Signal processing fully analyzed. Both best-case and worst-case merge scenarios confirmed. Latency optimized.',
  };
}

const schema = {
  bestArrayA: { type: 'array', length: N, elementType: 'number' },
  bestArrayB: { type: 'array', length: N, elementType: 'number' },
  bestComplexity: { type: 'string' },
  bestSpace: { type: 'string' },
  worstArrayA: { type: 'array', length: N, elementType: 'number' },
  worstArrayB: { type: 'array', length: N, elementType: 'number' },
  worstComplexity: { type: 'string' },
  worstSpace: { type: 'string' },
};

module.exports = { verify, schema, countMainLoopComparisons, BEST_CASE_TARGET, WORST_CASE_TARGET };
