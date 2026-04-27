require('dotenv').config();
const fs = require('fs');
const { parse } = require('csv-parse/sync');
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
  process.exit(1);
}

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
});

// Helper to generate a friendly 6-digit code (e.g. 192837)
const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

const CSV_FILE_PATH = 'teams.csv';

async function importTeams() {
  if (!fs.existsSync(CSV_FILE_PATH)) {
    console.error(`❌ Cannot find ${CSV_FILE_PATH}. Please place your exported Google Form CSV in the server folder as 'teams.csv'.`);
    process.exit(1);
  }

  console.log('📖 Reading teams.csv...');
  const fileContent = fs.readFileSync(CSV_FILE_PATH, 'utf-8');
  
  // Assuming the CSV has headers. 
  // Update the column names in your CSV to match these exactly (or update the script to match your CSV headers)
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
      // We don't increment overall errorCount here as the team was still formed, but this is bad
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

    console.log(`✅ Imported Team: ${teamName} | Code: ${joinCode}`);
    successCount++;
  }

  console.log(`\n🎉 Import Complete!`);
  console.log(`Successfully created: ${successCount} teams`);
  if (errorCount > 0) console.log(`Errors: ${errorCount}`);
  
  console.log(`\n⚠️  IMPORTANT: Please copy the team join codes from your Supabase 'teams' table and email them to the respective teams!`);
}

importTeams();
