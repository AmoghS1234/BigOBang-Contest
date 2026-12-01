import 'dotenv/config';
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

if (!process.env.SUPABASE_URL) {
  config({ path: join(__dirname, '..', '..', 'server', '.env') });
}

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
});

async function exportTeamData() {
  console.log('Fetching team data from database...\n');

  // Get all teams with their join codes
  const { data: teams, error: teamsErr } = await supabase
    .from('teams')
    .select('id, name, join_code')
    .order('created_at', { ascending: true });

  if (teamsErr) {
    console.error('Failed to fetch teams:', teamsErr.message);
    process.exit(1);
  }

  // Get registrations for email data
  const { data: registrations, error: regErr } = await supabase
    .from('registrations')
    .select('team_name, p1_name, p2_name, college_email');

  if (regErr) {
    console.error('Failed to fetch registrations:', regErr.message);
    process.exit(1);
  }

  // Create a map for quick lookup
  const regMap = new Map();
  for (const reg of registrations) {
    regMap.set(reg.team_name, reg);
  }

  // Build the export data
  const csvRows = ['Team Name,Participant 1,Participant 2,Team Code,Email'];
  const jsonData = [];

  for (const team of teams) {
    const reg = regMap.get(team.name);
    if (!reg) {
      console.log(`Warning: No registration found for team '${team.name}'`);
      continue;
    }

    const row = {
      teamName: team.name,
      participant1: reg.p1_name,
      participant2: reg.p2_name || '',
      teamCode: team.join_code,
      email: reg.college_email
    };

    jsonData.push(row);
    csvRows.push(`"${row.teamName}","${row.participant1}","${row.participant2}","${row.teamCode}","${row.email}"`);
  }

  // Write CSV
  fs.writeFileSync(join(__dirname, '..', 'team_data_for_mail.csv'), csvRows.join('\n'));
  console.log('Saved: team_data_for_mail.csv');

  // Write JSON (useful for mail script)
  fs.writeFileSync(join(__dirname, '..', 'team_data_for_mail.json'), JSON.stringify(jsonData, null, 2));
  console.log('Saved: team_data_for_mail.json');

  console.log(`\nExported ${jsonData.length} teams`);
}

exportTeamData();
