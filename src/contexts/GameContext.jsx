import { createContext, useState, useContext, useCallback, useEffect } from 'react';
import { STAGES } from '../data/problems';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './AuthContext';

const GameContext = createContext();

const buildInitialProgress = () => {
  const p = {};
  STAGES.forEach(s => { p[s.id] = { solved: [], total: s.problems.length }; });
  return p;
};

// Prerequisite messages when a stage is accessed without prior completion
const PREREQ_MESSAGES = {
  2: { required: 1, pct: 50, msg: "Navigation systems are still offline. Complete at least 50% of Diagnostics before rebooting the core." },
  3: { required: 2, pct: 50, msg: "Core sub-routines are still corrupted. Complete at least 50% of Core Reboot before running debug scans." },
};

export const GameProvider = ({ children }) => {
  const { session, userRole } = useAuth();
  
  const [currentLevel, setCurrentLevel] = useState(1);
  const [teamName, setTeamName] = useState('UNASSIGNED');
  const [teamId, setTeamId] = useState(null);
  const [levelProgress, setLevelProgress] = useState(buildInitialProgress());
  const [hints, setHints] = useState({ available: 2, used: 0, bonusPoints: 0 });
  const [events, setEvents] = useState([]);
  const [globalPhase, setGlobalPhase] = useState('pre_launch');
  const [isGlobalPaused, setIsGlobalPaused] = useState(false);
  const [globalMessage, setGlobalMessage] = useState(null);
  const [isDisqualified, setIsDisqualified] = useState(false);

  useEffect(() => {
    if (!session?.user?.email || userRole === 'admin') return;

    const loadData = async () => {
      const { data: user } = await supabase.from('users').select('team_id').eq('email', session.user.email).single();
      if (user && user.team_id) {
          setTeamId(user.team_id);
          
          const { data: team } = await supabase.from('teams').select('*').eq('id', user.team_id).single();
          if (team) {
              setTeamName(team.name);
              setHints({ available: team.hints_available, used: team.hints_used, bonusPoints: team.bonus_score });
          }

          const { data: prog } = await supabase.from('problem_progress').select('*').eq('team_id', user.team_id);
          if (prog) {
              const newProg = buildInitialProgress();
              prog.forEach(p => {
                 if (p.status === 'solved' && newProg[p.stage_id]) {
                     newProg[p.stage_id].solved.push(p.problem_id);
                 }
              });
              setLevelProgress(newProg);
          }
      }
    };
    loadData();
  }, [session, userRole]);

  useEffect(() => {
    const pollStates = async () => {
      const { data: globalData } = await supabase.from('global_settings').select('current_phase, global_message, is_paused').eq('id', 1).single();
      if (globalData) {
         setGlobalPhase(globalData.current_phase);
         setIsGlobalPaused(globalData.is_paused);
         if (globalData.global_message) {
            try {
               setGlobalMessage(JSON.parse(globalData.global_message));
            } catch(e) { 
               setGlobalMessage(null);
            }
         } else {
            setGlobalMessage(null);
         }
      }

      if (teamId) {
          const { data: teamData } = await supabase.from('teams').select('is_disqualified, ship_health').eq('id', teamId).single();
          if (teamData) setIsDisqualified(teamData.is_disqualified);
      }
    };
    
    pollStates(); // Immediate
    const interval = setInterval(pollStates, 5000); // Poll every 5s to avoid heavy connections
    return () => clearInterval(interval);
  }, [teamId]);

  const solveProblem = useCallback(async (stageId, problemId, code = '') => {
    if (teamId) {
       await supabase.from('problem_progress').upsert({
           team_id: teamId,
           stage_id: stageId,
           problem_id: problemId,
           status: 'solved',
           submitted_code: code
       }, { onConflict: 'team_id,problem_id' });
    }

    setLevelProgress(prev => {
      const stage = prev[stageId];
      if (stage.solved.includes(problemId)) return prev;
      return { ...prev, [stageId]: { ...stage, solved: [...stage.solved, problemId] } };
    });
  }, [teamId]);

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
    // Only admins call this globally, no local state override needed here for general players
  }, []);

  const useHint = useCallback(async () => {
    setHints(prev => {
      if (prev.available - prev.used <= 0) return prev;
      const nU = prev.used + 1;
      if (teamId) {
        supabase.from('teams').update({ hints_used: nU }).eq('id', teamId);
      }
      return { ...prev, used: nU };
    });
  }, [teamId]);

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
    setHints({ available: 2, used: 0, bonusPoints: 0 });
    setEvents([]); 
  }, []);

  return (
    <GameContext.Provider value={{
      currentLevel, setCurrentLevel, levelProgress, solveProblem, isProblemSolved,
      teamName, hints, hintsRemaining, useHint, grantHint, events,
      totalSolved, totalProblems, resetGame, getStageWarning,
      globalPhase, isGlobalPaused, globalMessage, isDisqualified
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => useContext(GameContext);