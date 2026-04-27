import { createContext, useState, useContext, useCallback, useEffect } from 'react';
import { STAGES } from '../data/problems';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './AuthContext';

const GameContext = createContext();

const buildInitialProgress = () => {
  const p = {};
  STAGES.forEach(s => { 
    const visibleCount = s.problems.filter(prob => !prob.isHidden).length;
    p[s.id] = { solved: [], total: visibleCount }; 
  });
  return p;
};

const PREREQ_MESSAGES = {
  2: { required: 1, pct: 0, msg: "Complete at least 0% of Diagnostics before proceeding." },
  3: { required: 2, pct: 0, msg: "Complete at least 0% of Core Reboot before proceeding." },
};

export const GameProvider = ({ children }) => {
  const { session, userProfile, userRole } = useAuth();
  
  const [currentLevel, setCurrentLevel] = useState(1);
  const [teamName, setTeamName] = useState('UNASSIGNED');
  const [teamId, setTeamId] = useState(null);
  const [levelProgress, setLevelProgress] = useState(buildInitialProgress());
  const [hints, setHints] = useState({ available: 0, used: 0, bonusPoints: 0 });
  const [events, setEvents] = useState([]);
  const [globalPhase, setGlobalPhase] = useState('pre_launch');
  const [isGlobalPaused, setIsGlobalPaused] = useState(false);
  const [globalMessage, setGlobalMessage] = useState(null);
  const [isDisqualified, setIsDisqualified] = useState(false);
  const [submissionCounts, setSubmissionCounts] = useState({});
  const [problemHints, setProblemHints] = useState({});  // { [problemId]: numHintsUsed }

  useEffect(() => {
    if (!session?.user?.id || userRole === 'admin' || !userProfile?.team_id) return;

    const tid = userProfile.team_id;
    setTeamId(tid);

    const loadData = async () => {
      try {
        const { data: team } = await supabase.from('teams').select('*').eq('id', tid).single();
        if (team) {
          setTeamName(team.name);
          setHints({ available: team.hints_available, used: team.hints_used, bonusPoints: team.bonus_score });
        }

        const { data: prog } = await supabase.from('problem_progress').select('*').eq('team_id', tid);
        if (prog) {
          const newProg = buildInitialProgress();
          const counts = {};
          const hintMap = {};
          prog.forEach(p => {
            counts[p.problem_id] = p.attempts || 0;
            if (p.hints_used) hintMap[p.problem_id] = p.hints_used;
            if (p.status === 'solved' && newProg[p.stage_id]) {
              newProg[p.stage_id].solved.push(p.problem_id);
            }
          });
          setLevelProgress(newProg);
          setSubmissionCounts(counts);
          setProblemHints(hintMap);
        }
      } catch (err) {
        console.error('Failed to load game data:', err);
      }
    };
    loadData();
  }, [session, userRole, userProfile]);

  useEffect(() => {
    const pollStates = async () => {
      try {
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
      } catch (err) {
        console.error('Poll failed:', err);
      }
    };
    
    pollStates();
    const interval = setInterval(pollStates, 15000);
    return () => clearInterval(interval);
  }, [teamId]);

  const solveProblem = useCallback(async (stageId, problemId, code = '') => {
    setLevelProgress(prev => {
      const stage = prev[stageId];
      if (!stage || stage.solved.includes(problemId)) return prev;
      return { ...prev, [stageId]: { ...stage, solved: [...stage.solved, problemId] } };
    });
  }, []);

  const recordSubmission = useCallback(async (stageId, problemId, code, status, language = 'python') => {
    if (!teamId) return;
    
    const { data: newCount, error } = await supabase.rpc('record_submission', {
      p_team_id: teamId,
      p_stage_id: stageId,
      p_problem_id: problemId,
      p_code: code,
      p_status: status,
      p_language: language,
    });

    if (error) {
      throw new Error(error.message || 'Submission failed');
    }

    if (newCount !== null) {
      setSubmissionCounts(prev => ({
        ...prev,
        [problemId]: newCount
      }));
    }

    if (status === 'solved') {
      setLevelProgress(prev => {
        const stage = prev[stageId];
        if (!stage || stage.solved.includes(problemId)) return prev;
        return { ...prev, [stageId]: { ...stage, solved: [...stage.solved, problemId] } };
      });
      
      if (problemId.startsWith('hint-')) {
          setHints(prev => {
              const currentAvailable = prev.available || 0;
              const newBonus = prev.bonusPoints || 0;
              if (currentAvailable < 2) {
                  const newTotal = currentAvailable + 1;
                  supabase.from('teams').update({ hints_available: newTotal }).eq('id', teamId).then(({error})=> { if(error) console.error(error); });
                  return { ...prev, available: newTotal };
              } else {
                  const finalBonus = newBonus + 50;
                  // If bonus_score column exists, it will update, else it'll fail safely
                  supabase.from('teams').update({ bonus_score: finalBonus }).eq('id', teamId).then();
                  return { ...prev, bonusPoints: finalBonus };
              }
          });
      }
    }
  }, [teamId]);

  const getStageWarning = useCallback((stageId) => {
    const prereq = PREREQ_MESSAGES[stageId];
    if (!prereq) return null;
    const reqProg = levelProgress[prereq.required];
    if (!reqProg || reqProg.total === 0) return null;
    const pctDone = (reqProg.solved.filter(id => !id.startsWith('hint-')).length / reqProg.total) * 100;
    if (pctDone >= prereq.pct) return null;
    return prereq.msg;
  }, [levelProgress]);

  const grantHint = useCallback(() => {}, []);

  const useHint = useCallback(async () => {
    if (hints.available - hints.used <= 0) return;
    const newUsed = hints.used + 1;
    setHints(prev => ({ ...prev, used: newUsed }));
    if (teamId) {
      try {
        await supabase.from('teams').update({ hints_used: newUsed }).eq('id', teamId);
      } catch (err) {
        console.error('Failed to save hint usage:', err);
      }
    }
  }, [teamId, hints]);

  const useHintOnProblem = useCallback(async (problemId, stageId) => {
    const currentOnProblem = problemHints[problemId] || 0;
    if (currentOnProblem >= 1) return; // max 1 hint reveal per problem (they only have 1 hint text)
    if (hints.available - hints.used <= 0) return; // no hints left globally

    // Update global usage
    const newUsed = hints.used + 1;
    setHints(prev => ({ ...prev, used: newUsed }));
    setProblemHints(prev => ({ ...prev, [problemId]: currentOnProblem + 1 }));

    if (teamId) {
      try {
        await supabase.from('teams').update({ hints_used: newUsed }).eq('id', teamId);
        // Upsert hints_used on problem_progress
        await supabase.from('problem_progress').upsert({
          team_id: teamId,
          problem_id: problemId,
          stage_id: stageId,
          hints_used: currentOnProblem + 1,
        }, { onConflict: 'team_id,problem_id' });
      } catch (err) {
        console.error('Failed to save problem hint usage:', err);
      }
    }
  }, [teamId, hints, problemHints]);

  const hintsRemaining = Math.max(0, hints.available - hints.used);

  const isProblemSolved = useCallback((problemId) => {
    for (const stage of Object.values(levelProgress)) {
      if (stage.solved.includes(problemId)) return true;
    }
    return false;
  }, [levelProgress]);

  const totalSolved = Object.values(levelProgress).reduce((s, l) => s + l.solved.filter(id => !id.startsWith('hint-')).length, 0);
  const totalProblems = Object.values(levelProgress).reduce((s, l) => s + l.total, 0);

  const resetGame = useCallback(() => {
    setCurrentLevel(1);
    setLevelProgress(buildInitialProgress());
    setHints({ available: 0, used: 0, bonusPoints: 0 });
    setEvents([]); 
  }, []);

  return (
    <GameContext.Provider value={{
      currentLevel, setCurrentLevel, levelProgress, solveProblem, isProblemSolved,
      teamId, teamName, hints, hintsRemaining, useHint, useHintOnProblem, grantHint, events,
      totalSolved, totalProblems, resetGame, getStageWarning,
      globalPhase, isGlobalPaused, globalMessage, isDisqualified,
      submissionCounts, recordSubmission, problemHints
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => useContext(GameContext);