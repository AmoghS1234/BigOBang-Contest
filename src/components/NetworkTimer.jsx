import { useState, useEffect, useRef } from 'react';
import { useGame } from '../contexts/GameContext';

const NetworkTimer = ({ showProgress = false, size = 'normal' }) => {
  const { globalMessage } = useGame();
  const [display, setDisplay] = useState('T-00:00:00');
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);
  const dataRef = useRef(null);

  useEffect(() => {
    dataRef.current = globalMessage?.timer || null;
  }, [globalMessage]);

  useEffect(() => {
    const tick = () => {
      const t = dataRef.current;
      if (!t) {
        setDisplay('T-00:00:00');
        setProgress(0);
        return;
      }

      let remaining;
      if (t.endTime) {
        remaining = Math.floor((t.endTime - Date.now()) / 1000);
      } else {
        remaining = t.frozenRemaining ?? 0;
      }

      // Calculate progress (0-100)
      // Progress = how much time has elapsed out of total
      if (t.totalDuration && t.totalDuration > 0) {
        const totalSec = t.totalDuration / 1000;
        if (remaining > 0) {
          // Time remaining: progress increases as time passes
          setProgress(Math.min(100, Math.max(0, ((totalSec - remaining) / totalSec) * 100)));
        } else {
          // Overtime: progress is 100%
          setProgress(100);
        }
      } else {
        setProgress(0);
      }

      // Space mission format: negative = time remaining, positive = overtime
      // T-01:30:00 means 1h30m until end
      // T+00:05:00 means 5 minutes overtime
      const isOvertime = remaining <= 0;
      const abs = Math.abs(remaining);
      const h = String(Math.floor(abs / 3600)).padStart(2, '0');
      const m = String(Math.floor((abs % 3600) / 60)).padStart(2, '0');
      const s = String(abs % 60).padStart(2, '0');

      const isPaused = t && !t.endTime && t.frozenRemaining > 0;
      setDisplay(`T${isOvertime ? '+' : '-'}${h}:${m}:${s}${isPaused ? ' ⏸' : ''}`);
    };

    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  if (!showProgress) {
    return display;
  }

  // With progress bar
  const isOvertime = display.includes('T+');

  return (
    <div className="w-full">
      <div className={`font-mono font-bold tracking-tight ${size === 'large' ? 'text-5xl sm:text-7xl' : 'text-2xl'}`}
        style={{ color: isOvertime ? '#f87171' : '#fbbf24' }}>
        {display}
      </div>
      <div className="mt-2 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
        <div
          className="h-full rounded-full transition-all duration-1000 ease-linear"
          style={{
            width: `${progress}%`,
            background: isOvertime
              ? 'linear-gradient(90deg, #f87171, #ef4444)'
              : progress > 80
                ? 'linear-gradient(90deg, #fbbf24, #f59e0b)'
                : 'linear-gradient(90deg, #4ade80, #22c55e)'
          }}
        />
      </div>
      {isOvertime && (
        <p className="text-xs mt-1 font-medium" style={{ color: '#f87171' }}>OVERTIME</p>
      )}
    </div>
  );
};

export default NetworkTimer;
