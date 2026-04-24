import { useState, useEffect } from 'react';
import { ShieldAlert, Crosshair, Activity, Target } from 'lucide-react';
import { useGame } from '../contexts/GameContext';
import { supabase } from '../services/supabaseClient';

const SabotageDashboard = () => {
  const { teamId } = useGame();
  const [teams, setTeams] = useState([]);
  const [target, setTarget] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    fetchTeams();
    const interval = setInterval(fetchTeams, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchTeams = async () => {
    const { data } = await supabase.from('teams').select('id, name, score, ship_health, is_disqualified');
    if (data) setTeams(data.filter(t => !t.is_disqualified));
  };

  const handleAttack = async () => {
    if (!target || !teamId) return;
    setLoading(true);
    
    const { error } = await supabase.from('sabotage_logs').insert({
        attacker_team_id: teamId,
        target_team_id: target.id
    });

    if (error) {
        setToast('Attack failed: ' + error.message);
    } else {
        setToast(`Attack successfully executed against ${target.name}!`);
        setTarget(null);
        fetchTeams();
    }
    
    setLoading(false);
    setTimeout(() => setToast(''), 4000);
  };

  const myTeam = teams.find(t => t.id === teamId);
  const rivals = teams.filter(t => t.id !== teamId).sort((a,b) => b.score - a.score);

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="max-w-6xl mx-auto px-8 pt-12 pb-24">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-10">
          <Crosshair size={32} style={{ color: '#f87171' }} className="animate-pulse" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: '#f87171' }}>Sabotage Protocol</h1>
            <p className="text-sm uppercase tracking-wider" style={{ color: '#6a7488' }}>Vanguard Shields Disabled</p>
          </div>
        </div>

        {/* Own Fleet Status */}
        {myTeam && (
            <div className="mb-10 p-6 rounded-xl flex items-center justify-between shadow-lg" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div>
                   <p className="text-xs text-gray-400 tracking-widest font-bold uppercase mb-1">Your Fleet</p>
                   <h2 className="text-2xl font-bold text-white mb-2">{myTeam.name}</h2>
                   <div className="flex items-center gap-3">
                       <span className="text-sm font-bold w-12" style={{ color: myTeam.ship_health > 50 ? '#4ade80' : '#f87171' }}>{myTeam.ship_health}%</span>
                       <div className="w-64 h-2 rounded-full overflow-hidden bg-white/5">
                           <div className="h-full transition-all duration-500" style={{ width: `${Math.max(0, myTeam.ship_health)}%`, background: myTeam.ship_health > 50 ? '#4ade80' : '#f87171' }} />
                       </div>
                   </div>
                </div>
                <div className="text-right">
                   <p className="text-xs text-gray-400 tracking-widest font-bold uppercase mb-1">Score</p>
                   <h2 className="text-4xl font-mono tracking-tight text-white font-bold">{myTeam.score}</h2>
                </div>
            </div>
        )}

        {/* Radar Map */}
        <h3 className="text-sm uppercase tracking-wider font-semibold mb-4" style={{ color: '#eef0f4' }}>Enemy Radar Map</h3>
        
        {toast && (
           <div className="mb-6 p-4 rounded-lg text-sm font-medium animate-pulse" style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.2)' }}>
               {toast}
           </div>
        )}

        {target && (
            <div className="mb-6 p-6 rounded-xl relative shadow-2xl" style={{ background: 'rgba(248,113,113,0.05)', border: '1px solid rgba(248,113,113,0.3)' }}>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#f87171' }}>Awaiting Execution</p>
                <h2 className="text-xl font-bold text-white mb-6">Target Locked: {target.name}</h2>
                <div className="flex items-center gap-4">
                    <button onClick={handleAttack} disabled={loading} className="px-6 py-2.5 rounded-lg text-sm font-bold bg-red-500 text-white hover:bg-red-400 transition shadow-lg disabled:opacity-50">
                        {loading ? 'Executing...' : 'Execute Attack Payload'}
                    </button>
                    <button onClick={() => setTarget(null)} disabled={loading} className="px-6 py-2.5 rounded-lg text-sm font-bold text-gray-400 hover:text-white transition">
                        Cancel Target
                    </button>
                </div>
            </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rivals.map(rival => (
                <div key={rival.id} onClick={() => setTarget(rival)} className="p-5 rounded-xl cursor-pointer transition-all hover:scale-105 group" style={{ background: target?.id === rival.id ? 'rgba(248,113,113,0.15)' : 'rgba(255,255,255,0.02)', border: target?.id === rival.id ? '1px solid rgba(248,113,113,0.4)' : '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-white truncate max-w-[150px]">{rival.name}</h3>
                        <Target className="opacity-0 group-hover:opacity-100 transition-opacity" size={20} style={{ color: '#f87171' }} />
                    </div>
                    
                    <div className="flex flex-col gap-3">
                        <div>
                            <div className="flex justify-between text-xs mb-1 text-gray-400">
                                <span>Integrity</span>
                                <span style={{ color: rival.ship_health > 50 ? '#4ade80' : '#f87171' }}>{rival.ship_health}%</span>
                            </div>
                            <div className="w-full h-1.5 rounded-full overflow-hidden bg-white/5">
                                <div className="h-full transition-all" style={{ width: `${Math.max(0, rival.ship_health)}%`, background: rival.ship_health > 50 ? '#4ade80' : '#f87171' }} />
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-xs mb-1 text-gray-400">
                                <span>Score Mass</span>
                                <span className="font-mono text-white">{rival.score} pts</span>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
            
            {rivals.length === 0 && (
                <div className="col-span-full p-8 text-center text-gray-400 bg-white/5 rounded-xl border border-white/10">
                    No active enemy targets located within radar range.
                </div>
            )}
        </div>

      </div>
    </div>
  );
};

export default SabotageDashboard;
