import { ShieldAlert, Users, Rocket, Target, Activity, LogOut } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import TeamDetailPanel from './TeamDetailPanel';

const AdminDashboard = () => {
  const { logout } = useAuth();
  const [teams, setTeams] = useState([]);
  const [globalPhase, setGlobalPhase] = useState('pre_launch');
  const [selectedTeam, setSelectedTeam] = useState(null);

  useEffect(() => {
    fetchTeams();
    const interval = setInterval(fetchTeams, 5000); // Polling for now
    fetchGlobalSettings();
    return () => clearInterval(interval);
  }, []);

  const fetchTeams = async () => {
    const { data } = await supabase.from('teams').select('*');
    if (data) setTeams(data);
  };

  const fetchGlobalSettings = async () => {
    const { data } = await supabase.from('global_settings').select('current_phase').eq('id', 1).single();
    if (data) setGlobalPhase(data.current_phase);
  };

  const updatePhase = async (phase) => {
    if (confirm(`Change global phase to ${phase}?`)) {
      await supabase.from('global_settings').update({ current_phase: phase }).eq('id', 1);
      setGlobalPhase(phase);
    }
  };

  const grantGlobalHint = async () => {
    if (confirm("Deploy a hint to all teams?")) {
      alert("Function dispatched to main server.");
    }
  };

  if (selectedTeam) {
      return <TeamDetailPanel team={selectedTeam} onClose={() => setSelectedTeam(null)} onRefresh={fetchTeams} />;
  }

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="max-w-5xl mx-auto px-8 pt-12 pb-24">
        
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <ShieldAlert size={28} style={{ color: '#fbbf24' }} />
            <div>
              <h1 className="text-2xl font-bold tracking-tight" style={{ color: '#eef0f4' }}>Ground Control Override</h1>
              <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Administration Panel</p>
            </div>
          </div>
          <button onClick={logout} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm" style={{ background: 'rgba(248,113,113,0.1)', color: '#f87171', border: '1px solid rgba(248,113,113,0.2)' }}>
            <LogOut size={16} /> Secure Logout
          </button>
        </div>

        {/* Global Controls */}
        <div className="grid grid-cols-3 gap-6 mb-12">
          
          <div className="p-6 rounded-2xl flex flex-col items-center justify-center text-center" style={{ background: 'rgba(90,173,255,0.05)', border: '1px solid rgba(90,173,255,0.1)' }}>
            <Activity className="mb-3" style={{ color: '#5aadff' }} size={24} />
            <h3 className="text-sm font-semibold mb-1" style={{ color: '#eef0f4' }}>Game State</h3>
            <p className="text-xs mb-4" style={{ color: '#8a94a8' }}>Active: {globalPhase.toUpperCase()}</p>
            <div className="flex gap-2 w-full">
               <button onClick={() => updatePhase(globalPhase === 'paused' ? 'active' : 'paused')} className="flex-1 py-1.5 rounded text-xs transition-colors hover:bg-white/5" style={{ background: 'rgba(255,255,255,0.03)', color: '#a8b0c0' }}>{globalPhase === 'paused' ? 'Resume' : 'Pause'}</button>
               <button onClick={() => updatePhase('sabotage')} className="flex-1 py-1.5 rounded text-xs transition-colors hover:bg-amber-500/20" style={{ background: 'rgba(251,191,36,0.1)', color: '#fbbf24' }}>Trigger Sabotage</button>
            </div>
          </div>

          <div className="p-6 rounded-2xl flex flex-col items-center justify-center text-center" style={{ background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.1)' }}>
            <Target className="mb-3" style={{ color: '#4ade80' }} size={24} />
            <h3 className="text-sm font-semibold mb-1" style={{ color: '#eef0f4' }}>Tactical Reserves</h3>
            <p className="text-xs mb-4" style={{ color: '#8a94a8' }}>Grant global hint to all online teams</p>
            <button onClick={grantGlobalHint} className="w-full py-1.5 rounded text-xs transition-colors hover:bg-green-500/20" style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80' }}>
               Deploy Global Hint
            </button>
          </div>

          <div className="p-6 rounded-2xl flex flex-col items-center justify-center text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <Users className="mb-3" style={{ color: '#a8b0c0' }} size={24} />
            <h3 className="text-sm font-bold text-3xl mb-1" style={{ color: '#eef0f4' }}>{teams.length}</h3>
            <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Total Registered Teams</p>
          </div>
          
        </div>

        {/* Leaderboard Scaffold */}
        <h2 className="text-sm uppercase tracking-wider font-semibold mb-4" style={{ color: '#eef0f4' }}>Active Fleets</h2>
        <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.05)' }}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)', color: '#6a7488', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                <th className="p-4 font-medium min-w-[200px]">Team Name</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium w-full">Hull Integrity</th>
                <th className="p-4 font-medium text-right shrink-0 whitespace-nowrap">Last Pulse</th>
              </tr>
            </thead>
            <tbody>
              {teams.sort((a,b) => b.score - a.score).map((team, idx) => (
                <tr key={team.id} 
                    onClick={() => setSelectedTeam(team)}
                    className="cursor-pointer transition-colors"
                    style={{ borderTop: '1px solid rgba(255,255,255,0.02)', background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(90,173,255,0.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'}
                >
                  <td className="p-4 text-sm font-medium" style={{ color: '#eef0f4' }}>{team.name}</td>
                  <td className="p-4">
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full" 
                          style={{ 
                            background: team.is_disqualified ? 'rgba(248,113,113,0.1)' : 'rgba(90,173,255,0.1)', 
                            color: team.is_disqualified ? '#f87171' : '#5aadff'
                          }}>
                      {team.is_disqualified ? 'Disqualified' : 'Online'}
                    </span>
                  </td>
                  <td className="p-4" colSpan={2}>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold w-10" style={{ color: team.ship_health === 100 ? '#4ade80' : '#eef0f4' }}>{team.ship_health}%</span>
                      <div className="h-1.5 rounded-full bg-black flex-1 overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                        <div className="h-full rounded-full" style={{ width: `${Math.min(100, team.ship_health)}%`, background: team.ship_health === 100 ? '#4ade80' : '#5aadff' }} />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
