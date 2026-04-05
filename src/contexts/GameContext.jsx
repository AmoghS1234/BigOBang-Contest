import { createContext, useState, useContext } from 'react';

const GameContext = createContext();

export const GameProvider = ({ children }) => {
  // Track which levels are unlocked. Level 1 is unlocked by default.
  const [unlockedLevels, setUnlockedLevels] = useState([1]);
  
  // Track the active level the user is currently viewing
  const [currentLevel, setCurrentLevel] = useState(1);

  // Track scores for each level. 
  // Example: { 1: { solved: 1, total: 2 }, 2: { solved: 0, total: 3 } }
  const [levelProgress, setLevelProgress] = useState({
    1: { solved: 0, total: 2 }, // Level 1: 2 questions
    2: { solved: 0, total: 3 }, // Level 2: 3 questions
    3: { solved: 0, total: 2 }, // Level 3: 2 questions
  });

  const completeChallenge = (level, questionId) => {
    setLevelProgress((prev) => {
      const updatedLevel = { ...prev[level], solved: prev[level].solved + 1 };
      const newProgress = { ...prev, [level]: updatedLevel };

      // Check if > 50% solved to unlock the next level
      const percentComplete = updatedLevel.solved / updatedLevel.total;
      if (percentComplete >= 0.5 && !unlockedLevels.includes(level + 1) && level < 3) {
        setUnlockedLevels((prevUnlocked) => [...prevUnlocked, level + 1]);
        // Optional: Auto-switch to new level, or just let them switch manually
      }

      return newProgress;
    });
  };

  return (
    <GameContext.Provider value={{ 
      unlockedLevels, 
      currentLevel, 
      setCurrentLevel, 
      levelProgress, 
      completeChallenge 
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => useContext(GameContext);