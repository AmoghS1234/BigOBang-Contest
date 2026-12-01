import 'dotenv/config';
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Fallback to server directory's .env if local doesn't exist
if (!process.env.SUPABASE_URL) {
  config({ path: join(__dirname, '..', '..', 'server', '.env') });
}

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
  process.exit(1);
}

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
});

// All problems that need a problem_progress row per team
const ALL_PROBLEMS = [
  { stage_id: 1, problem_id: '1-1' },
  { stage_id: 1, problem_id: '1-2' },
  { stage_id: 1, problem_id: '1-3' },
  { stage_id: 1, problem_id: '1-4' },
  { stage_id: 1, problem_id: 'hint-1' },
  { stage_id: 2, problem_id: '2-1' },
  { stage_id: 2, problem_id: '2-2' },
  { stage_id: 2, problem_id: '2-3' },
  { stage_id: 2, problem_id: 'hint-2' },
  { stage_id: 3, problem_id: '3-1' },
  { stage_id: 3, problem_id: '3-2' },
  { stage_id: 3, problem_id: 'hint-3' },
];

const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

async function importTeamsFromDB() {
  console.log('📖 Fetching registrations from database...');
  
  const { data: registrations, error: fetchErr } = await supabaseAdmin
    .from('registrations')
    .select('*')
    .order('created_at', { ascending: true });

  if (fetchErr) {
    console.error('❌ Failed to fetch registrations:', fetchErr.message);
    process.exit(1);
  }

  if (!registrations || registrations.length === 0) {
    console.log('No registrations found in the database. Exiting.');
    process.exit(0);
  }

  console.log(`Found ${registrations.length} registered teams. Starting import...\n`);

  let successCount = 0;
  let errorCount = 0;
  
  // We'll save the generated codes to a CSV for the admin to distribute via email
  const outputCsvData = ['Team Name,College Email,Join Code'];

  for (const row of registrations) {
    const teamName = row.team_name;
    const p1Name = row.p1_name;
    const p1Usn = row.p1_usn?.toUpperCase();
    const p2Name = row.p2_name;
    const p2Usn = row.p2_usn?.toUpperCase();
    const email = row.college_email;

    // Check if team already exists
    const { data: existingTeam } = await supabaseAdmin.from('teams').select('id, join_code').eq('name', teamName).single();
    if (existingTeam) {
      console.log(`⏩ Team '${teamName}' already exists. Skipping import, but adding to CSV...`);
      outputCsvData.push(`${teamName},${email},${existingTeam.join_code}`);
      continue;
    }

    // 1. Create the team
    const joinCode = generateCode();
    const { data: team, error: teamErr } = await supabaseAdmin
      .from('teams')
      .insert({
        name: teamName,
        join_code: joinCode,
        hints_available: 0,
        score: 0,
        bonus_score: 0
      })
      .select('id')
      .single();

    if (teamErr) {
      console.error(`❌ Failed to create team '${teamName}':`, teamErr.message);
      errorCount++;
      continue;
    }

    const teamId = team.id;

    // 2. Create Player 1
    const { error: p1Err } = await supabaseAdmin
      .from('users')
      .insert({
        usn: p1Usn,
        full_name: p1Name,
        team_id: teamId,
        role: 'player'
      });

    if (p1Err) console.error(`❌ Failed to create Player 1 (${p1Usn}) for team '${teamName}':`, p1Err.message);

    // 3. Create Player 2 (if exists)
    if (p2Name && p2Usn) {
      const { error: p2Err } = await supabaseAdmin
        .from('users')
        .insert({
          usn: p2Usn,
          full_name: p2Name,
          team_id: teamId,
          role: 'player'
        });

      if (p2Err) console.error(`❌ Failed to create Player 2 (${p2Usn}) for team '${teamName}':`, p2Err.message);
    }

    // 4. Initialize problem_progress for ALL problems
    const progressRows = ALL_PROBLEMS.map(p => ({
      team_id: teamId,
      stage_id: p.stage_id,
      problem_id: p.problem_id,
      status: 'unsolved',
      attempts: 0,
      hints_used: 0,
    }));

    const { error: progErr } = await supabaseAdmin
      .from('problem_progress')
      .insert(progressRows);

    if (progErr) console.error(`❌ Failed to init problem_progress for team '${teamName}':`, progErr.message);

    console.log(`✅ Imported Team: ${teamName} | Code: ${joinCode}`);
    outputCsvData.push(`${teamName},${email},${joinCode}`);
    successCount++;
  }

  // Write the output CSV
  fs.writeFileSync(join(__dirname, '..', 'generated_team_codes.csv'), outputCsvData.join('\n'));
  console.log(`\n💾 Saved 'generated_team_codes.csv' with all team join codes!`);

  console.log(`\n🎉 DB Import Complete!`);
  console.log(`Successfully created: ${successCount} new teams`);
  if (errorCount > 0) console.log(`Errors: ${errorCount}`);
}

importTeamsFromDB();
