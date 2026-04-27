import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { ArrowLeft, User, CheckCircle, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const TeamDetailPanel = ({ team, onClose, onRefresh }) => {
  const { session } = useAuth();
  const [members, setMembers] = useState([]);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  const performAdminAction = async (action, payload = {}) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001'}/api/admin/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: session?.adminToken, action, payload })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      return data;
    } catch (e) {
      alert(`Action failed: ${e.message}`);
    }
  };

  useEffect(() => {
    const fetchDetails = async () => {
      const [mRes, pRes] = await Promise.all([
        supabase.from('users').select('*').eq('team_id', team.id),
        supabase.from('problem_progress').select('*').eq('team_id', team.id)
      ]);
      if (mRes.data) setMembers(mRes.data);
      if (pRes.data) setProblems(pRes.data);
      setLoading(false);
    };
    fetchDetails();
  }, [team.id]);

  const toggleDisqualified = async () => {
    const newVal = !team.is_disqualified;
    if (confirm(`Are you sure you want to ${newVal ? 'disqualify' : 're-qualify'} ${team.name}?`)) {
        await performAdminAction('TOGGLE_DISQUALIFIED', { teamId: team.id, is_disqualified: newVal });
        onRefresh();
        onClose(); // Going back to list allows stats to organically refresh
    }
  };

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="max-w-7xl mx-auto px-8 pt-12 pb-24">
        
        <button onClick={onClose} className="flex items-center gap-2 mb-8 text-sm transition-colors hover:text-white" style={{ color: '#8a94a8', cursor: 'pointer', background: 'none', border: 'none' }}>
          <ArrowLeft size={16} /> Back to Radar
        </button>

        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2" style={{ color: team.is_disqualified ? '#f87171' : '#eef0f4' }}>
               {team.name} {team.is_disqualified && '(Disqualified)'}
            </h1>
            <div className="flex gap-4 text-sm" style={{ color: '#8a94a8' }}>
              <span>Score: {team.score} (+{team.bonus_score})</span>
              <span>Available Hints: {team.hints_available}</span>
            </div>
          </div>
          
          <button onClick={toggleDisqualified} className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer" 
              style={{ 
                 background: team.is_disqualified ? 'rgba(74,222,128,0.1)' : 'rgba(248,113,113,0.1)',
                 color: team.is_disqualified ? '#4ade80' : '#f87171',
                 border: `1px solid ${team.is_disqualified ? 'rgba(74,222,128,0.2)' : 'rgba(248,113,113,0.2)'}`
              }}>
            {team.is_disqualified ? <CheckCircle size={16}/> : <AlertTriangle size={16} />}
            {team.is_disqualified ? 'Restore Access' : 'Disqualify Team'}
          </button>
        </div>

        {loading ? (
             <div className="text-center" style={{ color: '#6a7488' }}>Downloading telemetry...</div>
        ) : (
            <div className="grid grid-cols-2 gap-8">
              
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: '#eef0f4' }}>Crew Members</h3>
                <div className="flex flex-col gap-3">
                   {members.length === 0 && <p className="text-sm" style={{ color: '#6a7488' }}>No members registered to this vessel.</p>}
                   {members.map(m => (
                       <div key={m.id} className="p-4 rounded-xl flex items-center gap-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                           <User size={18} style={{ color: '#5aadff' }} />
                           <div>
                              <p className="font-semibold text-sm" style={{ color: '#eef0f4' }}>{m.full_name || 'Anonymous'}</p>
                              <p className="text-xs" style={{ color: '#8a94a8' }}>{m.usn}</p>
                           </div>
                       </div>
                   ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: '#eef0f4' }}>Problem Transmissions</h3>
                <div className="flex flex-col gap-3">
                   {problems.length === 0 && <p className="text-sm" style={{ color: '#6a7488' }}>No code transmissions received.</p>}
                   {problems.map(p => (
                       <div key={p.id} className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                           <div className="flex justify-between items-center mb-2">
                               <p className="font-mono text-xs font-semibold" style={{ color: p.status === 'solved' ? '#4ade80' : '#fbbf24' }}>
                                 {p.problem_id} ({p.status})
                               </p>
                               <span className="text-[10px]" style={{ color: '#6a7488' }}>Stage {p.stage_id}</span>
                           </div>
                           {p.code && (
                               <pre className="text-[11px] p-3 rounded bg-black/50 overflow-x-auto max-h-40" style={{ color: '#c8d0dc', border: '1px solid rgba(255,255,255,0.05)', fontFamily: 'JetBrains Mono' }}>
                                   {p.code}
                               </pre>
                           )}
                       </div>
                   ))}
                </div>
              </div>

            </div>
        )}

      </div>
    </div>
  );
};
export default TeamDetailPanel;
