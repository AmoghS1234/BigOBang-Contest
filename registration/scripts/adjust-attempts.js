/**
 * Adjust Attempts Script
 *
 * Sets the attempts count for Stage 2 and 3 problems to a negative value
 * to effectively increase the total allowed attempts.
 *
 * Example: Setting to -3 gives 6 total attempts (since max is 3, attemptsLeft = 3 - (-3) = 6)
 *
 * Usage: node adjust-attempts.js [offset]
 * Example: node adjust-attempts.js -3
 */

import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '..', 'server', '.env') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
  process.exit(1);
}

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
});

// Stage 2 and 3 problem IDs (code-based problems)
const STAGE_2_3_PROBLEMS = [
  '2-1', '2-2', '2-3',  // Stage 2
  '3-1', '3-2'          // Stage 3
];

async function adjustAttempts() {
  const offset = parseInt(process.argv[2] || '-3', 10);

  console.log(`\n🔧 Adjusting attempts for Stage 2 & 3 problems`);
  console.log(`   Setting attempts to: ${offset}`);
  console.log(`   Effective total attempts: ${3 - offset}\n`);

  try {
    // Update attempts for all Stage 2 & 3 problems
    const { data, error } = await supabaseAdmin
      .from('problem_progress')
      .update({ attempts: offset })
      .in('problem_id', STAGE_2_3_PROBLEMS)
      .select('team_id, problem_id');

    if (error) {
      console.error('❌ Error updating attempts:', error.message);
      process.exit(1);
    }

    console.log(`✅ Updated ${data?.length || 0} records`);

    // Group by problem for summary
    const summary = {};
    data?.forEach(row => {
      summary[row.problem_id] = (summary[row.problem_id] || 0) + 1;
    });

    console.log('\n📊 Summary:');
    for (const [problemId, count] of Object.entries(summary)) {
      console.log(`   ${problemId}: ${count} teams updated`);
    }

    console.log('\n🎉 Done! Stage 2 & 3 problems now have', 3 - offset, 'effective attempts.');

  } catch (err) {
    console.error('❌ Unexpected error:', err.message);
    process.exit(1);
  }
}

adjustAttempts();
