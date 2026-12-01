import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabaseClient';
import { ArrowLeft, User, CheckCircle, AlertTriangle, Trophy, Zap, Lightbulb } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const TeamDetailPanel = () => {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  const performAdminAction = async (action, payload = {}) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/admin/action`, {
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
      const [tRes, mRes, pRes] = await Promise.all([
        supabase.from('teams').select('*').eq('id', teamId).single(),
        supabase.from('users').select('*').eq('team_id', teamId),
        supabase.from('problem_progress').select('*').eq('team_id', teamId)
      ]);
      if (tRes.data) setTeam(tRes.data);
      if (mRes.data) setMembers(mRes.data);
      if (pRes.data) setProblems(pRes.data);
      setLoading(false);
    };
    fetchDetails();
  }, [teamId]);

  const toggleDisqualified = async () => {
    if (!team) return;
    const newVal = !team.is_disqualified;
    if (confirm(`Are you sure you want to ${newVal ? 'disqualify' : 're-qualify'} ${team.name}?`)) {
      await performAdminAction('SET_DISQUALIFIED', { teamId: team.id, is_disqualified: newVal });
      setTeam({ ...team, is_disqualified: newVal });
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center" style={{ background: 'linear-gradient(180deg, rgba(10,12,20,0.95) 0%, rgba(5,8,15,0.98) 100%)' }}>
        <p className="text-gray-500">Loading team data...</p>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center" style={{ background: 'linear-gradient(180deg, rgba(10,12,20,0.95) 0%, rgba(5,8,15,0.98) 100%)' }}>
        <p className="text-gray-500 mb-4">Team not found</p>
        <button onClick={() => navigate('/aezakmi')} className="text-blue-400 text-sm hover:underline">
          Back to Dashboard
        </button>
      </div>
    );
  }

  const solvedCount = problems.filter(p => p.status === 'solved').length;

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'linear-gradient(180deg, rgba(10,12,20,0.95) 0%, rgba(5,8,15,0.98) 100%)' }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">

        <button
          onClick={() => navigate('/aezakmi')}
          className="flex items-center gap-2 mb-6 text-sm transition-colors hover:text-white active:scale-95"
          style={{ color: '#8a94a8', cursor: 'pointer', background: 'none', border: 'none' }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        {/* Team Header */}
        <div className="p-5 sm:p-6 rounded-2xl mb-6" style={{ background: team.is_disqualified ? 'rgba(248,113,113,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${team.is_disqualified ? 'rgba(248,113,113,0.2)' : 'rgba(255,255,255,0.06)'}` }}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight" style={{ color: team.is_disqualified ? '#f87171' : '#eef0f4' }}>
                  {team.name}
                </h1>
                {team.is_disqualified && (
                  <span className="text-[10px] uppercase font-bold px-2 py-1 rounded-md" style={{ background: 'rgba(248,113,113,0.2)', color: '#f87171' }}>
                    Disqualified
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-4 text-sm" style={{ color: '#8a94a8' }}>
                <span className="flex items-center gap-1.5"><Trophy size={14} className="text-yellow-400" /> {team.score} pts</span>
                <span className="flex items-center gap-1.5"><Zap size={14} className="text-purple-400" /> +{team.bonus_score} bonus</span>
                <span className="flex items-center gap-1.5"><Lightbulb size={14} className="text-amber-400" /> {team.hints_available} hints</span>
              </div>
            </div>

            <button
              onClick={toggleDisqualified}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer active:scale-95"
              style={{
                background: team.is_disqualified ? 'rgba(74,222,128,0.1)' : 'rgba(248,113,113,0.1)',
                color: team.is_disqualified ? '#4ade80' : '#f87171',
                border: `1px solid ${team.is_disqualified ? 'rgba(74,222,128,0.2)' : 'rgba(248,113,113,0.2)'}`
              }}
            >
              {team.is_disqualified ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
              {team.is_disqualified ? 'Restore Access' : 'Disqualify'}
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="p-4 rounded-xl text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-2xl font-bold text-white">{members.length}</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Members</p>
          </div>
          <div className="p-4 rounded-xl text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-2xl font-bold text-green-400">{solvedCount}</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Solved</p>
          </div>
          <div className="p-4 rounded-xl text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-2xl font-bold text-white">{problems.length}</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Attempts</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Crew Members */}
          <div className="p-4 sm:p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2" style={{ color: '#8a94a8' }}>
              <User size={14} className="text-blue-400" /> Crew Members
            </h3>
            <div className="space-y-2">
              {members.length === 0 && <p className="text-sm text-gray-600">No members registered</p>}
              {members.map(m => (
                <div key={m.id} className="p-3 rounded-xl flex items-center gap-3" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(90,173,255,0.1)' }}>
                    <User size={14} style={{ color: '#5aadff' }} />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-white">{m.full_name || 'Anonymous'}</p>
                    <p className="text-xs text-gray-500">{m.usn}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Problem Progress */}
          <div className="p-4 sm:p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2" style={{ color: '#8a94a8' }}>
              <Zap size={14} className="text-purple-400" /> Submissions
            </h3>
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {problems.length === 0 && <p className="text-sm text-gray-600">No submissions yet</p>}
              {problems.filter(p => p.status === 'solved' || p.attempts > 0).map(p => (
                <div key={p.id} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: p.status === 'solved' ? '#4ade80' : '#fbbf24' }}
                      />
                      <p className="font-mono text-xs font-semibold text-white">{p.problem_id}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-500">Stage {p.stage_id}</span>
                      <span
                        className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded"
                        style={{
                          background: p.status === 'solved' ? 'rgba(74,222,128,0.15)' : 'rgba(251,191,36,0.15)',
                          color: p.status === 'solved' ? '#4ade80' : '#fbbf24'
                        }}
                      >
                        {p.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-[10px] text-gray-600 mt-1">Attempts: {p.attempts}/3</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TeamDetailPanel;
