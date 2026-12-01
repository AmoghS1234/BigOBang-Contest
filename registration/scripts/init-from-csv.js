import dotenv from 'dotenv';
import fs from 'fs';
import { parse } from 'csv-parse/sync';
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
];

// Helper to generate a friendly 6-digit code (e.g. 192837)
const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

const CSV_FILE_PATH = join(__dirname, '..', 'teams.csv');

async function importTeams() {
  if (!fs.existsSync(CSV_FILE_PATH)) {
    console.error(`❌ Cannot find ${CSV_FILE_PATH}. Please place your exported Google Form CSV in the server folder as 'teams.csv'.`);
    process.exit(1);
  }

  console.log('📖 Reading teams.csv...');
  const fileContent = fs.readFileSync(CSV_FILE_PATH, 'utf-8');
  
  const records = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  console.log(`Found ${records.length} teams to process. Starting import...\n`);

  let successCount = 0;
  let errorCount = 0;

  for (const row of records) {
    const teamName = row['Team Name'];
    const p1Name = row['Player 1 Name'];
    const p1Usn = row['Player 1 USN']?.toUpperCase();
    const p2Name = row['Player 2 Name'];
    const p2Usn = row['Player 2 USN']?.toUpperCase();

    if (!teamName || !p1Name || !p1Usn) {
      console.warn(`⚠️  Skipping row due to missing required data: ${JSON.stringify(row)}`);
      errorCount++;
      continue;
    }

    // Check if team already exists
    const { data: existingTeam } = await supabaseAdmin.from('teams').select('id').eq('name', teamName).single();
    if (existingTeam) {
      console.log(`⏩ Team '${teamName}' already exists. Skipping...`);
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

    if (p1Err) {
      console.error(`❌ Failed to create Player 1 (${p1Usn}) for team '${teamName}':`, p1Err.message);
    }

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

      if (p2Err) {
        console.error(`❌ Failed to create Player 2 (${p2Usn}) for team '${teamName}':`, p2Err.message);
      }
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

    if (progErr) {
      console.error(`❌ Failed to init problem_progress for team '${teamName}':`, progErr.message);
    }

    console.log(`✅ Imported Team: ${teamName} | Code: ${joinCode} | ${ALL_PROBLEMS.length} problems initialized`);
    successCount++;
  }

  console.log(`\n🎉 Import Complete!`);
  console.log(`Successfully created: ${successCount} teams (with ${ALL_PROBLEMS.length} problem entries each)`);
  if (errorCount > 0) console.log(`Errors: ${errorCount}`);
  
  console.log(`\n⚠️  IMPORTANT: Please copy the team join codes from your Supabase 'teams' table and share them with the respective teams!`);
}

importTeams();
