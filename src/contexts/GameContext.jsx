import { createContext, useState, useContext, useCallback, useEffect } from 'react';
import { STAGES } from '../data/problems';

const GameContext = createContext();
const STORAGE_KEY = 'odyssey-contest-state';

const buildInitialProgress = () => {
  const p = {};
  STAGES.forEach(s => { p[s.id] = { solved: [], total: s.problems.length }; });
  return p;
};

const load = () => { try { const r = localStorage.getItem(STORAGE_KEY); return r ? JSON.parse(r) : null; } catch { return null; } };
const save = (s) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {} };

// Prerequisite messages when a stage is accessed without prior completion
const PREREQ_MESSAGES = {
  2: { required: 1, pct: 50, msg: "Navigation systems are still offline. Complete at least 50% of Diagnostics before rebooting the core." },
  3: { required: 2, pct: 50, msg: "Core sub-routines are still corrupted. Complete at least 50% of Core Reboot before running debug scans." },
};

export const GameProvider = ({ children }) => {
  const saved = load();

  const [currentLevel, setCurrentLevel] = useState(saved?.currentLevel || 1);
  const [teamName] = useState(saved?.teamName || 'ODYSSEY-7');
  const [levelProgress, setLevelProgress] = useState(saved?.levelProgress || buildInitialProgress());
  const [hints, setHints] = useState(saved?.hints || { available: 0, used: 0, bonusPoints: 0 });
  const [events, setEvents] = useState(saved?.events || []);

  useEffect(() => {
    save({ currentLevel, teamName, levelProgress, hints, events });
  }, [currentLevel, teamName, levelProgress, hints, events]);

  const solveProblem = useCallback((stageId, problemId) => {
    setLevelProgress(prev => {
      const stage = prev[stageId];
      if (stage.solved.includes(problemId)) return prev;
      return { ...prev, [stageId]: { ...stage, solved: [...stage.solved, problemId] } };
    });
  }, []);

  // Check if a stage's prerequisites are met
  const getStageWarning = useCallback((stageId) => {
    const prereq = PREREQ_MESSAGES[stageId];
    if (!prereq) return null;
    const reqProg = levelProgress[prereq.required];
    if (!reqProg) return null;
    const pctDone = (reqProg.solved.length / reqProg.total) * 100;
    if (pctDone >= prereq.pct) return null;
    return prereq.msg;
  }, [levelProgress]);

  const grantHint = useCallback(() => {
    setHints(prev => {
      const carrying = prev.available - prev.used;
      if (carrying >= 2) return { ...prev, bonusPoints: prev.bonusPoints + 50 };
      return { ...prev, available: prev.available + 1 };
    });
    setEvents(prev => [...prev, { type: 'hint', time: Date.now(), msg: 'Hint charge granted' }]);
  }, []);

  const useHint = useCallback(() => {
    setHints(prev => {
      if (prev.available - prev.used <= 0) return prev;
      return { ...prev, used: prev.used + 1 };
    });
  }, []);

  const hintsRemaining = Math.max(0, hints.available - hints.used);

  const isProblemSolved = useCallback((problemId) => {
    for (const stage of Object.values(levelProgress)) {
      if (stage.solved.includes(problemId)) return true;
    }
    return false;
  }, [levelProgress]);

  const totalSolved = Object.values(levelProgress).reduce((s, l) => s + l.solved.length, 0);
  const totalProblems = Object.values(levelProgress).reduce((s, l) => s + l.total, 0);

  const resetGame = useCallback(() => {
    setCurrentLevel(1);
    setLevelProgress(buildInitialProgress());
    setHints({ available: 0, used: 0, bonusPoints: 0 });
    setEvents([]); localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <GameContext.Provider value={{
      currentLevel, setCurrentLevel, levelProgress, solveProblem, isProblemSolved,
      teamName, hints, hintsRemaining, useHint, grantHint, events,
      totalSolved, totalProblems, resetGame, getStageWarning,
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => useContext(GameContext);