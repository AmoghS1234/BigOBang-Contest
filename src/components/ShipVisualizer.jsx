import { useGame } from '../contexts/GameContext';
import { useMemo } from 'react';
import { STAGES } from '../data/problems';

const ShipVisualizer = () => {
  const { levelProgress, totalSolved, totalProblems } = useGame();
  const pct = totalProblems > 0 ? Math.min((totalSolved / totalProblems) * 100, 100) : 0;

  const systemsOnline = useMemo(() => {
    let on = 0;
    let total = 0;
    for (const stage of STAGES) {
      const vis = stage.problems.filter(p => !p.isHidden);
      vis.forEach(prob => {
        total++;
        if (levelProgress[stage.id]?.solved.includes(prob.id)) on++;
      });
    }
    return { on, total };
  }, [levelProgress]);

  const on = '#5aadff';
  const off = '#1e2438';
  const glow = pct === 100;

  return (
    <div className="fixed bottom-4 right-4 z-10 hidden md:block" style={{ width: '120px', pointerEvents: 'none' }}>
      <div className="flex flex-col items-center p-3 rounded-2xl" style={{ background: 'rgba(10,14,24,0.85)', border: '1px solid rgba(90,173,255,0.1)', backdropFilter: 'blur(12px)' }}>
        {/* Ship SVG */}
        <svg viewBox="0 0 80 120" width="60" height="90" fill="none" className="mb-2">
          {/* Glow effect when complete */}
          {glow && (
            <defs>
              <filter id="shipGlow">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
          )}
          <g filter={glow ? 'url(#shipGlow)' : undefined}>
            {/* Nose cone */}
            <path d="M 40 6 Q 40 2 40 0 L 40 6 L 52 24 L 28 24 Z"
              fill={pct > 0 ? 'rgba(90,173,255,0.06)' : 'none'} stroke={pct > 0 ? on : off} strokeWidth="1" strokeLinejoin="round" />
            {/* Upper hull */}
            <rect x="26" y="26" width="28" height="16" rx="2"
              fill={systemsOnline.on >= 1 ? 'rgba(90,173,255,0.08)' : 'none'} stroke={systemsOnline.on >= 1 ? on : off} strokeWidth="1" />
            {/* Mid hull */}
            <rect x="24" y="44" width="32" height="16" rx="2"
              fill={systemsOnline.on >= 3 ? 'rgba(90,173,255,0.08)' : 'none'} stroke={systemsOnline.on >= 3 ? on : off} strokeWidth="1" />
            {/* Lower hull */}
            <rect x="24" y="62" width="32" height="16" rx="2"
              fill={systemsOnline.on >= 5 ? 'rgba(90,173,255,0.08)' : 'none'} stroke={systemsOnline.on >= 5 ? on : off} strokeWidth="1" />
            {/* Engine block */}
            <rect x="26" y="80" width="28" height="12" rx="2"
              fill={systemsOnline.on >= 6 ? 'rgba(90,173,255,0.08)' : 'none'} stroke={systemsOnline.on >= 6 ? on : off} strokeWidth="1" />
            {/* Nozzle */}
            <path d="M 30 94 L 28 108 Q 40 114 52 108 L 50 94"
              fill={pct === 100 ? 'rgba(90,173,255,0.1)' : 'none'} stroke={pct === 100 ? on : off} strokeWidth="1" strokeLinejoin="round" />
            {/* Left fin */}
            <path d="M 24 56 L 12 82 L 16 84 L 24 68" fill="none" stroke={systemsOnline.on >= 2 ? on : off} strokeWidth="0.8" />
            {/* Right fin */}
            <path d="M 56 56 L 68 82 L 64 84 L 56 68" fill="none" stroke={systemsOnline.on >= 4 ? on : off} strokeWidth="0.8" />
            {/* Window */}
            <circle cx="40" cy="34" r="3" fill="none" stroke={systemsOnline.on >= 1 ? on : off} strokeWidth="0.6" />
            {systemsOnline.on >= 1 && <circle cx="40" cy="34" r="1.5" fill={on} opacity="0.4" />}
            {/* Panel lines */}
            <line x1="30" y1="52" x2="50" y2="52" stroke={systemsOnline.on >= 3 ? 'rgba(90,173,255,0.2)' : 'rgba(255,255,255,0.03)'} strokeWidth="0.5" />
            <line x1="30" y1="70" x2="50" y2="70" stroke={systemsOnline.on >= 5 ? 'rgba(90,173,255,0.2)' : 'rgba(255,255,255,0.03)'} strokeWidth="0.5" />
          </g>
          {/* Thrust flame when 100% */}
          {pct === 100 && (
            <g>
              <ellipse cx="40" cy="114" rx="8" ry="5" fill="rgba(90,173,255,0.15)">
                <animate attributeName="ry" values="4;7;4" dur="0.5s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.3;0.6;0.3" dur="0.5s" repeatCount="indefinite" />
              </ellipse>
              <ellipse cx="40" cy="114" rx="4" ry="3" fill="rgba(255,255,255,0.1)">
                <animate attributeName="ry" values="2;5;2" dur="0.4s" repeatCount="indefinite" />
              </ellipse>
            </g>
          )}
        </svg>

        {/* Status text */}
        <div className="text-center w-full">
          <div className="font-mono text-xs font-bold mb-1" style={{ color: pct === 100 ? '#4ade80' : on }}>
            {systemsOnline.on}/{systemsOnline.total}
          </div>
          <div className="font-mono text-[9px] uppercase tracking-widest" style={{ color: '#4a5468' }}>
            {pct === 100 ? 'Launch Ready' : 'Systems'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShipVisualizer;