import { useState, useEffect } from 'react';
import { Trophy, Crown, Zap, Clock, Medal } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import SpaceBackground from '../components/SpaceBackground';

const LeaderboardPage = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data } = await supabase
          .from('global_settings')
          .select('current_phase, global_message')
          .eq('id', 1)
          .single();

        if (data?.current_phase === 'leaderboard' && data?.global_message) {
          const msg = JSON.parse(data.global_message);
          if (msg.leaderboard) {
            setLeaderboard(msg.leaderboard);
          }
        }
      } catch (err) {
        console.error('Failed to fetch leaderboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 10000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  const getRankStyle = (rank) => {
    if (rank === 1) return { bg: 'rgba(251,191,36,0.15)', border: 'rgba(251,191,36,0.3)', color: '#fbbf24', icon: Crown };
    if (rank === 2) return { bg: 'rgba(156,163,175,0.15)', border: 'rgba(156,163,175,0.3)', color: '#9ca3af', icon: Medal };
    if (rank === 3) return { bg: 'rgba(217,119,6,0.15)', border: 'rgba(217,119,6,0.3)', color: '#d97706', icon: Medal };
    return { bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.1)', color: '#6b7280', icon: null };
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center" style={{ background: '#050810' }}>
        <SpaceBackground />
        <div className="relative z-10 text-center">
          <Trophy size={48} className="mx-auto mb-4 animate-pulse" style={{ color: '#fbbf24' }} />
          <p className="text-lg" style={{ color: '#8a94a8' }}>Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  if (leaderboard.length === 0) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center" style={{ background: '#050810' }}>
        <SpaceBackground />
        <div className="relative z-10 text-center">
          <Trophy size={48} className="mx-auto mb-4" style={{ color: '#6a7488' }} />
          <p className="text-xl font-bold mb-2" style={{ color: '#eef0f4' }}>Leaderboard Not Available</p>
          <p className="text-sm" style={{ color: '#8a94a8' }}>Results will be revealed when the contest ends.</p>
        </div>
      </div>
    );
  }

  const topThree = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <div className="min-h-screen w-full relative overflow-hidden" style={{ background: '#050810' }}>
      <SpaceBackground />

      <div className="relative z-10 min-h-screen flex flex-col p-4 sm:p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-4"
            style={{ background: 'rgba(251,191,36,0.15)', border: '1px solid rgba(251,191,36,0.3)', color: '#fbbf24' }}>
            <Trophy size={16} />
            Final Results
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-2" style={{ color: '#eef0f4' }}>
            Leaderboard
          </h1>
          <p className="text-sm" style={{ color: '#6a7488' }}>
            Contest Complete
          </p>
        </div>

        {/* Podium - Top 3 */}
        <div className="flex flex-col sm:flex-row items-end justify-center gap-4 mb-8 max-w-4xl mx-auto w-full">
          {/* 2nd Place */}
          {topThree[1] && (
            <div className="order-1 sm:order-1 w-full sm:w-1/3">
              <div className="p-6 rounded-2xl text-center"
                style={{ background: 'rgba(156,163,175,0.1)', border: '1px solid rgba(156,163,175,0.2)' }}>
                <Medal size={32} className="mx-auto mb-3" style={{ color: '#9ca3af' }} />
                <div className="text-3xl font-bold mb-1" style={{ color: '#9ca3af' }}>2</div>
                <p className="text-lg font-bold truncate mb-2" style={{ color: '#eef0f4' }}>{topThree[1].team_name}</p>
                <p className="text-2xl font-bold" style={{ color: '#9ca3af' }}>{topThree[1].score} pts</p>
                <p className="text-xs mt-1" style={{ color: '#6a7488' }}>{topThree[1].solved_count} solved</p>
                {topThree[1].is_all_kill && (
                  <div className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold"
                    style={{ background: 'rgba(139,92,246,0.2)', color: '#a78bfa' }}>
                    <Zap size={12} /> ALL KILL
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 1st Place */}
          {topThree[0] && (
            <div className="order-0 sm:order-2 w-full sm:w-1/3">
              <div className="p-8 rounded-2xl text-center transform sm:scale-110"
                style={{ background: 'rgba(251,191,36,0.1)', border: '2px solid rgba(251,191,36,0.3)' }}>
                <Crown size={40} className="mx-auto mb-3" style={{ color: '#fbbf24' }} />
                <div className="text-4xl font-bold mb-1" style={{ color: '#fbbf24' }}>1</div>
                <p className="text-xl font-bold truncate mb-2" style={{ color: '#eef0f4' }}>{topThree[0].team_name}</p>
                <p className="text-3xl font-bold" style={{ color: '#fbbf24' }}>{topThree[0].score} pts</p>
                <p className="text-sm mt-1" style={{ color: '#6a7488' }}>{topThree[0].solved_count} solved</p>
                {topThree[0].is_all_kill && (
                  <div className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-bold"
                    style={{ background: 'rgba(139,92,246,0.2)', color: '#a78bfa' }}>
                    <Zap size={14} /> ALL KILL
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3rd Place */}
          {topThree[2] && (
            <div className="order-2 sm:order-3 w-full sm:w-1/3">
              <div className="p-6 rounded-2xl text-center"
                style={{ background: 'rgba(217,119,6,0.1)', border: '1px solid rgba(217,119,6,0.2)' }}>
                <Medal size={32} className="mx-auto mb-3" style={{ color: '#d97706' }} />
                <div className="text-3xl font-bold mb-1" style={{ color: '#d97706' }}>3</div>
                <p className="text-lg font-bold truncate mb-2" style={{ color: '#eef0f4' }}>{topThree[2].team_name}</p>
                <p className="text-2xl font-bold" style={{ color: '#d97706' }}>{topThree[2].score} pts</p>
                <p className="text-xs mt-1" style={{ color: '#6a7488' }}>{topThree[2].solved_count} solved</p>
                {topThree[2].is_all_kill && (
                  <div className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold"
                    style={{ background: 'rgba(139,92,246,0.2)', color: '#a78bfa' }}>
                    <Zap size={12} /> ALL KILL
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Rest of leaderboard */}
        {rest.length > 0 && (
          <div className="max-w-3xl mx-auto w-full rounded-2xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: '#6a7488' }}>
                Rankings
              </h3>
            </div>
            <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
              {rest.map((team, idx) => {
                const rankStyle = getRankStyle(team.rank);
                return (
                  <div key={team.team_id} className="flex items-center gap-4 p-4 hover:bg-white/[0.02] transition-colors">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0"
                      style={{ background: rankStyle.bg, border: `1px solid ${rankStyle.border}`, color: rankStyle.color }}>
                      {team.rank}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-base font-medium truncate" style={{ color: '#eef0f4' }}>{team.team_name}</p>
                        {team.is_all_kill && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0"
                            style={{ background: 'rgba(139,92,246,0.2)', color: '#a78bfa' }}>
                            <Zap size={10} /> ALL KILL
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs" style={{ color: '#6a7488' }}>{team.solved_count} solved</span>
                        <span className="text-xs flex items-center gap-1" style={{ color: '#4a5468' }}>
                          <Clock size={10} /> {formatTime(team.total_solve_time)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold" style={{ color: '#fbbf24' }}>{team.score}</p>
                      <p className="text-xs" style={{ color: '#6a7488' }}>points</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs" style={{ color: '#4a5468' }}>
            {leaderboard.length} teams competed
          </p>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardPage;
