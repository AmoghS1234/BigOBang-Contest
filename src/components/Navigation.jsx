import { useGame } from '../contexts/GameContext';

const Navigation = () => {
  const { unlockedLevels, currentLevel, setCurrentLevel, levelProgress } = useGame();
  const totalLevels = [1, 2, 3];

  return (
    <nav className="flex gap-4 p-4 bg-black/50 border-b border-space-neon/30 backdrop-blur-sm">
      {totalLevels.map((level) => {
        const isUnlocked = unlockedLevels.includes(level);
        const progress = levelProgress[level];
        
        return (
          <button
            key={level}
            disabled={!isUnlocked}
            onClick={() => setCurrentLevel(level)}
            className={`px-6 py-3 rounded border transition-all ${
              !isUnlocked 
                ? 'border-gray-700 text-gray-600 bg-gray-900/50 cursor-not-allowed'
                : currentLevel === level
                  ? 'border-space-neon text-space-neon bg-space-neon/10 shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                  : 'border-gray-500 text-gray-300 hover:border-space-neon hover:text-white'
            }`}
          >
            <div className="font-mono text-sm">STAGE 0{level}</div>
            <div className="text-xs opacity-70">
              {isUnlocked ? `${progress.solved}/${progress.total} Fixed` : 'LOCKED'}
            </div>
          </button>
        );
      })}
    </nav>
  );
};

export default Navigation;