import { useState, useEffect } from 'react';
import { Users, Activity, LogOut, Clock } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import TeamDetailPanel from './TeamDetailPanel';
import HintBroadcastPanel from './HintBroadcastPanel';
import ConfirmModal from './ConfirmModal';
import NetworkTimer from './NetworkTimer';
import { useGame } from '../contexts/GameContext';

const AdminDashboard = () => {
  const { logout } = useAuth();
  const { globalMessage } = useGame();
  const [teams, setTeams] = useState([]);
  const [globalPhase, setGlobalPhase] = useState('pre_launch');
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [showHintPanel, setShowHintPanel] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState(null);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMsg, setModalMsg] = useState('');

  useEffect(() => {
    fetchTeams();
    const interval = setInterval(fetchTeams, 15000);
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

  const confirmAction = (title, msg, action) => {
    setModalTitle(title);
    setModalMsg(msg);
    setModalAction(() => action);
    setModalOpen(true);
  };

  const handleConfirm = async () => {
    setModalOpen(false);
    if (modalAction) await modalAction();
  };

  const updatePhase = (phase) => {
    confirmAction(
      `Switch to ${phase}?`,
      `This will change the contest phase to "${phase}" for all students.`,
      async () => {
        await supabase.from('global_settings').update({ current_phase: phase }).eq('id', 1);
        setGlobalPhase(phase);
      }
    );
  };

  const resetAll = () => {
    confirmAction(
      'Reset all data?',
      'This will wipe all progress, scores, logs, and reset the phase to pre_launch. Teams and users are kept.',
      async () => {
        await supabase.from('global_settings').update({ current_phase: 'pre_launch', global_message: '' }).eq('id', 1);
        await supabase.from('problem_progress').delete().not('id', 'is', null);
        await supabase.from('sabotage_logs').delete().not('id', 'is', null);
        await supabase.from('event_feed').delete().not('id', 'is', null);
        await supabase.from('security_alerts').delete().not('id', 'is', null);
        await supabase.from('teams').update({ score: 0, bonus_score: 0, hints_available: 2, hints_used: 0, ship_health: 0, is_disqualified: false }).not('id', 'is', null);
        fetchTeams();
        setGlobalPhase('pre_launch');
      }
    );
  };

  const adjustTimer = async (action, valueMin = 0) => {
    const { data } = await supabase.from('global_settings').select('global_message').eq('id', 1).single();
    let currentMsg = {};
    if (data?.global_message) { try { currentMsg = JSON.parse(data.global_message); } catch {} }

    let timer = currentMsg.timer || { endTime: null, frozenRemaining: 120 * 60 };

    if (action === 'start') {
      if (!timer.endTime) timer.endTime = Date.now() + (timer.frozenRemaining * 1000);
    } else if (action === 'stop') {
      if (timer.endTime) {
        timer.frozenRemaining = Math.floor((timer.endTime - Date.now()) / 1000);
        timer.endTime = null;
      }
    } else if (action === 'reset') {
      timer.frozenRemaining = valueMin * 60;
      timer.endTime = null;
    } else if (action === 'add') {
      const addedSec = valueMin * 60;
      if (timer.endTime) timer.endTime += (addedSec * 1000);
      else timer.frozenRemaining += addedSec;
    }

    currentMsg.timer = timer;
    await supabase.from('global_settings').update({ global_message: JSON.stringify(currentMsg) }).eq('id', 1);
  };

  if (showHintPanel) {
    return <HintBroadcastPanel onClose={() => setShowHintPanel(false)} />;
  }

  if (selectedTeam) {
    return <TeamDetailPanel team={selectedTeam} onClose={() => setSelectedTeam(null)} onRefresh={fetchTeams} />;
  }

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="max-w-7xl mx-auto px-8 pt-12 pb-24">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
          </div>
          <button onClick={logout} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition">
            <LogOut size={16} /> Logout
          </button>
        </div>

        {/* Status + Timer */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="flex flex-col gap-6">
            <div className="p-5 rounded-xl flex items-center justify-between bg-white/5 border border-white/10">
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Phase</p>
                <h2 className="text-2xl font-bold text-white">{globalPhase.toUpperCase()}</h2>
              </div>
              <Activity className="text-blue-400 opacity-60" size={28} />
            </div>
            <div className="p-5 rounded-xl flex items-center justify-between bg-white/5 border border-white/10">
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Teams</p>
                <h2 className="text-2xl font-bold text-white">{teams.length}</h2>
              </div>
              <Users className="text-gray-500 opacity-60" size={28} />
            </div>
          </div>

          <div className="lg:col-span-2 p-6 rounded-xl flex flex-col items-center justify-center bg-yellow-500/5 border border-yellow-500/10">
            <p className="text-[10px] text-yellow-500/60 uppercase tracking-widest font-bold mb-3 flex items-center gap-1.5">
              <Clock size={12} /> Timer
            </p>
            <div className="text-5xl md:text-6xl font-mono font-bold text-yellow-400 mb-6 tracking-tight">
              <NetworkTimer />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button onClick={() => adjustTimer('start')} className="px-5 py-2 bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 rounded-lg text-xs font-bold transition">Start</button>
              <button onClick={() => adjustTimer('stop')} className="px-5 py-2 bg-orange-500/10 text-orange-400 border border-orange-500/20 hover:bg-orange-500/20 rounded-lg text-xs font-bold transition">Pause</button>
              <div className="w-px h-6 bg-white/10 mx-1" />
              <button onClick={() => adjustTimer('add', 5)} className="px-4 py-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 rounded-lg text-xs font-bold transition">+5m</button>
              <button onClick={() => adjustTimer('add', -5)} className="px-4 py-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 rounded-lg text-xs font-bold transition">-5m</button>
              <div className="w-px h-6 bg-white/10 mx-1" />
              <button onClick={() => adjustTimer('reset', 60)} className="px-4 py-2 bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10 rounded-lg text-xs font-bold transition">60m</button>
              <button onClick={() => adjustTimer('reset', 120)} className="px-4 py-2 bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10 rounded-lg text-xs font-bold transition">120m</button>
            </div>
          </div>
        </div>

        {/* Phase Controls + Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          <div className="p-5 rounded-xl bg-white/5 border border-white/10">
            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Phase Controls</h3>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => updatePhase('active')} className="p-3 bg-green-500/10 text-green-400 border border-green-500/20 rounded-lg text-xs font-bold hover:bg-green-500/20 transition">1. Start Event</button>
              <button onClick={() => updatePhase('phase_1_complete')} className="p-3 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-lg text-xs font-bold hover:bg-orange-500/20 transition">2. Stop Phase 1</button>
              <button onClick={() => updatePhase('sabotage')} className="p-3 bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 rounded-lg text-xs font-bold hover:bg-yellow-500/20 transition">3. Sabotage Round</button>
              <button onClick={() => updatePhase('completed')} className="p-3 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-xs font-bold hover:bg-red-500/20 transition">4. End Event</button>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white/5 border border-white/10">
            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Other Actions</h3>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setShowHintPanel(true)} className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-bold hover:bg-emerald-500/20 transition">Broadcast Hint</button>
              <button onClick={resetAll} className="p-3 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-xs font-bold hover:bg-red-500/20 transition">Reset All Data</button>
            </div>
          </div>
        </div>

        {/* Teams Table */}
        <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Teams</h3>
        <div className="rounded-xl overflow-hidden border border-white/10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-gray-500 text-[10px] uppercase tracking-widest">
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Score</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium w-full">Health</th>
              </tr>
            </thead>
            <tbody>
              {teams.sort((a,b) => b.score - a.score).map((team, idx) => (
                <tr key={team.id}
                    onClick={() => setSelectedTeam(team)}
                    className="cursor-pointer transition-colors hover:bg-blue-500/5"
                    style={{ borderTop: '1px solid rgba(255,255,255,0.03)', background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}
                >
                  <td className="p-4 text-sm font-medium text-white">{team.name}</td>
                  <td className="p-4 text-sm font-bold text-yellow-400">{team.score}</td>
                  <td className="p-4">
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full"
                          style={{
                            background: team.is_disqualified ? 'rgba(248,113,113,0.1)' : 'rgba(74,222,128,0.1)',
                            color: team.is_disqualified ? '#f87171' : '#4ade80'
                          }}>
                      {team.is_disqualified ? 'DQ' : 'Active'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold w-10 text-white">{team.ship_health}%</span>
                      <div className="h-1.5 rounded-full flex-1 overflow-hidden bg-white/5">
                        <div className="h-full rounded-full" style={{ width: `${Math.min(100, team.ship_health)}%`, background: team.ship_health > 50 ? '#4ade80' : '#f87171' }} />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ConfirmModal
           isOpen={modalOpen}
           title={modalTitle}
           message={modalMsg}
           type="danger"
           confirmText="Confirm"
           onConfirm={handleConfirm}
           onCancel={() => setModalOpen(false)}
        />
      </div>
    </div>
  );
};

export default AdminDashboard;
