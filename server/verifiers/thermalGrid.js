/**
 * Thermal Grid Calibration — Verifier for Problem 1-1
 *
 * Python original:
 *   def calibrate_thermal_grid(signatures):
 *       n = len(signatures)
 *       for base_idx in range(n):
 *           scan_idx = base_idx
 *           while scan_idx < n and signatures[scan_idx] >= signatures[base_idx]:
 *               scan_idx += 1
 *
 * Analysis for n = 5:
 *   - The while loop always enters at least once per outer iteration because
 *     signatures[base_idx] >= signatures[base_idx] is always true.
 *   - BEST CASE (minimum while-body executions):
 *       Strictly descending array, e.g. [5,4,3,2,1].
 *       For each base_idx, scan_idx increments once (self-compare succeeds),
 *       then the next element is strictly less → exits.
 *       Total while-body executions = n = 5.
 *   - WORST CASE (maximum while-body executions):
 *       Non-descending array (ascending or all-equal), e.g. [1,2,3,4,5].
 *       For base_idx=0, the while scans all 5 elements (5 body executions).
 *       For base_idx=1, scans 4. Etc.
 *       Total = 5+4+3+2+1 = n(n+1)/2 = 15.
 */

const N = 5;
const BEST_CASE_TARGET = N;                    // 5
const WORST_CASE_TARGET = (N * (N + 1)) / 2;  // 15

/**
 * Run the JS replica of calibrate_thermal_grid and count
 * the number of while-body executions.
 */
function countIterations(signatures) {
  const n = signatures.length;
  let iterations = 0;

  for (let baseIdx = 0; baseIdx < n; baseIdx++) {
    let scanIdx = baseIdx;
    while (scanIdx < n && signatures[scanIdx] >= signatures[baseIdx]) {
      iterations++;
      scanIdx++;
    }
  }

  return iterations;
}

/**
 * Verify a team's submission for Problem 1-1.
 * @param {{ bestCase: number[], worstCase: number[] }} submission
 * @returns {{ success: boolean, message: string }}
 */
function verify(submission) {
  const { bestCase, worstCase, bestComplexity, worstComplexity, bestSpace, worstSpace } = submission;

  // --- Validate bestCase ---
  if (!Array.isArray(bestCase) || bestCase.length !== N) {
    return { success: false, message: `Best-case array must contain exactly ${N} integers.` };
  }
  if (!bestCase.every(v => typeof v === 'number' && Number.isFinite(v))) {
    return { success: false, message: 'Best-case array must contain only finite numbers.' };
  }

  // --- Validate worstCase ---
  if (!Array.isArray(worstCase) || worstCase.length !== N) {
    return { success: false, message: `Worst-case array must contain exactly ${N} integers.` };
  }
  if (!worstCase.every(v => typeof v === 'number' && Number.isFinite(v))) {
    return { success: false, message: 'Worst-case array must contain only finite numbers.' };
  }

  // --- Run verification ---
  const bestIterations = countIterations(bestCase);
  const worstIterations = countIterations(worstCase);

  if (bestIterations !== BEST_CASE_TARGET) {
    return {
      success: false,
      message: `Best-case array produced ${bestIterations} inner-loop cycles. ` +
               `Expected the absolute minimum of ${BEST_CASE_TARGET}. Re-analyze the thermal signatures.`,
    };
  }

  if (worstIterations !== WORST_CASE_TARGET) {
    return {
      success: false,
      message: `Worst-case array produced ${worstIterations} inner-loop cycles. ` +
               `Expected the absolute maximum of ${WORST_CASE_TARGET}. The grid is still unstable.`,
    };
  }

  // --- Verify Complexities ---
  if (bestComplexity !== 'O(n)') {
    return {
      success: false,
      message: 'Incorrect Best-Case Time Complexity. Look closely at how many times the inner while loop executes when the array causes it to exit immediately.',
    };
  }
  
  if (worstComplexity !== 'O(n²)') {
    return {
      success: false,
      message: 'Incorrect Worst-Case Time Complexity. Think about the total number of operations across all iterations of both loops.',
    };
  }

  if (bestSpace !== 'O(1)' || worstSpace !== 'O(1)') {
    return {
      success: false,
      message: 'Incorrect Space Complexity. Consider how much EXTRA memory the algorithm allocates regardless of the input array size.',
    };
  }

  return {
    success: true,
    message: 'Thermal grid calibrated. Both signature arrays and complexities are verified. Cooling system stabilized.',
  };
}

/**
 * Schema declaration — tells the server what submission shape to expect.
 * Each key maps to { type, length } for auto-validation.
 * To add a new problem, just export a schema like this and the server
 * validates it automatically — no need to touch index.js.
 */
const schema = {
  bestCase:  { type: 'array', length: N, elementType: 'number' },
  worstCase: { type: 'array', length: N, elementType: 'number' },
  bestComplexity: { type: 'string' },
  worstComplexity: { type: 'string' },
  bestSpace: { type: 'string' },
  worstSpace: { type: 'string' },
};

module.exports = { verify, schema, countIterations, BEST_CASE_TARGET, WORST_CASE_TARGET };
