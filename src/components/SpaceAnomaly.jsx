import { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { useGame } from '../contexts/GameContext';

const SpaceAnomaly = () => {
  const [active, setActive] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const { addScore } = useGame(); // Assuming useGame supports score, if not we'll just console log or add generic hint

  useEffect(() => {
    // For testing: Anomaly spawns very often (every 5-15 seconds)
    const scheduleAnomaly = () => {
      const delay = Math.random() * 10000 + 5000; 
      setTimeout(() => {
        if (Math.random() > 0.1) { // 90% chance to spawn for testing
          setPosition({
            top: Math.random() * 80 + 10, // 10% to 90% height
            left: Math.random() > 0.5 ? -5 : 105, // Spawn just off screen
          });
          setActive(true);
          
          // Despawn after 8 seconds
          setTimeout(() => setActive(false), 8000);
        }
        scheduleAnomaly();
      }, delay);
    };

    scheduleAnomaly();
  }, []);

  if (!active) return null;

  return (
    <div 
      className="absolute z-0 cursor-pointer animate-[drift_8s_linear_forwards] hover:scale-110 transition-transform"
      style={{
        top: `${position.top}%`,
        left: `${position.left}%`,
      }}
      onClick={() => {
        setActive(false);
        // We'll mock adding points by granting a hint or displaying a toast
        alert("Anomaly Captured! +2 Bonus Points (Mock)");
      }}
    >
      <div className="relative opacity-60">
        <Sparkles size={28} className="animate-pulse" style={{ color: '#fbbf24' }} />
        <div className="absolute inset-0 bg-[#fbbf24] blur-[10px] opacity-20 rounded-full w-8 h-8 -left-1 -top-1" />
      </div>
    </div>
  );
};

export default SpaceAnomaly;
