import { useState, useEffect, useRef } from 'react';
import { supabase } from '../services/supabaseClient';
import { Users, Clock, Globe, Megaphone, Trophy, Activity, Zap, Rocket, Pause, Lock, Flag } from 'lucide-react';
import SpaceBackground from './SpaceBackground';
import LeaderboardPage from './LeaderboardPage';

const ProjectorPage = () => {
  const [stats, setStats] = useState({
    activeTeams: 0,
    totalTeams: 0,
    totalSolved: 0,
    totalSubmissions: 0,
    teamsLoggedIn: 0,
  });
  const [globalMessage, setGlobalMessage] = useState(null);
  const [globalPhase, setGlobalPhase] = useState('pre_launch');
  const [isPaused, setIsPaused] = useState(false);
  const [timer, setTimer] = useState(null);
  const [displayTime, setDisplayTime] = useState('T-00:00:00');
  const [timerProgress, setTimerProgress] = useState(0);
  const [isOvertime, setIsOvertime] = useState(false);
  const [announcement, setAnnouncement] = useState(null);
  const [leaderboardRevealed, setLeaderboardRevealed] = useState(false);
  const timerRef = useRef(null);
  const websiteUrl = window.location.origin;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: teams } = await supabase
          .from('teams')
          .select('id, is_disqualified');

        const activeTeams = teams?.filter(t => !t.is_disqualified).length || 0;
        const totalTeams = teams?.length || 0;

        const { count: loggedInCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .not('team_id', 'is', null);

        const { data: progress } = await supabase
          .from('problem_progress')
          .select('status, attempts');

        const totalSolved = progress?.filter(p => p.status === 'solved').length || 0;
        const totalSubmissions = progress?.reduce((sum, p) => sum + (p.attempts || 0), 0) || 0;

        setStats({
          activeTeams,
          totalTeams,
          totalSolved,
          totalSubmissions,
          teamsLoggedIn: loggedInCount || 0,
        });

        const { data: globalData } = await supabase
          .from('global_settings')
          .select('current_phase, global_message, is_paused')
          .eq('id', 1)
          .single();

        if (globalData) {
          setGlobalPhase(globalData.current_phase);
          setIsPaused(globalData.is_paused || false);
          setLeaderboardRevealed(globalData.current_phase === 'leaderboard');
          if (globalData.global_message) {
            try {
              const msg = JSON.parse(globalData.global_message);
              setGlobalMessage(msg);
              setTimer(msg.timer || null);
              if (msg.announcement?.text && msg.announcement?.expiresAt > Date.now()) {
                setAnnouncement(msg.announcement);
              } else {
                setAnnouncement(null);
              }
            } catch (e) {
              setGlobalMessage(null);
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch projector data:', err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const tick = () => {
      if (!timer) {
        setDisplayTime('T-00:00:00');
        setTimerProgress(0);
        setIsOvertime(false);
        return;
      }

      let remaining;
      if (timer.endTime) {
        remaining = Math.floor((timer.endTime - Date.now()) / 1000);
      } else {
        remaining = timer.frozenRemaining ?? 0;
      }

      // Calculate progress
      if (timer.totalDuration && timer.totalDuration > 0) {
        const totalSec = timer.totalDuration / 1000;
        if (remaining > 0) {
          setTimerProgress(Math.min(100, Math.max(0, ((totalSec - remaining) / totalSec) * 100)));
        } else {
          setTimerProgress(100);
        }
      } else {
        setTimerProgress(0);
      }

      // Space mission format
      const overtime = remaining <= 0;
      setIsOvertime(overtime);
      const abs = Math.abs(remaining);
      const h = String(Math.floor(abs / 3600)).padStart(2, '0');
      const m = String(Math.floor((abs % 3600) / 60)).padStart(2, '0');
      const s = String(abs % 60).padStart(2, '0');

      const isPausedTimer = timer && !timer.endTime && timer.frozenRemaining > 0;
      setDisplayTime(`T${overtime ? '+' : '-'}${h}:${m}:${s}${isPausedTimer ? ' ⏸' : ''}`);
    };

    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => clearInterval(timerRef.current);
  }, [timer]);

  // If leaderboard is revealed, show LeaderboardPage instead
  if (leaderboardRevealed) {
    return <LeaderboardPage />;
  }

  const effectivePhase = isPaused && globalPhase === 'active' ? 'paused' : globalPhase;

  const phaseConfig = {
    pre_launch: { label: 'Waiting to Start', color: '#fbbf24', icon: Rocket },
    active: { label: 'Contest Active', color: '#4ade80', icon: Zap },
    paused: { label: 'Contest Paused', color: '#f87171', icon: Pause },
    lockdown: { label: 'Lockdown Mode', color: '#f87171', icon: Lock },
    completed: { label: 'Contest Ended', color: '#8b5cf6', icon: Flag },
  };

  const { label: phaseLabel, color: phaseColor, icon: PhaseIcon } = phaseConfig[effectivePhase] || phaseConfig.pre_launch;

  // Progress bar component
  const TimerProgressBar = ({ large = false }) => (
    <div className={`w-full ${large ? 'h-3' : 'h-2'} rounded-full overflow-hidden`} style={{ background: 'rgba(255,255,255,0.1)' }}>
      <div
        className="h-full rounded-full transition-all duration-1000 ease-linear"
        style={{
          width: `${timerProgress}%`,
          background: isOvertime
            ? 'linear-gradient(90deg, #f87171, #ef4444)'
            : timerProgress > 80
              ? 'linear-gradient(90deg, #fbbf24, #f59e0b)'
              : 'linear-gradient(90deg, #4ade80, #22c55e)'
        }}
      />
    </div>
  );

  // Pre-launch screen
  if (effectivePhase === 'pre_launch') {
    return (
      <div className="min-h-screen w-full relative overflow-hidden" style={{ background: '#050810' }}>
        <SpaceBackground />
        <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-8">
          {/* Phase Badge */}
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium mb-8"
            style={{ background: `${phaseColor}15`, border: `1px solid ${phaseColor}30`, color: phaseColor }}>
            <PhaseIcon size={18} />
            {phaseLabel}
          </div>

          {/* Main Message */}
          <h1 className="text-5xl font-bold tracking-tight mb-4 text-center" style={{ color: '#eef0f4' }}>
            Contest Starting Soon
          </h1>
          <p className="text-xl mb-12 text-center max-w-2xl" style={{ color: '#8a94a8' }}>
            Get ready for the algorithmic challenge. Log in now to secure your spot.
          </p>

          {/* URL Display */}
          <div className="mb-12 p-8 rounded-3xl text-center"
            style={{ background: 'rgba(90,173,255,0.08)', border: '1px solid rgba(90,173,255,0.2)' }}>
            <Globe size={32} className="mx-auto mb-4" style={{ color: '#5aadff' }} />
            <p className="text-sm uppercase tracking-wider mb-2" style={{ color: '#6a7488' }}>
              Join at
            </p>
            <div className="text-4xl font-mono font-bold" style={{ color: '#5aadff' }}>
              {websiteUrl.replace('https://', '').replace('http://', '')}
            </div>
          </div>

          {/* Teams in Queue */}
          <div className="flex items-center gap-8">
            <div className="p-6 rounded-2xl text-center min-w-[180px]"
              style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)' }}>
              <Users size={24} className="mx-auto mb-2" style={{ color: '#4ade80' }} />
              <div className="text-4xl font-bold mb-1" style={{ color: '#eef0f4' }}>
                {stats.totalTeams}
              </div>
              <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>
                Teams Registered
              </p>
            </div>
            <div className="p-6 rounded-2xl text-center min-w-[180px]"
              style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)' }}>
              <Activity size={24} className="mx-auto mb-2" style={{ color: '#fbbf24' }} />
              <div className="text-4xl font-bold mb-1" style={{ color: '#eef0f4' }}>
                {stats.teamsLoggedIn}
              </div>
              <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>
                Teams Logged In
              </p>
            </div>
          </div>

          {/* Announcement */}
          {announcement && (
            <div className="mt-12 max-w-2xl w-full">
              <div className="p-5 rounded-2xl flex items-center gap-4"
                style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)' }}>
                <Megaphone size={20} style={{ color: '#8b5cf6' }} />
                <p className="text-base" style={{ color: '#eef0f4' }}>{announcement.text}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Paused screen
  if (effectivePhase === 'paused') {
    return (
      <div className="min-h-screen w-full relative overflow-hidden" style={{ background: '#050810' }}>
        <SpaceBackground />
        <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-8">
          {/* Phase Badge */}
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium mb-8"
            style={{ background: `${phaseColor}15`, border: `1px solid ${phaseColor}30`, color: phaseColor }}>
            <Pause size={18} className="animate-pulse" />
            {phaseLabel}
          </div>

          {/* Timer Frozen */}
          <div className="mb-8 p-8 rounded-3xl text-center max-w-lg w-full"
            style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
            <Clock size={40} className="mx-auto mb-4" style={{ color: '#f87171' }} />
            <div className="text-6xl font-mono font-bold mb-3" style={{ color: '#eef0f4' }}>
              {displayTime}
            </div>
            <TimerProgressBar large />
            <p className="text-sm uppercase tracking-wider mt-3" style={{ color: '#f87171' }}>
              Timer Paused
            </p>
          </div>

          <h1 className="text-3xl font-bold tracking-tight mb-4 text-center" style={{ color: '#eef0f4' }}>
            Contest Temporarily Paused
          </h1>
          <p className="text-lg mb-8 text-center max-w-xl" style={{ color: '#8a94a8' }}>
            Please wait while we resolve an issue. The timer has been frozen.
          </p>

          {/* Stats Row */}
          <div className="flex items-center gap-6">
            <div className="p-4 rounded-xl text-center min-w-[140px]"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="text-3xl font-bold" style={{ color: '#eef0f4' }}>{stats.activeTeams}</div>
              <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Teams</p>
            </div>
            <div className="p-4 rounded-xl text-center min-w-[140px]"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="text-3xl font-bold" style={{ color: '#eef0f4' }}>{stats.totalSolved}</div>
              <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Solved</p>
            </div>
          </div>

          {/* Announcement */}
          {announcement && (
            <div className="mt-10 max-w-2xl w-full">
              <div className="p-5 rounded-2xl flex items-center gap-4"
                style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)' }}>
                <Megaphone size={20} style={{ color: '#8b5cf6' }} />
                <p className="text-base" style={{ color: '#eef0f4' }}>{announcement.text}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Lockdown screen
  if (effectivePhase === 'lockdown') {
    return (
      <div className="min-h-screen w-full relative overflow-hidden" style={{ background: '#050810' }}>
        <SpaceBackground />
        <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-8">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-8"
            style={{ background: 'rgba(248,113,113,0.15)', border: '1px solid rgba(248,113,113,0.3)' }}>
            <Lock size={40} style={{ color: '#f87171' }} />
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-4 text-center" style={{ color: '#f87171' }}>
            Lockdown Mode
          </h1>
          <p className="text-lg mb-8 text-center max-w-xl" style={{ color: '#8a94a8' }}>
            All contest activities have been temporarily suspended.
          </p>

          {announcement && (
            <div className="max-w-2xl w-full">
              <div className="p-5 rounded-2xl flex items-center gap-4"
                style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)' }}>
                <Megaphone size={20} style={{ color: '#8b5cf6' }} />
                <p className="text-base" style={{ color: '#eef0f4' }}>{announcement.text}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Completed screen
  if (effectivePhase === 'completed') {
    return (
      <div className="min-h-screen w-full relative overflow-hidden" style={{ background: '#050810' }}>
        <SpaceBackground />
        <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-8">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-8"
            style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)' }}>
            <Flag size={40} style={{ color: '#8b5cf6' }} />
          </div>
          <h1 className="text-5xl font-bold tracking-tight mb-4 text-center" style={{ color: '#eef0f4' }}>
            Contest Complete
          </h1>
          <p className="text-xl mb-12 text-center max-w-xl" style={{ color: '#8a94a8' }}>
            Thank you for participating! Results are being calculated.
          </p>

          {/* Final Stats */}
          <div className="flex items-center gap-6 mb-8">
            <div className="p-6 rounded-2xl text-center min-w-[160px]"
              style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)' }}>
              <Users size={24} className="mx-auto mb-2" style={{ color: '#4ade80' }} />
              <div className="text-4xl font-bold mb-1" style={{ color: '#eef0f4' }}>{stats.activeTeams}</div>
              <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Teams Competed</p>
            </div>
            <div className="p-6 rounded-2xl text-center min-w-[160px]"
              style={{ background: 'rgba(90,173,255,0.08)', border: '1px solid rgba(90,173,255,0.2)' }}>
              <Trophy size={24} className="mx-auto mb-2" style={{ color: '#5aadff' }} />
              <div className="text-4xl font-bold mb-1" style={{ color: '#eef0f4' }}>{stats.totalSolved}</div>
              <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Problems Solved</p>
            </div>
            <div className="p-6 rounded-2xl text-center min-w-[160px]"
              style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)' }}>
              <Activity size={24} className="mx-auto mb-2" style={{ color: '#fbbf24' }} />
              <div className="text-4xl font-bold mb-1" style={{ color: '#eef0f4' }}>{stats.totalSubmissions}</div>
              <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Submissions</p>
            </div>
          </div>

          {announcement && (
            <div className="max-w-2xl w-full">
              <div className="p-5 rounded-2xl flex items-center gap-4"
                style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)' }}>
                <Megaphone size={20} style={{ color: '#8b5cf6' }} />
                <p className="text-base" style={{ color: '#eef0f4' }}>{announcement.text}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Active contest screen (default)
  return (
    <div className="min-h-screen w-full relative overflow-hidden" style={{ background: '#050810' }}>
      <SpaceBackground />

      <div className="relative z-10 min-h-screen flex flex-col p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold tracking-tight mb-2" style={{ color: '#eef0f4' }}>
            Mission Control
          </h1>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
            style={{ background: `${phaseColor}15`, border: `1px solid ${phaseColor}30`, color: phaseColor }}>
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: phaseColor }} />
            {phaseLabel}
          </div>
        </div>

        {/* Announcement Banner */}
        {announcement && (
          <div className="mb-6 mx-auto max-w-4xl w-full">
            <div className="p-5 rounded-2xl flex items-center gap-4"
              style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)' }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: 'rgba(139,92,246,0.2)' }}>
                <Megaphone size={20} style={{ color: '#8b5cf6' }} />
              </div>
              <p className="text-lg font-medium" style={{ color: '#eef0f4' }}>
                {announcement.text}
              </p>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto w-full">
          {/* Large Timer with Progress */}
          <div className="w-full max-w-2xl mb-8 p-8 rounded-3xl text-center"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="text-7xl sm:text-8xl font-mono font-bold tracking-wider mb-4"
              style={{ color: isOvertime ? '#f87171' : '#fbbf24' }}>
              {displayTime}
            </div>
            <TimerProgressBar large />
            {isOvertime && (
              <p className="text-sm uppercase tracking-wider mt-3 font-bold" style={{ color: '#f87171' }}>
                OVERTIME
              </p>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
            {/* Active Teams */}
            <div className="p-5 rounded-2xl flex flex-col items-center justify-center"
              style={{ background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.15)' }}>
              <Users size={24} className="mb-2" style={{ color: '#4ade80' }} />
              <div className="text-4xl font-bold mb-1" style={{ color: '#eef0f4' }}>
                {stats.activeTeams}
              </div>
              <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>
                Active Teams
              </p>
            </div>

            {/* Total Solved */}
            <div className="p-5 rounded-2xl flex flex-col items-center justify-center"
              style={{ background: 'rgba(90,173,255,0.05)', border: '1px solid rgba(90,173,255,0.15)' }}>
              <Trophy size={24} className="mb-2" style={{ color: '#5aadff' }} />
              <div className="text-4xl font-bold mb-1" style={{ color: '#eef0f4' }}>
                {stats.totalSolved}
              </div>
              <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>
                Problems Solved
              </p>
            </div>

            {/* Total Submissions */}
            <div className="p-5 rounded-2xl flex flex-col items-center justify-center"
              style={{ background: 'rgba(251,191,36,0.05)', border: '1px solid rgba(251,191,36,0.15)' }}>
              <Activity size={24} className="mb-2" style={{ color: '#fbbf24' }} />
              <div className="text-4xl font-bold mb-1" style={{ color: '#eef0f4' }}>
                {stats.totalSubmissions}
              </div>
              <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>
                Submissions
              </p>
            </div>

            {/* Hint Broadcast Status or URL */}
            {globalMessage?.type === 'HINT' && globalMessage.expiresAt > Date.now() ? (
              <div className="p-5 rounded-2xl flex flex-col items-center justify-center"
                style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)' }}>
                <Zap size={24} className="mb-2 animate-pulse" style={{ color: '#8b5cf6' }} />
                <div className="text-lg font-bold mb-1" style={{ color: '#8b5cf6' }}>
                  HINT ACTIVE
                </div>
                <p className="text-xs uppercase tracking-wider text-center" style={{ color: '#6a7488' }}>
                  Emergency Broadcast
                </p>
              </div>
            ) : (
              <div className="p-5 rounded-2xl flex flex-col items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <Globe size={24} className="mb-2" style={{ color: '#8a94a8' }} />
                <div className="text-sm font-mono font-medium mb-1 text-center" style={{ color: '#eef0f4' }}>
                  {websiteUrl.replace('https://', '').replace('http://', '')}
                </div>
                <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>
                  Contest URL
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs" style={{ color: '#4a5468' }}>
            {stats.totalTeams} registered teams
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProjectorPage;
