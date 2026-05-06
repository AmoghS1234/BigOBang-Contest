import { useGame } from '../contexts/GameContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { STAGES } from '../data/problems';
import { Home, ChevronRight, Check, Lightbulb, PanelLeftClose, PanelLeft, Rocket, LogOut, Radio } from 'lucide-react';
import { useState, useEffect } from 'react';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { levelProgress, hintsRemaining, globalMessage, globalPhase } = useGame();
  const { logout } = useAuth();
  const isHome = location.pathname === '/';

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('sidebar_collapsed') === 'true';
    } catch { return false; }
  });
  const [time, setTime] = useState(Date.now());

  const toggleCollapsed = () => {
    const newVal = !collapsed;
    setCollapsed(newVal);
    try { localStorage.setItem('sidebar_collapsed', String(newVal)); } catch {}
  };

  const totalTasksDone = STAGES.reduce((acc, stage) => {
    const solved = levelProgress[stage.id]?.solved || [];
    return acc + solved.filter(id => !id.startsWith('hint-')).length;
  }, 0);
  const totalTasks = STAGES.reduce((acc, stage) => {
    return acc + stage.problems.filter(p => !p.isHidden).length;
  }, 0);
  const MathPercentage = totalTasks === 0 ? 0 : Math.round((totalTasksDone / totalTasks) * 100);
  const percentage = Math.min(100, MathPercentage);

  useEffect(() => {
     if (globalMessage?.expiresAt) {
        const inv = setInterval(() => setTime(Date.now()), 1000);
        return () => clearInterval(inv);
     }
  }, [globalMessage]);

  const activeBroadcast = globalMessage?.type === 'HINT' && globalMessage.expiresAt > time;
  const isPreLaunch = globalPhase === 'pre_launch';

  return (
    <aside className={`h-full flex flex-col shrink-0 transition-all duration-300 ${collapsed ? 'w-[70px]' : 'w-[220px]'}`}
      style={{ zIndex: 2, background: 'rgba(10,12,20,0.92)', borderRight: '1px solid rgba(255,255,255,0.07)' }}>

      {/* Logo & Toggle */}
      <div className={`flex items-center pt-5 pb-4 ${collapsed ? 'flex-col justify-center gap-4 px-0' : 'justify-between px-4'}`}>
        <button onClick={() => navigate('/')} className="text-left" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          {collapsed ? (
            <span className="text-xl font-bold tracking-tighter block text-center" style={{ color: '#eef0f4' }}>O<span style={{ color: '#5aadff' }}>.</span></span>
          ) : (
            <span className="text-base font-semibold tracking-tight whitespace-nowrap" style={{ color: '#eef0f4' }}>
              Big-O Bang<span style={{ color: '#5aadff' }}>.</span>
            </span>
          )}
        </button>
        <button onClick={toggleCollapsed} className="text-[#6a7488] hover:text-[#eef0f4] transition-colors" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      <div className="px-4 flex-1 overflow-y-auto overflow-x-hidden">

        <button onClick={() => navigate('/')} title="Overview"
          className={`w-full flex items-center gap-2.5 rounded-lg py-2 mb-1 text-left text-sm transition-colors ${collapsed ? 'justify-center px-0' : 'px-3'}`}
          style={{
            background: isHome ? 'rgba(90,173,255,0.1)' : 'transparent',
            color: isHome ? '#eef0f4' : '#8a94a8',
            border: 'none', cursor: 'pointer',
          }}>
          <Home size={16} strokeWidth={1.5} className="shrink-0" />
          {!collapsed && <span>Overview</span>}
        </button>

        {!collapsed && !isPreLaunch && activeBroadcast && (() => {
            const timeLeft = Math.max(0, Math.floor((globalMessage.expiresAt - time) / 1000));
            const mins = Math.floor(timeLeft / 60);
            const secs = timeLeft % 60;
            const totalDuration = globalMessage.totalDuration || (5 * 60 * 1000);
            const progressPct = Math.max(0, (globalMessage.expiresAt - time) / totalDuration) * 100;

            return (
              <div className="mt-4 mb-2">
                 <button
                   onClick={() => navigate(`/stage/${globalMessage.stage || 1}/problem/${globalMessage.id}`)}
                   className="w-full relative overflow-hidden p-3 rounded-xl border flex flex-col items-start text-left cursor-pointer transition-all hover:scale-[1.02]"
                   style={{ background: 'rgba(74,222,128,0.05)', borderColor: 'rgba(74,222,128,0.2)' }}
                 >
                    <div className="flex items-center justify-between w-full mb-1">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: '#4ade80' }}>
                         <Radio size={14} className="animate-pulse" /> Emergency
                      </div>
                      <span className="text-xs font-mono font-bold tabular-nums" style={{ color: timeLeft < 60 ? '#f87171' : '#4ade80' }}>
                        {mins}:{secs.toString().padStart(2, '0')}
                      </span>
                    </div>
                    <p className="text-xs mb-2" style={{ color: '#a0a8b8' }}>Solve to earn a hint!</p>
                    <div className="w-full bg-black/50 h-1.5 rounded-full overflow-hidden">
                       <div className="h-full rounded-full transition-all duration-1000" style={{ background: timeLeft < 60 ? '#f87171' : '#4ade80', width: `${progressPct}%` }} />
                    </div>
                 </button>
              </div>
            );
        })()}

        {!collapsed && (
          <div className="mt-5 mb-2 px-1 transition-opacity duration-200 whitespace-nowrap">
            <span className="text-[10px] font-medium uppercase tracking-[0.15em]" style={{ color: '#6a7488' }}>Stages</span>
          </div>
        )}

        <nav className={`flex flex-col gap-0.5 ${collapsed ? 'mt-4' : ''}`}>
          {STAGES.map(stage => {
            const prog = levelProgress[stage.id];
            // Don't highlight any stage when viewing a hint problem
            const isViewingHint = location.pathname.includes('/problem/hint-');
            const active = !isViewingHint && location.pathname.startsWith(`/stage/${stage.id}`);
            const visibleSolved = prog.solved.filter(id => !id.startsWith('hint-')).length;
            const done = visibleSolved >= prog.total;

            return (
              <button key={stage.id} onClick={() => !isPreLaunch && navigate(`/stage/${stage.id}`)} title={isPreLaunch ? 'Available when contest starts' : stage.name}
                disabled={isPreLaunch}
                className={`w-full text-left rounded-lg py-2.5 transition-colors group relative ${collapsed ? 'px-0 flex justify-center items-center' : 'px-3'} ${isPreLaunch ? 'opacity-40 cursor-not-allowed' : ''}`}
                style={{
                  background: active ? 'rgba(90,173,255,0.1)' : 'transparent',
                  border: 'none', cursor: isPreLaunch ? 'not-allowed' : 'pointer',
                }}>
                {collapsed ? (
                  <div className="w-8 h-8 rounded-md flex items-center justify-center font-bold text-xs" 
                    style={{ background: done ? 'rgba(74,222,128,0.1)' : 'rgba(255,255,255,0.05)', color: done ? '#4ade80' : '#8a94a8' }}>
                    {done ? <Check size={14} /> : stage.id}
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-1 whitespace-nowrap">
                      <span className="text-[13px] font-medium" style={{ color: active ? '#eef0f4' : '#a0a8b8' }}>
                        {done && <Check size={12} className="inline mr-1.5" style={{ color: '#4ade80' }} />}
                        {stage.name}
                      </span>
                      <ChevronRight size={14} style={{ color: '#4a5468' }} className="shrink-0" />
                    </div>
                    <div className="flex gap-[3px]">
                      {Array.from({ length: prog.total }).map((_, i) => (
                        <div key={i} className="h-[2px] rounded-full flex-1 transition-all duration-500"
                          style={{ background: i < visibleSolved ? '#4ade80' : 'rgba(255,255,255,0.08)' }} />
                      ))}
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* Hints */}
        {!collapsed && (
          <div className="mt-6 mb-2 px-1 whitespace-nowrap transition-opacity">
            <span className="text-[10px] font-medium uppercase tracking-[0.15em]" style={{ color: '#6a7488' }}>Hints</span>
          </div>
        )}
        <div className={`flex items-center gap-2 ${collapsed ? 'mt-6 flex-col px-0' : 'px-2'}`}>
          {[0, 1].map(i => (
            <div key={i} className="transition-all duration-500" style={{ lineHeight: 0 }}>
              <Lightbulb size={20} strokeWidth={1.5}
                style={{
                  color: i < hintsRemaining ? '#fbbf24' : '#252a38',
                  filter: i < hintsRemaining ? 'drop-shadow(0 0 6px rgba(251,191,36,0.4))' : 'none',
                }} />
            </div>
          ))}
        </div>
        </div>

      {/* Bottom Footer Section (Pinned to absolute bottom) */}
      <div className="px-4 pb-6 mt-auto">
        {/* Coding Club Logo */}
        <div className={`flex justify-center ${collapsed ? 'mb-4' : 'mb-2'}`}>
          <img
            src="/coding_club.png"
            alt="Coding Club"
            className={`object-contain opacity-70 hover:opacity-100 transition-opacity ${collapsed ? 'w-10 h-10 rounded' : 'w-24 h-auto'}`}
          />
        </div>

        {/* Circular Progress Bar */}
        {!collapsed && totalTasks > 0 && (
          <div className="mt-4 pt-6 border-t flex flex-col items-center" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            <div className="relative w-24 h-24 flex items-center justify-center mb-3">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="none" />
                <circle cx="50" cy="50" r="42" stroke="#5aadff" strokeWidth="6" fill="none"
                  strokeDasharray={`${2 * Math.PI * 42} ${2 * Math.PI * 42}`}
                  strokeDashoffset={(2 * Math.PI * 42) - (percentage / 100) * (2 * Math.PI * 42)}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold tracking-tight" style={{ color: '#eef0f4' }}>{percentage}%</span>
              </div>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.1em]" style={{ color: '#8a94a8' }}>
              {totalTasksDone} / {totalTasks} Tasks
            </span>
          </div>
        )}

        {!collapsed && (
          <button onClick={logout} className="mt-6 w-full rounded-lg px-3 py-2 text-[11px] font-semibold transition-colors flex items-center justify-center gap-2"
            style={{ background: 'rgba(248,113,113,0.05)', border: '1px solid rgba(248,113,113,0.1)', color: '#f87171', cursor: 'pointer' }}>
            <LogOut size={12} /> Logout
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;