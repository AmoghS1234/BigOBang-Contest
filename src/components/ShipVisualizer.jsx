import { useGame } from '../contexts/GameContext';
import { useMemo } from 'react';
import { STAGES } from '../data/problems';

const PARTS = [
  { key: 'NAV' }, { key: 'COM' }, { key: 'ENG' }, { key: 'SHD' },
  { key: 'FUE' }, { key: 'CPU' }, { key: 'HUL' },
];

const ShipVisualizer = () => {
  const { levelProgress, totalSolved, totalProblems } = useGame();
  const pct = totalProblems > 0 ? Math.min((totalSolved / totalProblems) * 100, 100) : 0;

  const online = useMemo(() => {
    const s = new Set();
    let idx = 0;
    for (const stage of STAGES) {
      stage.problems.forEach(prob => {
        if (levelProgress[stage.id]?.solved.includes(prob.id)) s.add(idx);
        idx++;
      });
    }
    return s;
  }, [levelProgress]);

  const on = '#5aadff';
  const off = '#1e2438';
  const onFill = 'rgba(90,173,255,0.08)';

  return (
    <div className="fixed bottom-5 right-5 z-30" style={{ width: '140px' }}>
      <div className="flex justify-center mb-2">
        <svg viewBox="0 0 80 140" width="80" height="130" fill="none">
          {/* Nose */}
          <path d="M 40 4 L 52 22 L 28 22 Z"
            fill={online.has(0) ? onFill : 'none'} stroke={online.has(0) ? on : off} strokeWidth="0.8" />
          {/* Hull */}
          {[[26,24,28,14],[24,40,32,14],[22,56,36,14],[22,72,36,14],[24,88,32,14]].map(([x,y,w,h], i) => (
            <rect key={i+1} x={x} y={y} width={w} height={h} rx="1"
              fill={online.has(i+1) ? onFill : 'none'} stroke={online.has(i+1) ? on : off} strokeWidth="0.8" />
          ))}
          {/* Nozzle */}
          <path d="M 28 104 L 26 120 L 32 126 L 40 128 L 48 126 L 54 120 L 52 104"
            fill={online.has(6) ? onFill : 'none'} stroke={online.has(6) ? on : off} strokeWidth="0.8" />
          {/* Fins */}
          <path d="M 22 64 L 10 92 L 14 94 L 22 78" fill="none" stroke={online.has(3) ? on : off} strokeWidth="0.6" />
          <path d="M 58 64 L 70 92 L 66 94 L 58 78" fill="none" stroke={online.has(3) ? on : off} strokeWidth="0.6" />
          {/* Antenna */}
          <line x1="40" y1="0" x2="40" y2="4" stroke={online.has(0) ? on : off} strokeWidth="0.5" />
          {/* Flame */}
          {pct === 100 && (
            <ellipse cx="40" cy="132" rx="6" ry="4" fill="rgba(90,173,255,0.15)">
              <animate attributeName="ry" values="3;6;3" dur="0.4s" repeatCount="indefinite" />
            </ellipse>
          )}
        </svg>
      </div>
      <div className="flex gap-[2px] mb-1.5 px-2">
        {PARTS.map((_, i) => (
          <div key={i} className="flex-1 h-[2px] rounded-full transition-all duration-500"
            style={{ background: online.has(i) ? on : 'rgba(255,255,255,0.06)' }} />
        ))}
      </div>
      <div className="text-center">
        <span className="font-mono text-[10px]" style={{ color: '#6a7488' }}>{Math.round(pct)}%</span>
      </div>
    </div>
  );
};

export default ShipVisualizer;