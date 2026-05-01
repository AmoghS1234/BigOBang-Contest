import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, LogOut, Radio, RefreshCw, StopCircle, Play, Pause,
  Plus, Minus, RotateCcw, Send, Trophy, Zap, X,
  ChevronRight, AlertCircle, CheckCircle2, Timer, Megaphone, Calculator, Eye, EyeOff
} from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import ConfirmModal from './ConfirmModal';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { logout, session } = useAuth();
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

  // Timer state - managed directly for faster admin updates
  const [timerDisplay, setTimerDisplay] = useState('T-00:00:00');
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSet, setTimerSet] = useState(false);
  const [timerOvertime, setTimerOvertime] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('');
  const timerDataRef = useRef(null);

  useEffect(() => {
    fetchTeams();
    fetchGlobalSettings();
    const interval = setInterval(() => {
      fetchTeams();
      fetchGlobalSettings();
    }, 5000); // Poll every 5s for admin
    return () => clearInterval(interval);
  }, []);

  // Timer tick effect
  useEffect(() => {
    const tick = () => {
      const t = timerDataRef.current;
      if (!t) {
        setTimerDisplay('T-00:00:00');
        setTimerRunning(false);
        setTimerSet(false);
        setTimerOvertime(false);
        return;
      }

      setTimerSet(true);
      let rem;
      if (t.endTime) {
        rem = Math.floor((t.endTime - Date.now()) / 1000);
        setTimerRunning(true);
      } else {
        rem = t.frozenRemaining ?? 0;
        setTimerRunning(false);
      }

      // Space mission format: T- for time remaining, T+ for overtime
      const isOvertime = rem <= 0;
      setTimerOvertime(isOvertime);
      const abs = Math.abs(rem);
      const h = String(Math.floor(abs / 3600)).padStart(2, '0');
      const m = String(Math.floor((abs % 3600) / 60)).padStart(2, '0');
      const s = String(abs % 60).padStart(2, '0');
      setTimerDisplay(`T${isOvertime ? '+' : '-'}${h}:${m}:${s}`);
    };

    tick();
    const interval = setInterval(tick, 500); // Faster tick for admin
    return () => clearInterval(interval);
  }, []);

  const fetchTeams = async () => {
    const { data } = await supabase.from('teams').select('*');
    if (data) setTeams(data);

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
    const { data } = await supabase.from('global_settings').select('current_phase, is_paused, global_message').eq('id', 1).single();
    if (data) {
      setGlobalPhase(data.current_phase);
      setIsPaused(data.is_paused || false);
      setLeaderboardRevealed(data.current_phase === 'leaderboard');

      // Parse timer from global_message
      if (data.global_message) {
        try {
          const msg = JSON.parse(data.global_message);
          // Handle both null and undefined timer
          timerDataRef.current = msg.timer ?? null;
          setTimerSet(!!msg.timer);
        } catch {
          timerDataRef.current = null;
          setTimerSet(false);
        }
      } else {
        timerDataRef.current = null;
        setTimerSet(false);
      }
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
      // Immediately refresh after action
      await fetchGlobalSettings();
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
      case 'leaderboard': return { bg: 'rgba(139,92,246,0.15)', border: 'rgba(139,92,246,0.3)', text: '#a78bfa', label: 'LEADERBOARD' };
      default: return { bg: 'rgba(90,173,255,0.15)', border: 'rgba(90,173,255,0.3)', text: '#5aadff', label: 'PRE-LAUNCH' };
    }
  };

  const phaseStyle = getPhaseColor();

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'linear-gradient(180deg, rgba(10,12,20,0.95) 0%, rgba(5,8,15,0.98) 100%)' }}>
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center" style={{ background: 'rgba(90,173,255,0.1)', border: '1px solid rgba(90,173,255,0.2)' }}>
              <Zap size={18} style={{ color: '#5aadff' }} />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-white">Ground Control</h1>
              <p className="text-[10px] text-gray-500 hidden sm:block">Mission Command Center</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { fetchTeams(); fetchGlobalSettings(); }}
              className="p-2 sm:p-2.5 rounded-xl bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10 transition-all active:scale-95"
            >
              <RefreshCw size={14} />
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all cursor-pointer active:scale-95"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Live Status Banner */}
        <div
          className="mb-4 sm:mb-6 p-3 rounded-xl flex items-center justify-between"
          style={{ background: phaseStyle.bg, border: `1px solid ${phaseStyle.border}` }}
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: phaseStyle.text }} />
              {(globalPhase === 'active' && !isPaused) && (
                <div className="absolute inset-0 w-2.5 h-2.5 rounded-full animate-ping" style={{ background: phaseStyle.text, opacity: 0.5 }} />
              )}
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: phaseStyle.text }}>
                {phaseStyle.label}
              </p>
              <p className="text-xs text-white/60 hidden sm:block">
                {isPaused ? 'Contest is paused' : globalPhase === 'active' ? 'Contest in progress' : globalPhase === 'completed' ? 'Contest has ended' : globalPhase === 'leaderboard' ? 'Showing results' : 'Waiting to start'}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-white/40">Active</p>
            <p className="text-lg font-bold text-white">{activeTeams}<span className="text-xs text-gray-500">/{teams.length}</span></p>
          </div>
        </div>

        {/* Stats Grid - 2x2 on mobile */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6">
          {[
            { icon: Users, color: 'text-blue-400', label: 'Teams', value: teams.length },
            { icon: Trophy, color: 'text-yellow-400', label: 'Top', value: topScore, isScore: true },
            { icon: Zap, color: 'text-purple-400', label: 'Avg', value: avgScore },
            { icon: CheckCircle2, color: 'text-green-400', label: 'Active', value: activeTeams },
          ].map(({ icon: Icon, color, label, value, isScore }) => (
            <div key={label} className="p-3 sm:p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <div className="flex items-center gap-1.5 mb-1">
                <Icon size={12} className={color} />
                <span className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-wider font-medium">{label}</span>
              </div>
              <p className={`text-xl sm:text-2xl font-bold ${isScore ? 'text-yellow-400' : 'text-white'}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Timer Section - Compact on mobile */}
        <div className="mb-4 sm:mb-6 p-3 sm:p-5 rounded-xl bg-gradient-to-br from-amber-500/[0.08] to-orange-500/[0.04] border border-amber-500/20">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Timer size={14} className="text-amber-400" />
              <span className="text-[10px] font-bold text-amber-400/80 uppercase tracking-wider">Timer</span>
            </div>
            {!timerSet ? (
              <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-gray-500/20 text-gray-400">Not Set</span>
            ) : timerRunning ? (
              <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">Running</span>
            ) : (
              <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-400">Stopped</span>
            )}
          </div>

          <div className="text-center mb-3">
            <div className={`text-3xl sm:text-5xl font-mono font-bold tracking-tight ${timerOvertime ? 'text-red-400' : 'text-amber-400'}`}>
              {timerDisplay}
            </div>
            {timerOvertime && (
              <p className="text-xs font-bold uppercase mt-1 text-red-400">OVERTIME</p>
            )}
          </div>

          {/* Timer Controls */}
          <div className="space-y-2">
            {/* Start/Stop/Clear row */}
            <div className="flex gap-2">
              <button
                onClick={() => adjustTimer('start')}
                disabled={timerRunning || !timerSet}
                className="flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 disabled:opacity-40"
                style={{ background: 'rgba(74,222,128,0.15)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.25)' }}
              >
                <Play size={12} /> Start
              </button>
              <button
                onClick={() => adjustTimer('stop')}
                disabled={!timerRunning}
                className="flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 disabled:opacity-40"
                style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.25)' }}
              >
                <Pause size={12} /> Stop
              </button>
              <button
                onClick={() => adjustTimer('clear')}
                disabled={timerRunning}
                className="px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 disabled:opacity-40"
                style={{ background: 'rgba(248,113,113,0.15)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)' }}
              >
                <X size={12} /> Clear
              </button>
            </div>

            {/* Adjust row */}
            <div className="flex gap-2">
              <button
                onClick={() => adjustTimer('add', -5)}
                className="flex-1 px-2 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1 bg-white/5 text-white/70 border border-white/10"
              >
                <Minus size={12} />5m
              </button>
              <button
                onClick={() => adjustTimer('add', 5)}
                className="flex-1 px-2 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1 bg-white/5 text-white/70 border border-white/10"
              >
                <Plus size={12} />5m
              </button>
              <button
                onClick={() => adjustTimer('reset', 60)}
                className="flex-1 px-2 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1 bg-white/5 text-white/70 border border-white/10"
              >
                60m
              </button>
              <button
                onClick={() => adjustTimer('reset', 120)}
                className="flex-1 px-2 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1 bg-white/5 text-white/70 border border-white/10"
              >
                120m
              </button>
            </div>

            {/* Custom time row */}
            <div className="flex gap-2">
              <input
                type="number"
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                placeholder="Custom minutes..."
                className="flex-1 min-w-0 bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-xs outline-none focus:border-amber-500/50 placeholder:text-gray-600"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && customMinutes) {
                    adjustTimer('reset', parseInt(customMinutes, 10));
                    setCustomMinutes('');
                  }
                }}
              />
              <button
                onClick={() => {
                  if (customMinutes) {
                    adjustTimer('reset', parseInt(customMinutes, 10));
                    setCustomMinutes('');
                  }
                }}
                disabled={!customMinutes}
                className="px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 disabled:opacity-40"
                style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.25)' }}
              >
                <RotateCcw size={12} /> Set
              </button>
            </div>
          </div>
        </div>

        {/* Phase & Quick Actions - Stack on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
          {/* Phase Controls */}
          <div className="p-3 sm:p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <AlertCircle size={12} /> Event Phase
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => updatePhase('active')}
                disabled={actionLoading || globalPhase === 'active'}
                className="p-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-center gap-1.5 disabled:opacity-40"
                style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.2)' }}
              >
                <Play size={14} /> Start
              </button>
              <button
                onClick={togglePause}
                disabled={actionLoading || globalPhase === 'pre_launch' || globalPhase === 'completed'}
                className="p-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-center gap-1.5 disabled:opacity-40"
                style={{
                  background: isPaused ? 'rgba(74,222,128,0.1)' : 'rgba(251,191,36,0.1)',
                  color: isPaused ? '#4ade80' : '#fbbf24',
                  border: `1px solid ${isPaused ? 'rgba(74,222,128,0.2)' : 'rgba(251,191,36,0.2)'}`
                }}
              >
                {isPaused ? <><Play size={14} /> Resume</> : <><Pause size={14} /> Pause</>}
              </button>
              <button
                onClick={() => updatePhase('completed')}
                disabled={actionLoading || globalPhase === 'completed'}
                className="p-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-center gap-1.5 disabled:opacity-40"
                style={{ background: 'rgba(248,113,113,0.1)', color: '#f87171', border: '1px solid rgba(248,113,113,0.2)' }}
              >
                <StopCircle size={14} /> End
              </button>
              <button
                onClick={() => updatePhase('pre_launch')}
                disabled={actionLoading || globalPhase === 'pre_launch'}
                className="p-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-center gap-1.5 disabled:opacity-40"
                style={{ background: 'rgba(90,173,255,0.1)', color: '#5aadff', border: '1px solid rgba(90,173,255,0.2)' }}
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="p-3 sm:p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Zap size={12} /> Quick Actions
            </h3>
            <div className="space-y-2">
              <button
                onClick={() => navigate('/aezakmi/hints')}
                className="w-full p-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between"
                style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)' }}
              >
                <span className="flex items-center gap-2"><Radio size={14} /> Broadcast Hint</span>
                <ChevronRight size={14} className="opacity-50" />
              </button>
              <button
                onClick={resetProgress}
                disabled={actionLoading}
                className="w-full p-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between disabled:opacity-40"
                style={{ background: 'rgba(248,113,113,0.08)', color: '#f87171', border: '1px solid rgba(248,113,113,0.15)' }}
              >
                <span className="flex items-center gap-2"><RotateCcw size={14} /> Reset Progress</span>
                <ChevronRight size={14} className="opacity-50" />
              </button>
            </div>
          </div>
        </div>

        {/* Score & Leaderboard Controls */}
        <div className="mb-4 sm:mb-6 p-3 sm:p-4 rounded-xl bg-gradient-to-br from-yellow-500/[0.08] to-amber-500/[0.04] border border-yellow-500/20">
          <h3 className="text-[10px] font-bold text-yellow-400/80 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Trophy size={12} /> Scores & Leaderboard
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={tabulateScores}
              disabled={actionLoading || globalPhase !== 'completed'}
              className="p-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-40"
              style={{ background: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.25)' }}
            >
              <Calculator size={14} />
              Tabulate
              {scoresTabulated && <CheckCircle2 size={12} className="text-green-400" />}
            </button>

            {!leaderboardRevealed ? (
              <button
                onClick={revealLeaderboard}
                disabled={actionLoading || globalPhase !== 'completed'}
                className="p-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-40"
                style={{ background: 'rgba(139,92,246,0.1)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.25)' }}
              >
                <Eye size={14} />
                Reveal
              </button>
            ) : (
              <button
                onClick={hideLeaderboard}
                disabled={actionLoading}
                className="p-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-40"
                style={{ background: 'rgba(248,113,113,0.1)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)' }}
              >
                <EyeOff size={14} />
                Hide
              </button>
            )}
          </div>
          {globalPhase !== 'completed' && (
            <p className="text-[10px] text-gray-500 mt-2 text-center">End contest first to enable these</p>
          )}
          {leaderboardRevealed && (
            <div className="mt-2 p-2 rounded-lg flex items-center justify-center gap-2" style={{ background: 'rgba(139,92,246,0.1)' }}>
              <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#a78bfa' }} />
              <span className="text-[10px] font-medium" style={{ color: '#a78bfa' }}>Leaderboard LIVE</span>
            </div>
          )}
        </div>

        {/* Announcement Section */}
        <div className="mb-4 sm:mb-6 p-3 sm:p-4 rounded-xl bg-gradient-to-br from-purple-500/[0.08] to-pink-500/[0.04] border border-purple-500/20">
          <h3 className="text-[10px] font-bold text-purple-400/80 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Megaphone size={12} /> Announcement
          </h3>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendAnnouncement()}
              placeholder="Message to broadcast..."
              className="flex-1 min-w-0 bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-purple-500/50 placeholder:text-gray-600"
              disabled={announcementSending}
            />
            <button
              onClick={sendAnnouncement}
              disabled={announcementSending || !announcementText.trim()}
              className="px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all disabled:opacity-30 cursor-pointer active:scale-95"
              style={{ background: 'rgba(168,85,247,0.2)', color: '#c084fc', border: '1px solid rgba(168,85,247,0.3)' }}
            >
              <Send size={12} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[9px] text-gray-500 uppercase">Duration:</span>
            {[10, 15, 30, 60].map(d => (
              <button
                key={d}
                onClick={() => setAnnouncementDuration(d)}
                className="px-2 py-1 rounded text-[10px] font-bold transition-all cursor-pointer active:scale-95"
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

        {/* Leaderboard Table */}
        <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
          <div className="p-3 sm:p-4 border-b border-white/[0.06] flex items-center justify-between">
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Trophy size={12} className="text-yellow-400" /> Teams
            </h3>
            <span className="text-[10px] text-gray-500">{teams.length} total</span>
          </div>

          {teams.length === 0 ? (
            <div className="p-8 text-center">
              <Users size={32} className="mx-auto mb-3 text-gray-700" />
              <p className="text-xs text-gray-500">No teams registered</p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {sortedTeams.map((team, idx) => {
                const solvedCount = teamSolvedCounts[team.id] || 0;
                return (
                  <div
                    key={team.id}
                    onClick={() => navigate(`/aezakmi/team/${team.id}`)}
                    className="p-3 flex items-center gap-3 cursor-pointer transition-colors hover:bg-white/[0.03] active:bg-white/5"
                  >
                    <div
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-[10px] sm:text-xs font-bold shrink-0"
                      style={{
                        background: idx === 0 ? 'rgba(251,191,36,0.15)' : idx === 1 ? 'rgba(156,163,175,0.15)' : idx === 2 ? 'rgba(217,119,6,0.15)' : 'rgba(255,255,255,0.05)',
                        color: idx === 0 ? '#fbbf24' : idx === 1 ? '#9ca3af' : idx === 2 ? '#d97706' : '#6b7280'
                      }}
                    >
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{team.name}</p>
                      <div className="flex items-center gap-2 sm:gap-3 mt-0.5">
                        <span className="text-[10px] sm:text-xs text-green-400 font-semibold">{solvedCount}/9</span>
                        <span className="text-[10px] sm:text-xs text-yellow-400 font-semibold">{team.score}pts</span>
                        <span className="text-[10px] sm:text-xs text-gray-500">{team.hints_available}h</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {team.is_disqualified && (
                        <span className="text-[8px] uppercase font-bold px-1.5 py-0.5 rounded bg-red-500/15 text-red-400">DQ</span>
                      )}
                      <ChevronRight size={14} className="text-gray-600" />
                    </div>
                  </div>
                );
              })}
            </div>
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
