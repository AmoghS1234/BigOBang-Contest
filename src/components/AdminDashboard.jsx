import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, LogOut, Clock, Radio, RefreshCw, StopCircle, Play, Pause,
  Plus, Minus, RotateCcw, Send, MessageSquare, Trophy, Zap,
  ChevronRight, AlertCircle, CheckCircle2, Timer, Megaphone, Calculator, Eye, EyeOff
} from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import ConfirmModal from './ConfirmModal';
import NetworkTimer from './NetworkTimer';
import { useGame } from '../contexts/GameContext';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { logout, session } = useAuth();
  const { globalMessage } = useGame();
  const [teams, setTeams] = useState([]);
  const [teamSolvedCounts, setTeamSolvedCounts] = useState({});
  const [globalPhase, setGlobalPhase] = useState('pre_launch');
  const [isPaused, setIsPaused] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState(null);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMsg, setModalMsg] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [announcementText, setAnnouncementText] = useState('');
  const [announcementSending, setAnnouncementSending] = useState(false);
  const [announcementDuration, setAnnouncementDuration] = useState(15);
  const [leaderboardRevealed, setLeaderboardRevealed] = useState(false);
  const [scoresTabulated, setScoresTabulated] = useState(false);

  useEffect(() => {
    fetchTeams();
    fetchGlobalSettings();
    const interval = setInterval(() => {
      fetchTeams();
      fetchGlobalSettings();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchTeams = async () => {
    const { data } = await supabase.from('teams').select('*');
    if (data) setTeams(data);

    // Fetch solved problem counts per team
    const { data: progress } = await supabase
      .from('problem_progress')
      .select('team_id, problem_id, status');

    if (progress) {
      const counts = {};
      progress.forEach(p => {
        if (p.status === 'solved' && !p.problem_id.startsWith('hint-')) {
          counts[p.team_id] = (counts[p.team_id] || 0) + 1;
        }
      });
      setTeamSolvedCounts(counts);
    }
  };

  const fetchGlobalSettings = async () => {
    const { data } = await supabase.from('global_settings').select('current_phase, is_paused').eq('id', 1).single();
    if (data) {
      setGlobalPhase(data.current_phase);
      setIsPaused(data.is_paused || false);
      setLeaderboardRevealed(data.current_phase === 'leaderboard');
    }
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
      `Switch to ${phase.replace(/_/g, ' ')}?`,
      `This will change the contest phase to "${phase.replace(/_/g, ' ')}" for all participants.`,
      async () => {
        await performAdminAction('UPDATE_PHASE', { phase });
        setGlobalPhase(phase);
      }
    );
  };

  const resetProgress = () => {
    confirmAction(
      'Reset contest progress?',
      'This will wipe all submission progress, scores, and hint usage. Teams, users, timer duration, and disqualification status are preserved.',
      async () => {
        await performAdminAction('RESET_PROGRESS');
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
      await performAdminAction('SEND_ANNOUNCEMENT', { text: announcementText.trim(), duration: announcementDuration });
      setAnnouncementText('');
    } finally {
      setAnnouncementSending(false);
    }
  };

  const togglePause = async () => {
    const newPaused = !isPaused;
    await performAdminAction('SET_PAUSED', { isPaused: newPaused });
    setIsPaused(newPaused);
  };

  const tabulateScores = () => {
    confirmAction(
      'Tabulate Final Scores?',
      'This will calculate and finalize all team scores including bonus points and unused hint rewards. This should only be done after the contest ends.',
      async () => {
        await performAdminAction('TABULATE_SCORES');
        setScoresTabulated(true);
        fetchTeams();
      }
    );
  };

  const revealLeaderboard = () => {
    confirmAction(
      'Reveal Leaderboard?',
      'This will calculate final rankings with tie-breakers and redirect ALL participants to the leaderboard page. Make sure scores are tabulated first!',
      async () => {
        await performAdminAction('REVEAL_LEADERBOARD');
        setLeaderboardRevealed(true);
        fetchGlobalSettings();
      }
    );
  };

  const hideLeaderboard = () => {
    confirmAction(
      'Hide Leaderboard?',
      'This will hide the leaderboard from participants. They will return to normal contest view.',
      async () => {
        await performAdminAction('HIDE_LEADERBOARD');
        setLeaderboardRevealed(false);
        fetchGlobalSettings();
      }
    );
  };

  const activeTeams = teams.filter(t => !t.is_disqualified).length;
  // Sort by solved count (desc), then by score (desc)
  const sortedTeams = [...teams].sort((a, b) => {
    const solvedA = teamSolvedCounts[a.id] || 0;
    const solvedB = teamSolvedCounts[b.id] || 0;
    if (solvedB !== solvedA) return solvedB - solvedA;
    return b.score - a.score;
  });
  const avgScore = teams.length > 0 ? Math.round(teams.reduce((s, t) => s + t.score, 0) / teams.length) : 0;
  const topScore = sortedTeams[0]?.score || 0;

  const getPhaseColor = () => {
    if (isPaused) return { bg: 'rgba(251,191,36,0.15)', border: 'rgba(251,191,36,0.3)', text: '#fbbf24', label: 'PAUSED' };
    switch (globalPhase) {
      case 'active': return { bg: 'rgba(74,222,128,0.15)', border: 'rgba(74,222,128,0.3)', text: '#4ade80', label: 'LIVE' };
      case 'completed': return { bg: 'rgba(248,113,113,0.15)', border: 'rgba(248,113,113,0.3)', text: '#f87171', label: 'ENDED' };
      default: return { bg: 'rgba(90,173,255,0.15)', border: 'rgba(90,173,255,0.3)', text: '#5aadff', label: 'PRE-LAUNCH' };
    }
  };

  const phaseStyle = getPhaseColor();

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'linear-gradient(180deg, rgba(10,12,20,0.95) 0%, rgba(5,8,15,0.98) 100%)' }}>
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center" style={{ background: 'rgba(90,173,255,0.1)', border: '1px solid rgba(90,173,255,0.2)' }}>
              <Zap size={20} style={{ color: '#5aadff' }} />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-white">Ground Control</h1>
              <p className="text-[10px] sm:text-xs text-gray-500">Mission Command Center</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { fetchTeams(); fetchGlobalSettings(); }}
              className="p-2.5 rounded-xl bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10 hover:text-white transition-all active:scale-95"
              title="Refresh"
            >
              <RefreshCw size={16} />
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all cursor-pointer active:scale-95"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Live Status Banner */}
        <div
          className="mb-6 p-3 sm:p-4 rounded-2xl flex items-center justify-between"
          style={{ background: phaseStyle.bg, border: `1px solid ${phaseStyle.border}` }}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-3 h-3 rounded-full" style={{ background: phaseStyle.text }} />
              {(globalPhase === 'active' && !isPaused) && (
                <div className="absolute inset-0 w-3 h-3 rounded-full animate-ping" style={{ background: phaseStyle.text, opacity: 0.5 }} />
              )}
            </div>
            <div>
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider" style={{ color: phaseStyle.text }}>
                {phaseStyle.label}
              </p>
              <p className="text-xs sm:text-sm text-white/70">
                {isPaused ? 'Contest is paused' : globalPhase === 'active' ? 'Contest in progress' : globalPhase === 'completed' ? 'Contest has ended' : 'Waiting to start'}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-white/50">Teams Online</p>
            <p className="text-lg sm:text-xl font-bold text-white">{activeTeams}</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/[0.06]">
            <div className="flex items-center gap-2 mb-2">
              <Users size={14} className="text-blue-400" />
              <span className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Teams</span>
            </div>
            <p className="text-2xl font-bold text-white">{teams.length}</p>
          </div>
          <div className="p-4 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/[0.06]">
            <div className="flex items-center gap-2 mb-2">
              <Trophy size={14} className="text-yellow-400" />
              <span className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Top Score</span>
            </div>
            <p className="text-2xl font-bold text-yellow-400">{topScore}</p>
          </div>
          <div className="p-4 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/[0.06]">
            <div className="flex items-center gap-2 mb-2">
              <Zap size={14} className="text-purple-400" />
              <span className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Avg Score</span>
            </div>
            <p className="text-2xl font-bold text-white">{avgScore}</p>
          </div>
          <div className="p-4 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/[0.06]">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 size={14} className="text-green-400" />
              <span className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Active</span>
            </div>
            <p className="text-2xl font-bold text-green-400">{activeTeams}<span className="text-sm text-gray-500">/{teams.length}</span></p>
          </div>
        </div>

        {/* Timer Section */}
        <div className="mb-6 p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-amber-500/[0.08] to-orange-500/[0.04] border border-amber-500/20">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Timer size={16} className="text-amber-400" />
            <span className="text-xs font-bold text-amber-400/80 uppercase tracking-wider">Contest Timer</span>
          </div>
          <div className="text-center mb-4">
            <div className="text-4xl sm:text-5xl lg:text-6xl font-mono font-bold text-amber-400 tracking-tight">
              <NetworkTimer />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="flex gap-1.5">
              <button
                onClick={() => adjustTimer('start')}
                className="px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
                style={{ background: 'rgba(74,222,128,0.15)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.25)' }}
              >
                <Play size={12} /> Start
              </button>
              <button
                onClick={() => adjustTimer('stop')}
                className="px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
                style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.25)' }}
              >
                <Pause size={12} /> Stop
              </button>
            </div>
            <div className="hidden sm:block w-px h-6 bg-white/10" />
            <div className="flex gap-1.5">
              <button
                onClick={() => adjustTimer('add', 5)}
                className="px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1 bg-white/5 text-white/70 border border-white/10 hover:bg-white/10"
              >
                <Plus size={12} />5m
              </button>
              <button
                onClick={() => adjustTimer('add', -5)}
                className="px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1 bg-white/5 text-white/70 border border-white/10 hover:bg-white/10"
              >
                <Minus size={12} />5m
              </button>
            </div>
            <div className="hidden sm:block w-px h-6 bg-white/10" />
            <div className="flex gap-1.5">
              <button
                onClick={() => adjustTimer('reset', 60)}
                className="px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1 bg-white/5 text-white/70 border border-white/10 hover:bg-white/10"
              >
                <RotateCcw size={10} />60m
              </button>
              <button
                onClick={() => adjustTimer('reset', 120)}
                className="px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1 bg-white/5 text-white/70 border border-white/10 hover:bg-white/10"
              >
                <RotateCcw size={10} />120m
              </button>
            </div>
          </div>
        </div>

        {/* Two Column Layout for Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">

          {/* Phase Controls */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <AlertCircle size={14} /> Event Controls
            </h3>
            <div className="space-y-2">
              <button
                onClick={() => updatePhase('active')}
                disabled={actionLoading || globalPhase === 'active'}
                className="w-full p-3 rounded-xl text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.2)' }}
              >
                <span className="flex items-center gap-2"><Play size={16} /> Start Event</span>
                {globalPhase === 'active' && <span className="text-xs opacity-60">Current</span>}
              </button>

              <button
                onClick={togglePause}
                disabled={actionLoading || globalPhase === 'pre_launch' || globalPhase === 'completed'}
                className="w-full p-3 rounded-xl text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: isPaused ? 'rgba(74,222,128,0.1)' : 'rgba(251,191,36,0.1)',
                  color: isPaused ? '#4ade80' : '#fbbf24',
                  border: `1px solid ${isPaused ? 'rgba(74,222,128,0.2)' : 'rgba(251,191,36,0.2)'}`
                }}
              >
                <span className="flex items-center gap-2">
                  {isPaused ? <><Play size={16} /> Resume Event</> : <><Pause size={16} /> Pause Event</>}
                </span>
                {isPaused && <span className="text-xs opacity-60">Paused</span>}
              </button>

              <button
                onClick={() => updatePhase('completed')}
                disabled={actionLoading || globalPhase === 'completed'}
                className="w-full p-3 rounded-xl text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: 'rgba(248,113,113,0.1)', color: '#f87171', border: '1px solid rgba(248,113,113,0.2)' }}
              >
                <span className="flex items-center gap-2"><StopCircle size={16} /> End Event</span>
                {globalPhase === 'completed' && <span className="text-xs opacity-60">Current</span>}
              </button>

              <button
                onClick={() => updatePhase('pre_launch')}
                disabled={actionLoading || globalPhase === 'pre_launch'}
                className="w-full p-3 rounded-xl text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: 'rgba(90,173,255,0.1)', color: '#5aadff', border: '1px solid rgba(90,173,255,0.2)' }}
              >
                <span className="flex items-center gap-2"><RotateCcw size={16} /> Back to Pre-Launch</span>
                {globalPhase === 'pre_launch' && <span className="text-xs opacity-60">Current</span>}
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Zap size={14} /> Quick Actions
            </h3>
            <div className="space-y-2">
              <button
                onClick={() => navigate('/aezakmi/hints')}
                className="w-full p-3 rounded-xl text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between"
                style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)' }}
              >
                <span className="flex items-center gap-2"><Radio size={16} /> Broadcast Hint Challenge</span>
                <ChevronRight size={16} className="opacity-50" />
              </button>

              <button
                onClick={resetProgress}
                disabled={actionLoading}
                className="w-full p-3 rounded-xl text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between disabled:opacity-40"
                style={{ background: 'rgba(248,113,113,0.08)', color: '#f87171', border: '1px solid rgba(248,113,113,0.15)' }}
              >
                <span className="flex items-center gap-2"><RotateCcw size={16} /> Reset Contest Progress</span>
                <ChevronRight size={16} className="opacity-50" />
              </button>
            </div>
            <p className="text-[10px] text-gray-600 mt-3 px-1">Reset clears scores, submissions & hints. Teams, timer config & DQ status preserved.</p>
          </div>
        </div>

        {/* Score & Leaderboard Controls */}
        <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-yellow-500/[0.08] to-amber-500/[0.04] border border-yellow-500/20">
          <h3 className="text-xs font-bold text-yellow-400/80 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Trophy size={14} /> Final Scores & Leaderboard
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={tabulateScores}
              disabled={actionLoading || globalPhase !== 'completed'}
              className="p-3 rounded-xl text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.25)' }}
            >
              <span className="flex items-center gap-2">
                <Calculator size={16} />
                Tabulate Scores
              </span>
              {scoresTabulated && <CheckCircle2 size={16} className="text-green-400" />}
            </button>

            {!leaderboardRevealed ? (
              <button
                onClick={revealLeaderboard}
                disabled={actionLoading || globalPhase !== 'completed'}
                className="p-3 rounded-xl text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: 'rgba(139,92,246,0.1)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.25)' }}
              >
                <span className="flex items-center gap-2">
                  <Eye size={16} />
                  Reveal Leaderboard
                </span>
              </button>
            ) : (
              <button
                onClick={hideLeaderboard}
                disabled={actionLoading}
                className="p-3 rounded-xl text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between disabled:opacity-40"
                style={{ background: 'rgba(248,113,113,0.1)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)' }}
              >
                <span className="flex items-center gap-2">
                  <EyeOff size={16} />
                  Hide Leaderboard
                </span>
                <span className="text-xs opacity-60">Live</span>
              </button>
            )}
          </div>
          <p className="text-[10px] text-gray-500 mt-3 px-1">
            {globalPhase !== 'completed'
              ? 'End the contest first to enable score tabulation.'
              : 'Tabulate scores first, then reveal the leaderboard to all participants.'}
          </p>
          {leaderboardRevealed && (
            <div className="mt-3 p-2 rounded-lg flex items-center gap-2" style={{ background: 'rgba(139,92,246,0.1)' }}>
              <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#a78bfa' }} />
              <span className="text-xs font-medium" style={{ color: '#a78bfa' }}>
                Leaderboard is LIVE — all participants are redirected to /leaderboard
              </span>
            </div>
          )}
        </div>

        {/* Announcement Section */}
        <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-purple-500/[0.08] to-pink-500/[0.04] border border-purple-500/20">
          <h3 className="text-xs font-bold text-purple-400/80 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Megaphone size={14} /> Send Announcement
          </h3>
          <div className="flex flex-col sm:flex-row gap-2 mb-3">
            <input
              type="text"
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendAnnouncement()}
              placeholder="Type a message to broadcast..."
              className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-purple-500/50 placeholder:text-gray-600 transition-colors"
              disabled={announcementSending}
            />
            <button
              onClick={sendAnnouncement}
              disabled={announcementSending || !announcementText.trim()}
              className="px-5 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer active:scale-95"
              style={{ background: 'rgba(168,85,247,0.2)', color: '#c084fc', border: '1px solid rgba(168,85,247,0.3)' }}
            >
              <Send size={14} /> Send
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider">Duration:</span>
            {[10, 15, 30, 60].map(d => (
              <button
                key={d}
                onClick={() => setAnnouncementDuration(d)}
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer active:scale-95"
                style={{
                  background: announcementDuration === d ? 'rgba(168,85,247,0.25)' : 'rgba(255,255,255,0.05)',
                  color: announcementDuration === d ? '#c084fc' : '#6b7280',
                  border: `1px solid ${announcementDuration === d ? 'rgba(168,85,247,0.4)' : 'rgba(255,255,255,0.08)'}`,
                }}
              >
                {d}s
              </button>
            ))}
          </div>
        </div>

        {/* Leaderboard */}
        <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-white/[0.06] flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Trophy size={14} className="text-yellow-400" /> Leaderboard
            </h3>
            <span className="text-xs text-gray-500">{teams.length} teams</span>
          </div>

          {teams.length === 0 ? (
            <div className="p-12 text-center">
              <Users size={40} className="mx-auto mb-4 text-gray-700" />
              <p className="text-sm text-gray-500">No teams registered yet</p>
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="lg:hidden divide-y divide-white/[0.04]">
                {sortedTeams.map((team, idx) => {
                  const solvedCount = teamSolvedCounts[team.id] || 0;
                  return (
                  <div
                    key={team.id}
                    onClick={() => navigate(`/aezakmi/team/${team.id}`)}
                    className="p-4 flex items-center gap-3 cursor-pointer transition-colors active:bg-white/5"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                      style={{
                        background: idx === 0 ? 'rgba(251,191,36,0.15)' : idx === 1 ? 'rgba(156,163,175,0.15)' : idx === 2 ? 'rgba(217,119,6,0.15)' : 'rgba(255,255,255,0.05)',
                        color: idx === 0 ? '#fbbf24' : idx === 1 ? '#9ca3af' : idx === 2 ? '#d97706' : '#6b7280'
                      }}
                    >
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{team.name}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-green-400 font-semibold">{solvedCount} solved</span>
                        <span className="text-xs text-yellow-400 font-semibold">{team.score} pts</span>
                        <span className="text-xs text-gray-500">{team.hints_available} hints</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[9px] uppercase font-bold px-2 py-1 rounded-md"
                        style={{
                          background: team.is_disqualified ? 'rgba(248,113,113,0.15)' : 'rgba(74,222,128,0.15)',
                          color: team.is_disqualified ? '#f87171' : '#4ade80'
                        }}
                      >
                        {team.is_disqualified ? 'DQ' : 'Active'}
                      </span>
                      <ChevronRight size={16} className="text-gray-600" />
                    </div>
                  </div>
                );})}
              </div>

              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      <th className="px-5 py-3 text-left text-[10px] font-bold text-gray-500 uppercase tracking-wider w-16">Rank</th>
                      <th className="px-5 py-3 text-left text-[10px] font-bold text-gray-500 uppercase tracking-wider">Team</th>
                      <th className="px-5 py-3 text-left text-[10px] font-bold text-gray-500 uppercase tracking-wider w-20">Solved</th>
                      <th className="px-5 py-3 text-left text-[10px] font-bold text-gray-500 uppercase tracking-wider w-24">Score</th>
                      <th className="px-5 py-3 text-left text-[10px] font-bold text-gray-500 uppercase tracking-wider w-20">Hints</th>
                      <th className="px-5 py-3 text-left text-[10px] font-bold text-gray-500 uppercase tracking-wider w-24">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {sortedTeams.map((team, idx) => {
                      const solvedCount = teamSolvedCounts[team.id] || 0;
                      return (
                      <tr
                        key={team.id}
                        onClick={() => navigate(`/aezakmi/team/${team.id}`)}
                        className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                      >
                        <td className="px-5 py-4">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                            style={{
                              background: idx === 0 ? 'rgba(251,191,36,0.15)' : idx === 1 ? 'rgba(156,163,175,0.15)' : idx === 2 ? 'rgba(217,119,6,0.15)' : 'rgba(255,255,255,0.05)',
                              color: idx === 0 ? '#fbbf24' : idx === 1 ? '#9ca3af' : idx === 2 ? '#d97706' : '#6b7280'
                            }}
                          >
                            {idx + 1}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-white">{team.name}</p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-green-400">{solvedCount}/9</p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-yellow-400">{team.score}</p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm text-gray-400 font-mono">{team.hints_available}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-md"
                            style={{
                              background: team.is_disqualified ? 'rgba(248,113,113,0.15)' : 'rgba(74,222,128,0.15)',
                              color: team.is_disqualified ? '#f87171' : '#4ade80'
                            }}
                          >
                            {team.is_disqualified ? 'Disqualified' : 'Active'}
                          </span>
                        </td>
                      </tr>
                    );})}
                  </tbody>
                </table>
              </div>
            </>
          )}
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
