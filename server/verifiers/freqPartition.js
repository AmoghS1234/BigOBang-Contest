/**
 * Frequency Array Partitioning — Verifier for Problem 1-2
 *
 * Python original (Quicksort with Lomuto partition, pivot = first element):
 *   def align_comms_array(signals, start_node, end_node):
 *       if start_node < end_node:
 *           sync_point = isolate_frequency(signals, start_node, end_node)
 *           align_comms_array(signals, start_node, sync_point - 1)
 *           align_comms_array(signals, sync_point + 1, end_node)
 *
 *   def isolate_frequency(signals, start_node, end_node):
 *       reference_freq = signals[start_node]
 *       boundary = start_node + 1
 *       for current_node in range(start_node + 1, end_node + 1):
 *           if signals[current_node] < reference_freq:
 *               swap(signals[current_node], signals[boundary])
 *               boundary += 1
 *       swap(signals[start_node], signals[boundary - 1])
 *       return boundary - 1
 *
 * Analysis for n = 5 unique integers:
 *   - WORST CASE: Already sorted (ascending) or reverse sorted.
 *     Pivot always lands at one extreme, producing maximum partitioning depth.
 *     Total comparisons (for-loop iterations across all recursive calls):
 *       (n-1) + (n-2) + ... + 1 = n(n-1)/2 = 10 for n=5.
 *   - BEST CASE: Pivot always lands in the middle → O(n log n).
 *     For n=5, best-case comparisons would be fewer, but the problem only
 *     asks for the worst-case input.
 */

const N = 5;
const WORST_CASE_COMPARISONS = (N * (N - 1)) / 2; // 10

/**
 * JS replica of isolate_frequency (Lomuto partition).
 * Returns the pivot's final index and mutates the array in place.
 * Also increments a shared counter for each comparison in the for-loop.
 */
function isolateFrequency(signals, startNode, endNode, counter) {
  const referenceFreq = signals[startNode];
  let boundary = startNode + 1;

  for (let currentNode = startNode + 1; currentNode <= endNode; currentNode++) {
    counter.count++; // Count every for-loop comparison
    if (signals[currentNode] < referenceFreq) {
      // Swap
      [signals[currentNode], signals[boundary]] = [signals[boundary], signals[currentNode]];
      boundary++;
    }
  }

  // Swap pivot into its final position
  [signals[startNode], signals[boundary - 1]] = [signals[boundary - 1], signals[startNode]];
  return boundary - 1;
}

/**
 * JS replica of align_comms_array (Quicksort).
 * Mutates the array; comparison count accumulates in `counter`.
 */
function alignCommsArray(signals, startNode, endNode, counter) {
  if (startNode < endNode) {
    const syncPoint = isolateFrequency(signals, startNode, endNode, counter);
    alignCommsArray(signals, startNode, syncPoint - 1, counter);
    alignCommsArray(signals, syncPoint + 1, endNode, counter);
  }
}

/**
 * Count total comparisons for a given input array.
 * Operates on a copy to avoid mutating the original.
 */
function countComparisons(signals) {
  const copy = [...signals];
  const counter = { count: 0 };
  alignCommsArray(copy, 0, copy.length - 1, counter);
  return counter.count;
}

/**
 * Verify a team's submission for Problem 1-2.
 * @param {{ worstCase: number[] }} submission
 * @returns {{ success: boolean, message: string }}
 */
function verify(submission) {
  const { worstCase, worstComplexity, worstSpace } = submission;

  // --- Validate worstCase ---
  if (!Array.isArray(worstCase) || worstCase.length !== N) {
    return { success: false, message: `Signal array must contain exactly ${N} packet frequencies.` };
  }
  if (!worstCase.every(v => typeof v === 'number' && Number.isFinite(v) && Number.isInteger(v))) {
    return { success: false, message: 'All packet frequencies must be finite integers.' };
  }

  // Check uniqueness
  const unique = new Set(worstCase);
  if (unique.size !== N) {
    return { success: false, message: `All ${N} frequencies must be unique. Duplicate packets detected.` };
  }

  // --- Run verification ---
  const comparisons = countComparisons(worstCase);

  if (comparisons !== WORST_CASE_COMPARISONS) {
    return {
      success: false,
      message: `Signal array produced ${comparisons} alignment cycles. ` +
               `Expected the absolute worst-case of ${WORST_CASE_COMPARISONS} cycles. ` +
               `The frequency alignment is still bottlenecked.`,
    };
  }

  // --- Verify Complexities ---
  if (worstComplexity !== 'O(n²)') {
    return {
      success: false,
      message: 'Incorrect Time Complexity. The bottleneck algorithm scales much worse than your estimate. Try again.',
    };
  }

  if (worstSpace !== 'O(n)') {
    return {
      success: false,
      message: 'Incorrect Space Complexity. Consider the maximum call stack depth when the algorithm degenerates.',
    };
  }

  return {
    success: true,
    message: 'Frequency array aligned. Worst-case bottleneck confirmed, documented, and complexities verified. Comms restored.',
  };
}

/**
 * Schema declaration — tells the server what submission shape to expect.
 */
const schema = {
  worstCase: { type: 'array', length: N, elementType: 'number' },
  worstComplexity: { type: 'string' },
  worstSpace: { type: 'string' },
};

module.exports = { verify, schema, countComparisons, WORST_CASE_COMPARISONS };
