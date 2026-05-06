/**
 * Dual Signal Merge Engine — Verifier for Problem 1-4
 *
 * The merge algorithm always has O(n) time complexity regardless of input.
 * We accept any valid sorted arrays and just verify they understand the complexity.
 */

const N = 3; // Length of each sorted array

function isSorted(arr) {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < arr[i - 1]) return false;
  }
  return true;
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

  // --- Validate complexities (both should be O(n)) ---
  if (bestComplexity !== 'O(n)') {
    return { success: false, message: 'Incorrect Best-Case Time Complexity. The merge algorithm processes all elements regardless of input order.' };
  }
  if (bestSpace !== 'O(n)') {
    return { success: false, message: 'Incorrect Best-Case Space Complexity. The result array stores all elements.' };
  }
  if (worstComplexity !== 'O(n)') {
    return { success: false, message: 'Incorrect Worst-Case Time Complexity. The merge algorithm processes all elements regardless of input order.' };
  }
  if (worstSpace !== 'O(n)') {
    return { success: false, message: 'Incorrect Worst-Case Space Complexity. The result array stores all elements.' };
  }

  return {
    success: true,
    message: 'Correct! The merge algorithm always runs in O(n) time since every element must be processed.',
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

module.exports = { verify, schema };
