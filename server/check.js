require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function run() {
  const { data: user } = await supabase.from('users').select('*').eq('usn', '1RV24IS013').single();
  console.log('User:', user);
  if (user && user.team_id) {
    const { data: team } = await supabase.from('teams').select('*').eq('id', user.team_id).single();
    console.log('Team for that user:', team);
  }
}
run();
