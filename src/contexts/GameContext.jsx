import { createContext, useState, useContext, useCallback, useEffect, useRef } from 'react';
import { STAGES } from '../data/problems';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const GameContext = createContext();

const buildInitialProgress = () => {
  const p = {};
  STAGES.forEach(s => { 
    const visibleCount = s.problems.filter(prob => !prob.isHidden).length;
    p[s.id] = { solved: [], total: visibleCount }; 
  });
  return p;
};

export const GameProvider = ({ children }) => {
  const { session, userProfile, userRole } = useAuth();
  const { addToast } = useToast();

  const [currentLevel, setCurrentLevel] = useState(1);
  const [teamName, setTeamName] = useState('UNASSIGNED');
  const [teamId, setTeamId] = useState(null);
  const [levelProgress, setLevelProgress] = useState(buildInitialProgress());
  const [hints, setHints] = useState({ available: 0, bonusPoints: 0 });
  const [events, setEvents] = useState([]);
  const [globalPhase, setGlobalPhase] = useState('pre_launch');
  const [isGlobalPaused, setIsGlobalPaused] = useState(false);
  const [globalMessage, setGlobalMessage] = useState(null);
  const [isGlobalLoaded, setIsGlobalLoaded] = useState(false);
  const [isDisqualified, setIsDisqualified] = useState(false);
  const [submissionCounts, setSubmissionCounts] = useState({});
  const [problemHints, setProblemHints] = useState({});
  const [savedResults, setSavedResults] = useState({});    // { [problemId]: lastResultJSON }
  const [savedCode, setSavedCode] = useState({});           // { [problemId]: { code, language } }
  const [debugVerified, setDebugVerified] = useState({});   // { [problemId]: true }
  const lastBroadcastId = useRef(null);

  useEffect(() => {
    if (!userProfile?.team_id || userRole === 'admin') return;

    const tid = userProfile.team_id;
    setTeamId(tid);

    const loadData = async () => {
      try {
        const { data: team } = await supabase.from('teams').select('*').eq('id', tid).single();
        if (team) {
          setTeamName(team.name);
          setHints({ available: team.hints_available, bonusPoints: team.bonus_score });
        }

        const { data: prog } = await supabase.from('problem_progress').select('*').eq('team_id', tid);
        if (prog) {
          const newProg = buildInitialProgress();
          const counts = {};
          const hintMap = {};
          const results = {};
          const codes = {};
          const debugVerifiedMap = {};
          prog.forEach(p => {
            counts[p.problem_id] = p.attempts || 0;
            if (p.hints_used) hintMap[p.problem_id] = p.hints_used;
            if (p.last_result) results[p.problem_id] = p.last_result;
            if (p.last_code) codes[p.problem_id] = { code: p.last_code, language: p.last_language || 'python' };
            if (p.debug_case_verified) debugVerifiedMap[p.problem_id] = true;
            if (p.status === 'solved' && newProg[p.stage_id]) {
              newProg[p.stage_id].solved.push(p.problem_id);
            }
          });
          setLevelProgress(newProg);
          setSubmissionCounts(counts);
          setProblemHints(hintMap);
          setSavedResults(results);
          setSavedCode(codes);
          setDebugVerified(debugVerifiedMap);
        }
      } catch (err) {
        console.error('Failed to load game data:', err);
      }
    };
    loadData();
  }, [userRole, userProfile]);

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
            const { data: teamData } = await supabase.from('teams').select('is_disqualified, hints_available').eq('id', teamId).single();
            if (teamData) {
              setIsDisqualified(teamData.is_disqualified);
              setHints(prev => ({ ...prev, available: teamData.hints_available }));
            }
        }
        setIsGlobalLoaded(true);
      } catch (err) {
        console.error('Poll failed:', err);
      }
    };

    pollStates();
    const interval = setInterval(pollStates, teamId ? 15000 : 30000);
    return () => clearInterval(interval);
  }, [teamId]);

  // Show toast notification when a new hint broadcast arrives
  useEffect(() => {
    if (globalMessage?.type === 'HINT' && globalMessage.id && globalMessage.expiresAt > Date.now()) {
      if (lastBroadcastId.current !== globalMessage.id) {
        lastBroadcastId.current = globalMessage.id;
        const timeLeft = Math.ceil((globalMessage.expiresAt - Date.now()) / 1000);
        addToast(
          `EMERGENCY BROADCAST: Hint challenge available! ${Math.floor(timeLeft / 60)}m ${timeLeft % 60}s remaining.`,
          'broadcast',
          8000
        );
      }
    }
  }, [globalMessage, addToast]);

  const solveProblem = useCallback(async (stageId, problemId, code = '') => {
    setLevelProgress(prev => {
      const stage = prev[stageId];
      if (!stage || stage.solved.includes(problemId)) return prev;
      return { ...prev, [stageId]: { ...stage, solved: [...stage.solved, problemId] } };
    });
  }, []);

  // Called on EVERY submission attempt (pass or fail)
  const recordSubmission = useCallback(async (stageId, problemId, code, status, language = 'python', resultObj = null) => {
    if (!teamId) return;
    
    let calculatedPoints = 0;
    if (status === 'solved') {
      if (stageId === 1) {
        calculatedPoints = 100;
      } else if (resultObj && resultObj.totalHidden > 0) {
        calculatedPoints = Math.round((resultObj.hiddenPassed / resultObj.totalHidden) * 100);
      } else {
        calculatedPoints = 100;
      }
    }

    const { data: result, error } = await supabase.rpc('record_submission', {
      p_team_id: teamId,
      p_stage_id: stageId,
      p_problem_id: problemId,
      p_code: code,
      p_status: status,
      p_language: language,
      p_result: resultObj ? JSON.stringify(resultObj) : null,
      p_points: calculatedPoints,
    });

    if (error) {
      console.error('record_submission error:', error.message);
      // Don't throw — let the UI continue even if DB write fails
      return;
    }

    // result is { attempts: N, status: 'solved'|'unsolved' }
    if (result) {
      setSubmissionCounts(prev => ({
        ...prev,
        [problemId]: result.attempts
      }));
      // Use the DB-authoritative status (handles case where it was already solved)
      status = result.status;
    }

    // Update local saved result
    if (resultObj) {
      setSavedResults(prev => ({ ...prev, [problemId]: resultObj }));
    }
    setSavedCode(prev => ({ ...prev, [problemId]: { code, language } }));

    if (status === 'solved') {
      setLevelProgress(prev => {
        const stage = prev[stageId];
        if (!stage || stage.solved.includes(problemId)) return prev;
        return { ...prev, [stageId]: { ...stage, solved: [...stage.solved, problemId] } };
      });

      if (problemId.startsWith('hint-')) {
          console.log('[HINT AWARD] Awarding hint for team:', teamId);

          // Fetch current values from DB to ensure accuracy
          const { data: teamData, error: fetchErr } = await supabase
            .from('teams')
            .select('hints_available, bonus_score')
            .eq('id', teamId)
            .single();

          if (fetchErr) {
            console.error('[HINT AWARD] Failed to fetch team data:', fetchErr);
            return;
          }

          console.log('[HINT AWARD] Current team data:', teamData);

          const currentAvailable = teamData?.hints_available || 0;
          const currentBonus = teamData?.bonus_score || 0;

          if (currentAvailable < 2) {
            const newTotal = currentAvailable + 1;
            const { data: updateData, error: updateErr } = await supabase
              .from('teams')
              .update({ hints_available: newTotal })
              .eq('id', teamId)
              .select();

            console.log('[HINT AWARD] Update result:', { updateData, updateErr, newTotal });

            if (updateErr) {
              console.error('[HINT AWARD] Failed to award hint:', updateErr);
            } else if (!updateData || updateData.length === 0) {
              console.error('[HINT AWARD] Update returned no rows - teamId may be wrong');
            } else {
              console.log('[HINT AWARD] Successfully awarded hint, new total:', newTotal);
              setHints(prev => ({ ...prev, available: newTotal }));
            }
          } else {
            const finalBonus = currentBonus + 50;
            const { data: updateData, error: updateErr } = await supabase
              .from('teams')
              .update({ bonus_score: finalBonus })
              .eq('id', teamId)
              .select();

            console.log('[HINT AWARD] Bonus update result:', { updateData, updateErr, finalBonus });

            if (updateErr) {
              console.error('[HINT AWARD] Failed to award bonus points:', updateErr);
            } else if (!updateData || updateData.length === 0) {
              console.error('[HINT AWARD] Bonus update returned no rows');
            } else {
              console.log('[HINT AWARD] Successfully awarded bonus points:', finalBonus);
              setHints(prev => ({ ...prev, bonusPoints: finalBonus }));
            }
          }
      }
    }
  }, [teamId]);

  const retractSubmission = useCallback(async (stageId, problemId) => {
    if (!teamId) return false;
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/retract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId, problemId })
      });
      
      if (res.ok) {
        // Update local state to mark it unsolved
        setLevelProgress(prev => {
          const stage = prev[stageId];
          if (!stage) return prev;
          return {
            ...prev,
            [stageId]: {
              ...stage,
              solved: stage.solved.filter(id => id !== problemId)
            }
          };
        });
        return true;
      }
    } catch (err) {
      console.error('Failed to retract submission:', err);
    }
    return false;
  }, [teamId]);

  const getStageWarning = useCallback((stageId) => {
    return null;
  }, []);

  const useHintOnProblem = useCallback(async (problemId, stageId) => {
    const currentOnProblem = problemHints[problemId] || 0;
    if (currentOnProblem >= 1) return;
    if (hints.available <= 0) return;

    setHints(prev => ({ ...prev, available: prev.available - 1 }));
    setProblemHints(prev => ({ ...prev, [problemId]: currentOnProblem + 1 }));

    if (teamId) {
      try {
        const { error: hintErr } = await supabase.rpc('increment_problem_hint', {
          p_team_id: teamId,
          p_problem_id: problemId,
          p_stage_id: stageId
        });
        if (hintErr) throw hintErr;
      } catch (err) {
        console.error('Failed to save hint usage:', err);
        setHints(prev => ({ ...prev, available: prev.available + 1 }));
        setProblemHints(prev => ({ ...prev, [problemId]: currentOnProblem }));
      }
    }
  }, [teamId, hints, problemHints]);

  const hintsRemaining = Math.max(0, hints.available);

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
    setHints({ available: 0, bonusPoints: 0 });
    setEvents([]);
    setDebugVerified({}); 
  }, []);

  return (
    <GameContext.Provider value={{
      currentLevel, setCurrentLevel, levelProgress, solveProblem, isProblemSolved,
      teamId, teamName, hints, hintsRemaining, useHintOnProblem, events,
      totalSolved, totalProblems, resetGame, getStageWarning,
      globalPhase, isGlobalPaused, globalMessage, isGlobalLoaded, isDisqualified,
      submissionCounts, recordSubmission, retractSubmission, problemHints,
      savedResults, savedCode,
      debugVerified, setDebugVerified,
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => useContext(GameContext);