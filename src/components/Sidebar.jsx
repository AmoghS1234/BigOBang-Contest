import { useGame } from '../contexts/GameContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { STAGES } from '../data/problems';
import { Home, ChevronRight, Check, Lightbulb, PanelLeftClose, PanelLeft, Rocket, LogOut, Radio } from 'lucide-react';
import { useState, useEffect } from 'react';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { levelProgress, hintsRemaining, globalMessage } = useGame();
  const { logout } = useAuth();
  const isHome = location.pathname === '/';
  
  const [collapsed, setCollapsed] = useState(false);
  const [time, setTime] = useState(Date.now());

  useEffect(() => {
     if (globalMessage?.expiresAt) {
        const inv = setInterval(() => setTime(Date.now()), 1000);
        return () => clearInterval(inv);
     }
  }, [globalMessage]);

  const activeBroadcast = globalMessage?.type === 'HINT' && globalMessage.expiresAt > time;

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
              Odyssey<span style={{ color: '#5aadff' }}>.</span>
            </span>
          )}
        </button>
        <button onClick={() => setCollapsed(!collapsed)} className="text-[#6a7488] hover:text-[#eef0f4] transition-colors" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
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

        {!collapsed && activeBroadcast && (
            <div className="mt-4 mb-2">
               <button 
                 onClick={() => navigate(`/stage/1/problem/${globalMessage.id}`)}
                 className="w-full relative overflow-hidden p-3 rounded-xl border flex flex-col items-start text-left cursor-pointer transition-all hover:scale-[1.02]"
                 style={{ background: 'rgba(74,222,128,0.05)', borderColor: 'rgba(74,222,128,0.2)' }}
               >
                  <div className="flex items-center gap-2 mb-1 w-full text-xs font-bold uppercase tracking-wider" style={{ color: '#4ade80' }}>
                     <Radio size={14} className="animate-pulse" /> Comm Intercepted
                  </div>
                  <p className="text-xs mb-1" style={{ color: '#eef0f4' }}>Hint Signal: {globalMessage.id}</p>
                  <div className="w-full bg-black/50 h-1 mt-1 rounded-full overflow-hidden">
                     <div className="h-full rounded-full" style={{ background: '#4ade80', width: `${Math.max(0, (globalMessage.expiresAt - time) / (5 * 60 * 1000)) * 100}%` }} />
                  </div>
               </button>
            </div>
        )}

        {!collapsed && (
          <div className="mt-5 mb-2 px-1 transition-opacity duration-200 whitespace-nowrap">
            <span className="text-[10px] font-medium uppercase tracking-[0.15em]" style={{ color: '#5a6478' }}>Stages</span>
          </div>
        )}

        <nav className={`flex flex-col gap-0.5 ${collapsed ? 'mt-4' : ''}`}>
          {STAGES.map(stage => {
            const prog = levelProgress[stage.id];
            const active = location.pathname.startsWith(`/stage/${stage.id}`);
            const done = prog.solved.length >= prog.total;

            return (
              <button key={stage.id} onClick={() => navigate(`/stage/${stage.id}`)} title={stage.name}
                className={`w-full text-left rounded-lg py-2.5 transition-colors group relative ${collapsed ? 'px-0 flex justify-center items-center' : 'px-3'}`}
                style={{
                  background: active ? 'rgba(90,173,255,0.1)' : 'transparent',
                  border: 'none', cursor: 'pointer',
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
                          style={{ background: i < prog.solved.length ? '#4ade80' : 'rgba(255,255,255,0.08)' }} />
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
            <span className="text-[10px] font-medium uppercase tracking-[0.15em]" style={{ color: '#5a6478' }}>Hints</span>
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

        {!collapsed && (
          <button onClick={logout} className="mt-8 w-full rounded-lg px-3 py-2 text-[11px] font-semibold transition-colors flex items-center justify-center gap-2"
            style={{ background: 'rgba(248,113,113,0.05)', border: '1px solid rgba(248,113,113,0.1)', color: '#f87171', cursor: 'pointer' }}>
            <LogOut size={12} /> Sever Connection
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;