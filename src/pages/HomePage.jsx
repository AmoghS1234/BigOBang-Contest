import { Link } from 'react-router-dom';
import { useGame } from '../contexts/GameContext';
import { STAGES } from '../data/problems';
import { ArrowRight, Check, Activity, Shield, Cpu, Clock } from 'lucide-react';
import NetworkTimer from '../components/NetworkTimer';

const HomePage = () => {
  const { teamName, totalSolved, totalProblems, levelProgress, hints, globalPhase } = useGame();
  const isPreLaunch = globalPhase === 'pre_launch';
  const pct = totalProblems > 0 ? Math.round((totalSolved / totalProblems) * 100) : 0;

  return (
    <div className="flex-1 overflow-y-auto relative" style={{ background: 'rgba(0,0,0,0.3)' }}>
      {/* Coding Club Logo - absolute positioned */}
      <div className="absolute top-4 left-4 z-10">
        <img
          src="/coding_club.png"
          alt="Coding Club"
          className="w-24 h-auto object-contain opacity-70 hover:opacity-100 transition-opacity"
        />
      </div>

      <div className="w-[90%] max-w-[1500px] mx-auto pt-16 pb-16">

        {/* Pre-Launch Banner */}
        {isPreLaunch && (
          <div className="mb-8 p-4 rounded-xl flex items-center justify-center gap-3" style={{ background: 'rgba(90,173,255,0.08)', border: '1px solid rgba(90,173,255,0.2)' }}>
            <Clock size={18} className="animate-pulse" style={{ color: '#5aadff' }} />
            <p className="text-sm" style={{ color: '#a8b8d0' }}>
              <strong style={{ color: '#5aadff' }}>Contest not started yet.</strong> Read the operations manual while you wait. Stages will unlock when the admin starts the event.
            </p>
          </div>
        )}

        {/* Hero Section */}
        <div className="flex flex-col items-center justify-center text-center mb-20 mt-10">
          <div className="inline-block px-3 py-1 rounded-full mb-6 text-xs font-semibold tracking-widest uppercase" style={{ background: 'rgba(90,173,255,0.1)', color: '#5aadff', border: '1px solid rgba(90,173,255,0.2)' }}>
            Mission Briefing
          </div>
          <h1 className="text-5xl font-bold tracking-tight mb-6" style={{ color: '#eef0f4', lineHeight: 1.15 }}>
            Your ship needs repair.<br />
            <span style={{ color: '#5aadff' }}>Solve to survive.</span>
          </h1>
          <p className="text-lg leading-relaxed max-w-2xl mb-8" style={{ color: '#8a94a8' }}>
            Three stages of algorithmic challenges stand between you and a fully operational spacecraft.
            Each solved problem restores a critical system.
          </p>
          <div className="flex gap-4">
            <Link to="/manual" className="px-6 py-2.5 rounded-lg text-sm font-medium transition-colors" style={{ background: 'rgba(90,173,255,0.1)', color: '#5aadff', border: '1px solid rgba(90,173,255,0.2)' }}>
              Read Operations Manual
            </Link>
          </div>
        </div>

        {/* Status Dashboard */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-12 sm:mb-16">
          <div className="p-4 sm:p-6 rounded-2xl flex flex-col items-center justify-center text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Activity className="mb-2 sm:mb-3" style={{ color: '#4ade80' }} size={20} />
            <div className="text-2xl sm:text-3xl font-bold mb-1" style={{ color: '#eef0f4' }}>{pct}%</div>
            <div className="text-[10px] sm:text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Hull Integrity</div>
          </div>
          <div className="p-4 sm:p-6 rounded-2xl flex flex-col items-center justify-center text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Cpu className="mb-2 sm:mb-3" style={{ color: '#5aadff' }} size={20} />
            <div className="text-2xl sm:text-3xl font-bold mb-1" style={{ color: '#eef0f4' }}>{totalSolved}/{totalProblems}</div>
            <div className="text-[10px] sm:text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Systems Online</div>
          </div>
          <div className="p-4 sm:p-6 rounded-2xl flex flex-col items-center justify-center text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Shield className="mb-2 sm:mb-3" style={{ color: '#fbbf24' }} size={20} />
            <div className="w-full">
              <NetworkTimer showProgress />
            </div>
            <div className="text-[10px] sm:text-xs uppercase tracking-wider mt-2" style={{ color: '#6a7488' }}>Mission Time</div>
          </div>
        </div>

        {/* Stage Cards Grid */}
        <div className="mb-8 flex items-center justify-between">
           <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#eef0f4' }}>Repair Protocol</h3>
           <span className="text-xs" style={{ color: '#6a7488' }}>{teamName}</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-16">
          {STAGES.map(stage => {
            const prog = levelProgress[stage.id];
            const visibleSolved = prog.solved.filter(id => !id.startsWith('hint-')).length;
            const done = visibleSolved >= prog.total;

            const CardWrapper = isPreLaunch ? 'div' : Link;
            const cardProps = isPreLaunch ? {} : { to: `/stage/${stage.id}` };

            return (
              <CardWrapper key={stage.id} {...cardProps}
                className={`flex flex-col p-6 rounded-2xl transition-all duration-200 no-underline group ${isPreLaunch ? 'opacity-50 cursor-not-allowed' : 'hover:-translate-y-1'}`}
                style={{
                  background: done ? 'rgba(74,222,128,0.05)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${done ? 'rgba(74,222,128,0.15)' : 'rgba(255,255,255,0.07)'}`,
                }}>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-lg"
                    style={{
                      background: done ? 'rgba(74,222,128,0.12)' : 'rgba(90,173,255,0.1)',
                      color: done ? '#4ade80' : '#5aadff',
                    }}>
                    {done ? <Check size={18} /> : stage.id}
                  </div>
                  {!isPreLaunch && <ArrowRight size={18} style={{ color: '#4a5468' }} className="opacity-0 translate-x-[-10px] group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />}
                </div>

                <h3 className="text-[16px] font-semibold mb-2" style={{ color: '#eef0f4' }}>{stage.name}</h3>
                <p className="text-xs leading-relaxed mb-6 flex-1" style={{ color: '#8a94a8' }}>{stage.subtitle}</p>

                <div className="mt-auto">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium" style={{ color: '#6a7488' }}>{visibleSolved}/{prog.total} Tasks</span>
                        <span className="text-xs font-bold" style={{ color: done ? '#4ade80' : '#5aadff' }}>
                            {prog.total > 0 ? Math.round((visibleSolved / prog.total) * 100) : 0}%
                        </span>
                    </div>
                    <div className="flex gap-[3px]">
                        {Array.from({ length: prog.total }).map((_, i) => (
                        <div key={i} className="h-1.5 rounded-full transition-all duration-500"
                            style={{
                                flex: 1,
                                background: i < visibleSolved ? '#4ade80' : 'rgba(255,255,255,0.08)'
                            }}
                        />
                        ))}
                    </div>
                </div>
              </CardWrapper>
            );
          })}
        </div>

         {/* Info grid */}
         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 pt-8 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="p-6 rounded-2xl" style={{ background: 'rgba(255,255,255,0.01)' }}>
            <h4 className="text-xs font-semibold uppercase tracking-wider mb-4 flex items-center gap-2" style={{ color: '#5aadff' }}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#5aadff' }} />
              How it works
            </h4>
            <ul className="space-y-3 text-sm" style={{ color: '#8a94a8' }}>
              <li className="flex gap-2"><div style={{ color: '#4a5568' }}>—</div>Solve repair tasks to bring systems back online</li>
              <li className="flex gap-2"><div style={{ color: '#4a5568' }}>—</div>All stages are unlocked from the start</li>
              <li className="flex gap-2"><div style={{ color: '#4a5568' }}>—</div>Hints may be granted mid-contest (max 2)</li>
              <li className="flex gap-2"><div style={{ color: '#4a5568' }}>—</div>Unused hints earn +20 bonus points each</li>
            </ul>
          </div>
          <div className="p-6 rounded-2xl" style={{ background: 'rgba(255,255,255,0.01)' }}>
            <h4 className="text-xs font-semibold uppercase tracking-wider mb-4 flex items-center gap-2" style={{ color: '#fbbf24' }}>
               <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#fbbf24' }} />
               Scoring
            </h4>
            <ul className="space-y-3 text-sm" style={{ color: '#8a94a8' }}>
              <li className="flex gap-2"><div style={{ color: '#4a5568' }}>—</div>Points awarded per repaired system</li>
              <li className="flex gap-2"><div style={{ color: '#4a5568' }}>—</div>Ties broken by solve time (faster wins)</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};

export default HomePage;
