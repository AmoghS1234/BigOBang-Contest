import { useState, useEffect, useRef } from 'react';
import { useGame } from '../contexts/GameContext';

const NetworkTimer = () => {
  const { globalMessage } = useGame();
  const [display, setDisplay] = useState('00:00:00');
  const timerRef = useRef(null);

  // Store timer data in a ref so the interval callback always reads the latest
  // without needing to restart the interval on every poll cycle.
  const dataRef = useRef(null);

  useEffect(() => {
    dataRef.current = globalMessage?.timer || null;
  }, [globalMessage]);

  // Single stable interval that reads from the ref
  useEffect(() => {
    const tick = () => {
      const t = dataRef.current;
      if (!t) { setDisplay('--:--:--'); return; }

      let rem;
      if (t.endTime) {
        rem = Math.floor((t.endTime - Date.now()) / 1000);
      } else {
        rem = t.frozenRemaining ?? 0;
      }

      // Show paused indicator if timer exists but not running
      const isPaused = t && !t.endTime && t.frozenRemaining > 0;
      const neg = rem < 0;
      const abs = Math.abs(rem);
      const h = String(Math.floor(abs / 3600)).padStart(2, '0');
      const m = String(Math.floor((abs % 3600) / 60)).padStart(2, '0');
      const s = String(abs % 60).padStart(2, '0');
      setDisplay(`${neg ? '-' : ''}${h}:${m}:${s}${isPaused ? ' ⏸' : ''}`);
    };

    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => clearInterval(timerRef.current);
  }, []); // Empty deps — never tears down

  return display;
};

export default NetworkTimer;
