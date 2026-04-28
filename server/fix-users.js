require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function fix() {
  const { data: team } = await supabase.from('teams').select('id, join_code').eq('name', 'Hallo').single();
  if (team) {
    console.log('Team ID:', team.id, 'Join Code:', team.join_code);
    const { error: e1 } = await supabase.from('users').update({ team_id: team.id }).in('usn', ['1RV24IS013', '1RV24IS020']);
    if (e1) console.error(e1);
    else console.log('Successfully linked USNs to team Hallo.');
  } else {
    console.log('Team Hallo not found');
  }
}
fix();
