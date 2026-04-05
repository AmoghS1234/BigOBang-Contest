import { Link } from 'react-router-dom';
import { useGame } from '../contexts/GameContext';
import { STAGES } from '../data/problems';
import { ArrowRight, Check, Activity, Shield, Cpu } from 'lucide-react';
import { useState, useEffect } from 'react';

const Timer = () => {
  const [s, setS] = useState(0);
  useEffect(() => {
    const t0 = Date.now();
    const i = setInterval(() => setS(Math.floor((Date.now() - t0) / 1000)), 1000);
    return () => clearInterval(i);
  }, []);
  const fmt = n => String(n).padStart(2, '0');
  return `${fmt(Math.floor(s / 3600))}:${fmt(Math.floor((s % 3600) / 60))}:${fmt(s % 60)}`;
};

const HomePage = () => {
  const { teamName, totalSolved, totalProblems, levelProgress, hints } = useGame();
  const pct = totalProblems > 0 ? Math.round((totalSolved / totalProblems) * 100) : 0;

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="max-w-4xl mx-auto px-8 pt-16 pb-16">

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
        <div className="grid grid-cols-3 gap-4 mb-16">
          <div className="p-6 rounded-2xl flex flex-col items-center justify-center text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Activity className="mb-3" style={{ color: '#4ade80' }} size={24} />
            <div className="text-3xl font-bold mb-1" style={{ color: '#eef0f4' }}>{pct}%</div>
            <div className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Hull Integrity</div>
          </div>
          <div className="p-6 rounded-2xl flex flex-col items-center justify-center text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Cpu className="mb-3" style={{ color: '#5aadff' }} size={24} />
            <div className="text-3xl font-bold mb-1" style={{ color: '#eef0f4' }}>{totalSolved}/{totalProblems}</div>
            <div className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Systems Online</div>
          </div>
          <div className="p-6 rounded-2xl flex flex-col items-center justify-center text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Shield className="mb-3" style={{ color: '#fbbf24' }} size={24} />
            <div className="text-3xl font-bold mb-1" style={{ color: '#eef0f4' }}><Timer /></div>
            <div className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Mission Time</div>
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
            const done = prog.solved.length >= prog.total;

            return (
              <Link key={stage.id} to={`/stage/${stage.id}`}
                className="flex flex-col p-6 rounded-2xl transition-all duration-200 no-underline group hover:-translate-y-1"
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
                  <ArrowRight size={18} style={{ color: '#4a5468' }} className="opacity-0 translate-x-[-10px] group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                </div>
                
                <h3 className="text-[16px] font-semibold mb-2" style={{ color: '#eef0f4' }}>{stage.name}</h3>
                <p className="text-xs leading-relaxed mb-6 flex-1" style={{ color: '#8a94a8' }}>{stage.subtitle}</p>
                
                <div className="mt-auto">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium" style={{ color: '#6a7488' }}>{prog.solved.length}/{prog.total} Tasks</span>
                        <span className="text-xs font-bold" style={{ color: done ? '#4ade80' : '#5aadff' }}>
                            {Math.round((prog.solved.length / prog.total) * 100)}%
                        </span>
                    </div>
                    <div className="flex gap-[3px]">
                        {Array.from({ length: prog.total }).map((_, i) => (
                        <div key={i} className="h-1.5 rounded-full transition-all duration-500"
                            style={{ 
                                flex: 1,
                                background: i < prog.solved.length ? '#4ade80' : 'rgba(255,255,255,0.08)' 
                            }} 
                        />
                        ))}
                    </div>
                </div>
              </Link>
            );
          })}
        </div>

         {/* Info grid */}
         <div className="grid grid-cols-2 gap-8 pt-8 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="p-6 rounded-2xl" style={{ background: 'rgba(255,255,255,0.01)' }}>
            <h4 className="text-xs font-semibold uppercase tracking-wider mb-4 flex items-center gap-2" style={{ color: '#5aadff' }}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#5aadff' }} />
              How it works
            </h4>
            <ul className="space-y-3 text-sm" style={{ color: '#8a94a8' }}>
              <li className="flex gap-2"><div style={{ color: '#3a4458' }}>—</div>Solve repair tasks to bring systems back online</li>
              <li className="flex gap-2"><div style={{ color: '#3a4458' }}>—</div>Complete 50% of a stage to unlock the next</li>
              <li className="flex gap-2"><div style={{ color: '#3a4458' }}>—</div>Hints may be granted mid-contest (max 2)</li>
              <li className="flex gap-2"><div style={{ color: '#3a4458' }}>—</div>Unused hints earn +50 bonus points each</li>
            </ul>
          </div>
          <div className="p-6 rounded-2xl" style={{ background: 'rgba(255,255,255,0.01)' }}>
            <h4 className="text-xs font-semibold uppercase tracking-wider mb-4 flex items-center gap-2" style={{ color: '#fbbf24' }}>
               <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#fbbf24' }} />
               Scoring Phase
            </h4>
            <ul className="space-y-3 text-sm" style={{ color: '#8a94a8' }}>
              <li className="flex gap-2"><div style={{ color: '#3a4458' }}>—</div>Points awarded per repaired system</li>
              <li className="flex gap-2"><div style={{ color: '#3a4458' }}>—</div>Speed bonus for faster completion</li>
              <li className="flex gap-2"><div style={{ color: '#3a4458' }}>—</div>Sabotage phase for bonus points</li>
              <li className="flex gap-2"><div style={{ color: '#3a4458' }}>—</div>100% repair = mission complete bonus</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};

export default HomePage;
