/**
 * Verifier Registry
 * 
 * To add a new problem, just:
 *   1. Create a new file in ./verifiers/ with `verify(submission)` and `schema` exports
 *   2. Add one line here mapping the problem ID to the module
 * 
 * That's it. The server auto-validates submission shapes from each verifier's schema.
 */

const thermalGrid = require('../verifiers/thermalGrid');
const freqPartition = require('../verifiers/freqPartition');
const stabilizeSystem = require('../verifiers/stabilizeSystem');
const mergeEngine = require('../verifiers/mergeEngine');

const VERIFIERS = {
  '1-1': thermalGrid,
  '1-2': freqPartition,
  '1-3': stabilizeSystem,
  '1-4': mergeEngine,
  // ─── Add future problems here ───────────────────────────
  // '2-1': require('./verifiers/oxygenRecycler'),
  // '2-2': require('./verifiers/shieldMatcher'),
  // '3-1': require('./verifiers/gravityCompensator'),
};

module.exports = { VERIFIERS };
