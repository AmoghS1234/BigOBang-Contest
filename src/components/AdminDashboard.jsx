import { useState, useEffect } from 'react';
import { Users, Activity, LogOut, Clock, Radio, RefreshCw, Zap, StopCircle, Play, Pause, Plus, Minus, RotateCcw, Send, MessageSquare } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import TeamDetailPanel from './TeamDetailPanel';
import HintBroadcastPanel from './HintBroadcastPanel';
import ConfirmModal from './ConfirmModal';
import NetworkTimer from './NetworkTimer';
import { useGame } from '../contexts/GameContext';

const AdminDashboard = () => {
  const { logout, session } = useAuth();
  const { globalMessage } = useGame();
  const [teams, setTeams] = useState([]);
  const [globalPhase, setGlobalPhase] = useState('pre_launch');
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [showHintPanel, setShowHintPanel] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState(null);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMsg, setModalMsg] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [announcementText, setAnnouncementText] = useState('');
  const [announcementSending, setAnnouncementSending] = useState(false);

  useEffect(() => {
    fetchTeams();
    fetchGlobalSettings();
    const interval = setInterval(fetchTeams, 15000);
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

  const performAdminAction = async (action, payload = {}) => {
    setActionLoading(true);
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
    } finally {
      setActionLoading(false);
    }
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
        await performAdminAction('UPDATE_PHASE', { phase });
        setGlobalPhase(phase);
      }
    );
  };

  const resetAll = () => {
    confirmAction(
      'Reset all progress?',
      'This will wipe all submission progress, scores, and hint usage. It resets the phase to pre_launch. Teams and users are NOT deleted.',
      async () => {
        await performAdminAction('RESET_ALL');
        fetchTeams();
        setGlobalPhase('pre_launch');
      }
    );
  };

  const adjustTimer = async (action, valueMin = 0) => {
    await performAdminAction('ADJUST_TIMER', { actionType: action, valueMin });
  };

  const sendAnnouncement = async () => {
    if (!announcementText.trim()) return;
    setAnnouncementSending(true);
    try {
      await performAdminAction('SEND_ANNOUNCEMENT', { text: announcementText.trim() });
      setAnnouncementText('');
    } finally {
      setAnnouncementSending(false);
    }
  };

  if (showHintPanel) {
    return <HintBroadcastPanel onClose={() => setShowHintPanel(false)} />;
  }

  if (selectedTeam) {
    return <TeamDetailPanel team={selectedTeam} onClose={() => setSelectedTeam(null)} onRefresh={fetchTeams} />;
  }

  const phaseButtons = [
    { phase: 'active', label: 'Start Event', icon: <Play size={14} />, color: 'green' },
    { phase: 'phase_1_complete', label: 'End Phase 1', icon: <Pause size={14} />, color: 'orange' },
    { phase: 'completed', label: 'End Event', icon: <StopCircle size={14} />, color: 'red' },
  ];

  const activeTeams = teams.filter(t => !t.is_disqualified).length;

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-24">

        {/* Header */}
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Ground Control</h1>
            <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5">Big-O Bang Admin Panel</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={fetchTeams} className="p-2 rounded-lg bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10 transition" title="Refresh">
              <RefreshCw size={16} />
            </button>
            <button onClick={logout} className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition cursor-pointer">
              <LogOut size={14} /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Phase</p>
            <h2 className="text-base sm:text-xl font-bold text-white truncate">{globalPhase.replace(/_/g, ' ').toUpperCase()}</h2>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Teams</p>
            <h2 className="text-base sm:text-xl font-bold text-white">{activeTeams}<span className="text-gray-500 text-sm">/{teams.length}</span></h2>
          </div>
          <div className="col-span-2 sm:col-span-1 p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Avg Score</p>
            <h2 className="text-base sm:text-xl font-bold text-white">
              {teams.length > 0 ? Math.round(teams.reduce((s, t) => s + t.score, 0) / teams.length) : 0}
            </h2>
          </div>
        </div>

        {/* Timer */}
        <div className="p-5 sm:p-6 rounded-xl bg-yellow-500/5 border border-yellow-500/10 mb-6 text-center">
          <p className="text-[9px] sm:text-[10px] text-yellow-500/60 uppercase tracking-widest font-bold mb-2 flex items-center justify-center gap-1.5">
            <Clock size={11} /> Contest Timer
          </p>
          <div className="text-4xl sm:text-5xl md:text-6xl font-mono font-bold text-yellow-400 mb-4 tracking-tight">
            <NetworkTimer />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="flex gap-2">
              <button onClick={() => adjustTimer('start')} className="px-3 sm:px-4 py-2 bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1"><Play size={12} /><span className="hidden xs:inline">Start</span></button>
              <button onClick={() => adjustTimer('stop')} className="px-3 sm:px-4 py-2 bg-orange-500/10 text-orange-400 border border-orange-500/20 hover:bg-orange-500/20 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1"><Pause size={12} /><span className="hidden xs:inline">Pause</span></button>
            </div>
            <div className="w-px h-5 bg-white/10 mx-0.5 hidden sm:block" />
            <div className="flex gap-2">
              <button onClick={() => adjustTimer('add', 5)} className="px-2 sm:px-3 py-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-0.5"><Plus size={12} />5m</button>
              <button onClick={() => adjustTimer('add', -5)} className="px-2 sm:px-3 py-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-0.5"><Minus size={12} />5m</button>
            </div>
            <div className="w-px h-5 bg-white/10 mx-0.5 hidden sm:block" />
            <div className="flex gap-2">
              <button onClick={() => adjustTimer('reset', 60)} className="px-2 sm:px-3 py-2 bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1"><RotateCcw size={12} />60m</button>
              <button onClick={() => adjustTimer('reset', 120)} className="px-2 sm:px-3 py-2 bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1"><RotateCcw size={12} />120m</button>
            </div>
          </div>
        </div>

        {/* Announcement */}
        <div className="p-4 sm:p-5 rounded-xl bg-purple-500/5 border border-purple-500/10 mb-6">
          <h3 className="text-[9px] sm:text-[10px] font-bold text-purple-400/60 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <MessageSquare size={11} /> Send Announcement
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendAnnouncement()}
              placeholder="Type a message to broadcast to all teams..."
              className="flex-1 bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm outline-none focus:border-purple-500/50 placeholder:text-gray-600"
              disabled={announcementSending}
            />
            <button
              onClick={sendAnnouncement}
              disabled={announcementSending || !announcementText.trim()}
              className="px-4 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              style={{ background: 'rgba(168,85,247,0.15)', color: '#a855f7', border: '1px solid rgba(168,85,247,0.2)' }}
            >
              <Send size={14} /> Send
            </button>
          </div>
          <p className="text-[10px] text-gray-600 mt-2">Message will appear as a toast notification on all team screens.</p>
        </div>

        {/* Phase Controls + Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8">
          <div className="p-4 sm:p-5 rounded-xl bg-white/5 border border-white/10">
            <h3 className="text-[9px] sm:text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 sm:mb-4">Phase Controls</h3>
            <div className="grid grid-cols-1 gap-2">
              {phaseButtons.map(btn => (
                <button
                  key={btn.phase}
                  onClick={() => updatePhase(btn.phase)}
                  disabled={actionLoading || globalPhase === btn.phase}
                  className={`p-3 bg-${btn.color}-500/10 text-${btn.color}-400 border border-${btn.color}-500/20 rounded-lg text-xs font-bold hover:bg-${btn.color}-500/20 transition cursor-pointer flex items-center gap-2 justify-center disabled:opacity-30 disabled:cursor-not-allowed`}
                  style={{
                    background: `rgba(${btn.color === 'green' ? '74,222,128' : btn.color === 'orange' ? '251,191,36' : '248,113,113'},0.1)`,
                    color: btn.color === 'green' ? '#4ade80' : btn.color === 'orange' ? '#fbbf24' : '#f87171',
                    borderColor: `rgba(${btn.color === 'green' ? '74,222,128' : btn.color === 'orange' ? '251,191,36' : '248,113,113'},0.2)`,
                  }}
                >
                  {btn.icon} {btn.label} {globalPhase === btn.phase && '(Current)'}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-white/5 border border-white/10">
            <h3 className="text-[9px] sm:text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 sm:mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => setShowHintPanel(true)}
                className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-bold hover:bg-emerald-500/20 transition cursor-pointer flex items-center gap-2 justify-center"
              >
                <Radio size={14} /> Broadcast Hint
              </button>
              <button
                onClick={resetAll}
                disabled={actionLoading}
                className="p-3 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-xs font-bold hover:bg-red-500/20 transition cursor-pointer flex items-center gap-2 justify-center disabled:opacity-30"
              >
                <RotateCcw size={14} /> Reset Progress
              </button>
            </div>
            <p className="text-[10px] text-gray-600 mt-3">Reset clears scores & submissions. Teams and users are NOT affected.</p>
          </div>
        </div>

        {/* Teams — Card layout on mobile, Table on desktop */}
        <h3 className="text-[9px] sm:text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
          <Users size={12} /> Leaderboard
        </h3>

        {/* Mobile: cards */}
        <div className="sm:hidden flex flex-col gap-2">
          {teams.length === 0 && (
            <div className="p-8 rounded-xl bg-white/5 border border-white/10 text-center">
              <Users size={32} className="mx-auto mb-3 text-gray-600" />
              <p className="text-sm text-gray-500">No teams registered yet</p>
            </div>
          )}
          {teams.sort((a, b) => b.score - a.score).map((team, idx) => (
            <div
              key={team.id}
              onClick={() => setSelectedTeam(team)}
              className="p-4 rounded-xl bg-white/5 border border-white/10 active:bg-blue-500/10 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-gray-500 w-5">{idx + 1}.</span>
                  <span className="text-sm font-medium text-white truncate max-w-[180px]">{team.name}</span>
                </div>
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${team.is_disqualified ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                  {team.is_disqualified ? 'DQ' : 'Active'}
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs text-gray-400 pl-7">
                <span>Score: <strong className="text-yellow-400">{team.score}</strong></span>
                <span>Hints: <strong className="text-white">{team.hints_available}</strong></span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop: table */}
        <div className="hidden sm:block rounded-xl overflow-hidden border border-white/10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-gray-500 text-[10px] uppercase tracking-widest">
                <th className="p-4 font-medium w-8">#</th>
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Score</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Hints</th>
              </tr>
            </thead>
            <tbody>
              {teams.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center">
                    <Users size={32} className="mx-auto mb-3 text-gray-600" />
                    <p className="text-sm text-gray-500">No teams registered yet</p>
                  </td>
                </tr>
              )}
              {teams.sort((a, b) => b.score - a.score).map((team, idx) => (
                <tr key={team.id}
                    onClick={() => setSelectedTeam(team)}
                    className="cursor-pointer transition-colors hover:bg-blue-500/5"
                    style={{ borderTop: '1px solid rgba(255,255,255,0.03)', background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}
                >
                  <td className="p-4 text-xs text-gray-500 font-mono">{idx + 1}</td>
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
                    <span className="text-sm font-mono text-white">{team.hints_available}</span>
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
