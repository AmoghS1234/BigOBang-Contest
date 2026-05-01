import { useState, useEffect, useRef } from 'react';
import { supabase } from '../services/supabaseClient';
import { Users, Clock, Globe, Megaphone, Trophy, Activity, Zap } from 'lucide-react';
import SpaceBackground from './SpaceBackground';

const ProjectorPage = () => {
  const [stats, setStats] = useState({
    activeTeams: 0,
    totalTeams: 0,
    totalSolved: 0,
    totalSubmissions: 0,
  });
  const [globalMessage, setGlobalMessage] = useState(null);
  const [globalPhase, setGlobalPhase] = useState('pre_launch');
  const [timer, setTimer] = useState(null);
  const [displayTime, setDisplayTime] = useState('--:--:--');
  const [announcement, setAnnouncement] = useState(null);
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

        const { data: progress } = await supabase
          .from('problem_progress')
          .select('status, attempts');

        const totalSolved = progress?.filter(p => p.status === 'solved').length || 0;
        const totalSubmissions = progress?.reduce((sum, p) => sum + (p.attempts || 0), 0) || 0;

        setStats({ activeTeams, totalTeams, totalSolved, totalSubmissions });

        const { data: globalData } = await supabase
          .from('global_settings')
          .select('current_phase, global_message')
          .eq('id', 1)
          .single();

        if (globalData) {
          setGlobalPhase(globalData.current_phase);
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
        setDisplayTime('--:--:--');
        return;
      }

      let rem;
      if (timer.endTime) {
        rem = Math.floor((timer.endTime - Date.now()) / 1000);
      } else {
        rem = timer.frozenRemaining ?? 0;
      }

      const isPaused = timer && !timer.endTime && timer.frozenRemaining > 0;
      const neg = rem < 0;
      const abs = Math.abs(rem);
      const h = String(Math.floor(abs / 3600)).padStart(2, '0');
      const m = String(Math.floor((abs % 3600) / 60)).padStart(2, '0');
      const s = String(abs % 60).padStart(2, '0');
      setDisplayTime(`${neg ? '-' : ''}${h}:${m}:${s}${isPaused ? ' PAUSED' : ''}`);
    };

    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => clearInterval(timerRef.current);
  }, [timer]);

  const phaseLabel = {
    pre_launch: 'Waiting to Start',
    active: 'Contest Active',
    paused: 'Contest Paused',
    lockdown: 'Lockdown Mode',
    completed: 'Contest Ended',
  }[globalPhase] || globalPhase;

  const phaseColor = {
    pre_launch: '#fbbf24',
    active: '#4ade80',
    paused: '#f87171',
    lockdown: '#f87171',
    completed: '#8b5cf6',
  }[globalPhase] || '#5aadff';

  return (
    <div className="min-h-screen w-full relative overflow-hidden" style={{ background: '#050810' }}>
      <SpaceBackground />

      <div className="relative z-10 min-h-screen flex flex-col p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2" style={{ color: '#eef0f4' }}>
            Algorithmic Mission Control
          </h1>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
            style={{ background: `${phaseColor}15`, border: `1px solid ${phaseColor}30`, color: phaseColor }}>
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: phaseColor }} />
            {phaseLabel}
          </div>
        </div>

        {/* Announcement Banner */}
        {announcement && (
          <div className="mb-8 mx-auto max-w-4xl w-full">
            <div className="p-6 rounded-2xl flex items-center gap-4"
              style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)' }}>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: 'rgba(139,92,246,0.2)' }}>
                <Megaphone size={24} style={{ color: '#8b5cf6' }} />
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: '#8b5cf6' }}>
                  Announcement
                </p>
                <p className="text-lg font-medium" style={{ color: '#eef0f4' }}>
                  {announcement.text}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Stats Grid */}
        <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto w-full">
          {/* Timer */}
          <div className="col-span-2 p-8 rounded-3xl flex flex-col items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Clock size={32} className="mb-4" style={{ color: '#5aadff' }} />
            <div className="text-6xl font-mono font-bold tracking-wider mb-2" style={{ color: '#eef0f4' }}>
              {displayTime}
            </div>
            <p className="text-sm uppercase tracking-wider" style={{ color: '#6a7488' }}>
              Time Remaining
            </p>
          </div>

          {/* Active Teams */}
          <div className="p-6 rounded-3xl flex flex-col items-center justify-center"
            style={{ background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.15)' }}>
            <Users size={28} className="mb-3" style={{ color: '#4ade80' }} />
            <div className="text-5xl font-bold mb-1" style={{ color: '#eef0f4' }}>
              {stats.activeTeams}
            </div>
            <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>
              Active Teams
            </p>
          </div>

          {/* Total Solved */}
          <div className="p-6 rounded-3xl flex flex-col items-center justify-center"
            style={{ background: 'rgba(90,173,255,0.05)', border: '1px solid rgba(90,173,255,0.15)' }}>
            <Trophy size={28} className="mb-3" style={{ color: '#5aadff' }} />
            <div className="text-5xl font-bold mb-1" style={{ color: '#eef0f4' }}>
              {stats.totalSolved}
            </div>
            <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>
              Problems Solved
            </p>
          </div>

          {/* Total Submissions */}
          <div className="p-6 rounded-3xl flex flex-col items-center justify-center"
            style={{ background: 'rgba(251,191,36,0.05)', border: '1px solid rgba(251,191,36,0.15)' }}>
            <Activity size={28} className="mb-3" style={{ color: '#fbbf24' }} />
            <div className="text-5xl font-bold mb-1" style={{ color: '#eef0f4' }}>
              {stats.totalSubmissions}
            </div>
            <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>
              Submissions
            </p>
          </div>

          {/* Hint Broadcast Status */}
          {globalMessage?.type === 'HINT' && globalMessage.expiresAt > Date.now() && (
            <div className="p-6 rounded-3xl flex flex-col items-center justify-center"
              style={{ background: 'rgba(139,92,246,0.05)', border: '1px solid rgba(139,92,246,0.15)' }}>
              <Zap size={28} className="mb-3 animate-pulse" style={{ color: '#8b5cf6' }} />
              <div className="text-lg font-bold mb-1" style={{ color: '#8b5cf6' }}>
                HINT ACTIVE
              </div>
              <p className="text-xs uppercase tracking-wider text-center" style={{ color: '#6a7488' }}>
                Emergency Broadcast
              </p>
            </div>
          )}

          {/* Website URL */}
          <div className={`p-6 rounded-3xl flex flex-col items-center justify-center ${globalMessage?.type === 'HINT' && globalMessage.expiresAt > Date.now() ? '' : 'col-span-2'}`}
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Globe size={28} className="mb-3" style={{ color: '#8a94a8' }} />
            <div className="text-2xl font-mono font-medium mb-1" style={{ color: '#eef0f4' }}>
              {websiteUrl.replace('https://', '').replace('http://', '')}
            </div>
            <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>
              Contest URL
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs" style={{ color: '#4a5468' }}>
            {stats.totalTeams} registered teams
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProjectorPage;
