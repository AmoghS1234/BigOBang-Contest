/**
 * Frequency Array Partitioning — Verifier for Problem 1-2
 *
 * Quicksort with Lomuto partition, pivot = first element.
 *
 * Analysis for n = 5 unique integers:
 *   - WORST CASE: Already sorted (ascending) or reverse sorted.
 *     Total comparisons: n(n-1)/2 = 10 for n=5.
 *   - BEST CASE: Pivot lands in the middle each time.
 *     For n=5, best-case comparisons = 7 (4 + 2 + 1).
 */

const N = 5;
const WORST_CASE_COMPARISONS = (N * (N - 1)) / 2; // 10

function isolateFrequency(signals, startNode, endNode, counter) {
  const referenceFreq = signals[startNode];
  let boundary = startNode + 1;

  for (let currentNode = startNode + 1; currentNode <= endNode; currentNode++) {
    counter.count++;
    if (signals[currentNode] < referenceFreq) {
      [signals[currentNode], signals[boundary]] = [signals[boundary], signals[currentNode]];
      boundary++;
    }
  }

  [signals[startNode], signals[boundary - 1]] = [signals[boundary - 1], signals[startNode]];
  return boundary - 1;
}

function alignCommsArray(signals, startNode, endNode, counter) {
  if (startNode < endNode) {
    const syncPoint = isolateFrequency(signals, startNode, endNode, counter);
    alignCommsArray(signals, startNode, syncPoint - 1, counter);
    alignCommsArray(signals, syncPoint + 1, endNode, counter);
  }
}

function countComparisons(signals) {
  const copy = [...signals];
  const counter = { count: 0 };
  alignCommsArray(copy, 0, copy.length - 1, counter);
  return counter.count;
}

// Compute the theoretical minimum comparisons for any input of size N
function computeBestCaseComparisons(n) {
  // For quicksort with first-element pivot, best case is when pivot always
  // lands in the middle. For n=5: 4 + 2 + 1 = 7
  if (n <= 1) return 0;
  const pivotComparisons = n - 1;
  const leftSize = Math.floor((n - 1) / 2);
  const rightSize = n - 1 - leftSize;
  return pivotComparisons + computeBestCaseComparisons(leftSize) + computeBestCaseComparisons(rightSize);
}

const BEST_CASE_COMPARISONS = computeBestCaseComparisons(N); // 7 for n=5

function verify(submission) {
  const { bestCase, bestComplexity, bestSpace, worstCase, worstComplexity, worstSpace } = submission;

  // --- Validate bestCase ---
  if (!Array.isArray(bestCase) || bestCase.length !== N) {
    return { success: false, message: `Best-case array must contain exactly ${N} packet frequencies.` };
  }
  if (!bestCase.every(v => typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v))) {
    return { success: false, message: 'All packet frequencies must be finite integers.' };
  }
  const uniqueBest = new Set(bestCase);
  if (uniqueBest.size !== N) {
    return { success: false, message: `All ${N} best-case frequencies must be unique.` };
  }

  const bestComparisons = countComparisons(bestCase);
  if (bestComparisons > BEST_CASE_COMPARISONS) {
    return {
      success: false,
      message: `Best-case array produced ${bestComparisons} cycles. Expected ${BEST_CASE_COMPARISONS} or fewer. The alignment is not optimal.`,
    };
  }

  if (bestComplexity !== 'O(n log n)') {
    return { success: false, message: 'Incorrect Best-Case Time Complexity. When the pivot divides evenly, how does recursion depth relate to input size?' };
  }
  if (bestSpace !== 'O(log n)') {
    return { success: false, message: 'Incorrect Best-Case Space Complexity. Consider the maximum recursion depth when partitions are balanced.' };
  }

  // --- Validate worstCase ---
  if (!Array.isArray(worstCase) || worstCase.length !== N) {
    return { success: false, message: `Worst-case array must contain exactly ${N} packet frequencies.` };
  }
  if (!worstCase.every(v => typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v))) {
    return { success: false, message: 'All packet frequencies must be finite integers.' };
  }
  const uniqueWorst = new Set(worstCase);
  if (uniqueWorst.size !== N) {
    return { success: false, message: `All ${N} worst-case frequencies must be unique.` };
  }

  const worstComps = countComparisons(worstCase);
  if (worstComps !== WORST_CASE_COMPARISONS) {
    return {
      success: false,
      message: `Worst-case array produced ${worstComps} alignment cycles. Expected ${WORST_CASE_COMPARISONS}. The bottleneck hasn't been reached.`,
    };
  }

  if (worstComplexity !== 'O(n²)') {
    return { success: false, message: 'Incorrect Worst-Case Time Complexity. The bottleneck algorithm scales much worse than your estimate.' };
  }
  if (worstSpace !== 'O(n)') {
    return { success: false, message: 'Incorrect Worst-Case Space Complexity. Consider the maximum call stack depth when the algorithm degenerates.' };
  }

  return {
    success: true,
    message: 'Frequency array fully analyzed. Both best-case and worst-case scenarios confirmed and complexities verified. Comms restored.',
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

module.exports = { verify, schema, countComparisons, WORST_CASE_COMPARISONS, BEST_CASE_COMPARISONS };
