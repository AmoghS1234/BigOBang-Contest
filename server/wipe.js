require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function run() {
  console.log('Wiping problem_progress...');
  await supabase.from('problem_progress').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('Wiping users...');
  await supabase.from('users').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('Wiping teams...');
  await supabase.from('teams').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('Done wipe.');
}
run();
