import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../contexts/GameContext';
import { STAGES } from '../data/problems';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Lightbulb, Loader2, AlertTriangle, RotateCcw } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { verifySubmission, executeCode, verifyDebugCase } from '../services/ExecutionManager';

const MAX_SUBMISSIONS_ANALYTIC = 3;
const MAX_SUBMISSIONS_CODE = 3;
const LANG_LABELS = { python: 'Python', cpp: 'C++', c: 'C', java: 'Java' };
const MONACO_LANG = { python: 'python', cpp: 'cpp', c: 'c', java: 'java' };


const DIFF_COLORS = { easy: '#4ade80', medium: '#fbbf24', hard: '#f87171' };

// Renders task markdown text with proper styling
const TaskRenderer = ({ text }) => {
  if (!text) return null;
  const sections = text.split(/\n---\n/).map(s => s.trim());

  return (
    <div className="space-y-6">
      {sections.map((section, si) => {
        const lines = section.split('\n');
        const elements = [];
        let i = 0;

        while (i < lines.length) {
          const line = lines[i];

          // Bold heading: **Something**
          const headingMatch = line.match(/^\*\*(.+?)\*\*$/);
          if (headingMatch) {
            elements.push(
              <h4 key={`${si}-${i}`} className="text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: '#60a5fa' }}>
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#60a5fa' }} />
                {headingMatch[1]}
              </h4>
            );
            i++; continue;
          }

          // Bullet points: • text
          if (line.startsWith('•') || line.startsWith('- ')) {
            const bullets = [];
            while (i < lines.length && (lines[i].startsWith('•') || lines[i].startsWith('- '))) {
              bullets.push(lines[i].replace(/^[•\-]\s*/, ''));
              i++;
            }
            elements.push(
              <ul key={`${si}-b-${i}`} className="space-y-1.5 ml-1">
                {bullets.map((b, bi) => (
                  <li key={bi} className="flex gap-2.5 text-sm" style={{ color: '#a0a8b8' }}>
                    <span style={{ color: '#4a5568' }}>—</span>
                    <span dangerouslySetInnerHTML={{ __html: b.replace(/\*\*(.+?)\*\*/g, '<strong style="color:#eef0f4">$1</strong>') }} />
                  </li>
                ))}
              </ul>
            );
            continue;
          }

          // Numbered list: 1. text
          if (/^\d+\.\s/.test(line)) {
            const items = [];
            while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
              items.push(lines[i].replace(/^\d+\.\s*/, ''));
              i++;
            }
            elements.push(
              <ol key={`${si}-n-${i}`} className="space-y-2 ml-1">
                {items.map((item, ni) => (
                  <li key={ni} className="flex gap-3 text-sm" style={{ color: '#a0a8b8' }}>
                    <span className="text-xs font-bold w-5 h-5 rounded-md flex items-center justify-center shrink-0" style={{ background: 'rgba(90,173,255,0.1)', color: '#5aadff' }}>{ni + 1}</span>
                    <span dangerouslySetInnerHTML={{ __html: item.replace(/\*\*(.+?)\*\*/g, '<strong style="color:#eef0f4">$1</strong>') }} />
                  </li>
                ))}
              </ol>
            );
            continue;
          }

          // Empty line
          if (line.trim() === '') { i++; continue; }

          // Regular paragraph with inline bold
          elements.push(
            <p key={`${si}-${i}`} className="text-sm leading-relaxed" style={{ color: '#a0a8b8' }}
              dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.+?)\*\*/g, '<strong style="color:#eef0f4">$1</strong>') }} />
          );
          i++;
        }

        return (
          <div key={si} className="rounded-xl p-5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            {elements}
          </div>
        );
      })}
    </div>
  );
};

const ProblemView = () => {
  const { stageId, problemId } = useParams();
  const navigate = useNavigate();
  const { isProblemSolved, hintsRemaining, useHintOnProblem, teamId, submissionCounts, recordSubmission, retractSubmission, problemHints, savedResults, savedCode, debugVerified, setDebugVerified, globalMessage, isGlobalLoaded } = useGame();
  const [compiling, setCompiling] = useState(false);
  const [codePerLang, setCodePerLang] = useState({});
  const [fieldValues, setFieldValues] = useState({});
  const [selectedLang, setSelectedLang] = useState('python');
  const [result, setResult] = useState(null);
  const [debugFieldValues, setDebugFieldValues] = useState({});
  const [debugResult, setDebugResult] = useState(null);
  const [debugCompiling, setDebugCompiling] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const submittingRef = useRef(false); // Prevent race condition on rapid clicks

  // Timer for hint broadcast expiration
  useEffect(() => {
    if (problemId && problemId.startsWith('hint-')) {
      const inv = setInterval(() => setCurrentTime(Date.now()), 1000);
      return () => clearInterval(inv);
    }
  }, [problemId]);

  // Kick out if hint broadcast expires
  useEffect(() => {
    if (isGlobalLoaded && problemId && problemId.startsWith('hint-')) {
      const isBroadcastActive = globalMessage?.type === 'HINT' && 
                                globalMessage.id === problemId && 
                                globalMessage.expiresAt > currentTime;
      if (!isBroadcastActive) {
        navigate('/', { replace: true });
      }
    }
  }, [isGlobalLoaded, problemId, globalMessage, currentTime, navigate]);

  const sid = parseInt(stageId, 10);
  const stage = STAGES.find(s => s.id === sid);
  const problem = stage?.problems.find(p => p.id === problemId);

  const isCodeProblem = problem?.verification?.mode === 'judge0';
  const maxSub = isCodeProblem ? MAX_SUBMISSIONS_CODE : MAX_SUBMISSIONS_ANALYTIC;
  const attempts = submissionCounts[problemId] || 0;
  const attemptsLeft = maxSub - attempts;

  const hasCode = problem?.code && typeof problem.code === 'object';
  const hasTemplate = problem?.answerTemplate && typeof problem.answerTemplate === 'object';
  const hasFields = problem?.verification?.fields?.length > 0;

  const hasDebug = problem?.debugVerification?.fields?.length > 0;

  const userEdited = React.useRef(false);
  const answer = hasTemplate ? (codePerLang[selectedLang] ?? problem.answerTemplate[selectedLang] ?? '') : '';
  const setAnswer = (val) => setCodePerLang(prev => ({ ...prev, [selectedLang]: val }));

  // Save code to localStorage on every change
  useEffect(() => {
    if (problemId && userEdited.current) {
      if (isCodeProblem && Object.keys(codePerLang).length > 0) {
        try {
          localStorage.setItem(`code_${problemId}`, JSON.stringify({ codePerLang, selectedLang }));
        } catch (e) { /* localStorage full or unavailable */ }
      } else if (!isCodeProblem && Object.keys(fieldValues).length > 0) {
        try {
          localStorage.setItem(`fields_${problemId}`, JSON.stringify(fieldValues));
        } catch (e) { /* localStorage full or unavailable */ }
      }
    }
  }, [codePerLang, fieldValues, problemId, isCodeProblem, selectedLang]);

  useEffect(() => {
    if (problem) {
      userEdited.current = false;

      // Restore code/fields from DB if available
      const dbCode = savedCode[problemId];
      if (dbCode) {
        if (!isCodeProblem) {
          // Stage 1 analytic problem: code is a JSON string of field values
          try {
            const vals = JSON.parse(dbCode.code);
            setFieldValues(vals);
          } catch(e) { setFieldValues({}); }
        } else {
          setCodePerLang({ [dbCode.language]: dbCode.code });
          setSelectedLang(dbCode.language);
        }
      } else {
        // Try to restore from localStorage as fallback
        try {
          if (isCodeProblem) {
            const stored = localStorage.getItem(`code_${problemId}`);
            if (stored) {
              const { codePerLang: storedCode, selectedLang: storedLang } = JSON.parse(stored);
              if (storedCode && Object.keys(storedCode).length > 0) {
                setCodePerLang(storedCode);
                if (storedLang) setSelectedLang(storedLang);
              }
            } else {
              setCodePerLang({});
            }
          } else {
            const stored = localStorage.getItem(`fields_${problemId}`);
            if (stored) {
              const storedFields = JSON.parse(stored);
              if (storedFields && Object.keys(storedFields).length > 0) {
                setFieldValues(storedFields);
              }
            } else {
              setFieldValues({});
            }
          }
        } catch (e) {
          setCodePerLang({});
          setFieldValues({});
        }
      }

      // Restore result from DB (but for Stage 1, show neutral message - no pass/fail)
      const dbResult = savedResults[problemId];
      if (dbResult && problem.verification?.mode === 'server') {
        // Stage 1: Don't show actual pass/fail, just show it was submitted
        setResult({ status: 'accepted', message: 'Submission accepted' });
      } else {
        setResult(dbResult || null);
      }

      setDebugResult(null);
      setDebugFieldValues({});
    }
  }, [problemId, savedResults, savedCode]);



  if (!stage || !problem) return <div className="flex-1 flex items-center justify-center" style={{ color: '#6a7488' }}>Not found</div>;

  const solved = isProblemSolved(problemId);
  const isHintProblem = problemId?.startsWith('hint-');
  const visibleProblems = stage.problems.filter(p => !p.isHidden);
  const idx = visibleProblems.findIndex(p => p.id === problemId);
  // No prev/next navigation for hint problems (they're not in the visible list)
  const prev = !isHintProblem && idx > 0 ? visibleProblems[idx - 1] : null;
  const next = !isHintProblem && idx >= 0 && idx < visibleProblems.length - 1 ? visibleProblems[idx + 1] : null;
  const isDebugProblem = hasDebug;
  const debugCaseVerified = debugVerified[problemId] || false;
  const canSubmit = !compiling && !solved && attemptsLeft > 0 && (!isDebugProblem || debugCaseVerified);

  const CODE_SIZE_LIMIT = 51200; // 50KB

  const submit = async () => {
    // Double-check with ref to prevent race condition on rapid clicks
    if (!canSubmit || submittingRef.current) return;
    submittingRef.current = true;
    setCompiling(true);
    setResult(null);

    try {
      const verification = problem.verification;

      if (verification && verification.mode === 'server') {
        let submission = {};
        const config = problem.verification.fieldConfig || {};
        for (const field of verification.fields) {
          if (!fieldValues[field] || fieldValues[field].trim() === '') {
            setResult({ status: 'format-error', message: 'Please fill in all fields.' });
            setCompiling(false);
            submittingRef.current = false;
            return;
          }

          const submitKey = verification.submitKeys[field];
          const cfg = config[field] || {};

          if (cfg.type === 'array') {
            const nums = fieldValues[field].split(',').map(v => parseInt(v.trim(), 10));
            if (nums.some(isNaN)) {
              setResult({ status: 'format-error', message: `Invalid input: "${cfg.label || field}" must contain only integers.` });
              setCompiling(false);
              submittingRef.current = false;
              return;
            }
            const MAX_VALUE = 1000000;
            if (nums.some(n => Math.abs(n) > MAX_VALUE)) {
              setResult({ status: 'format-error', message: `Values must be between -${MAX_VALUE.toLocaleString()} and ${MAX_VALUE.toLocaleString()}.` });
              setCompiling(false);
              submittingRef.current = false;
              return;
            }
            submission[submitKey] = nums;
          } else {
            submission[submitKey] = fieldValues[field];
          }
        }

        // Stage 1: Verify silently (for points calculation) but don't show pass/fail to user
        let response = null;
        try {
          response = await verifySubmission(teamId || 'anonymous', problemId, submission);
        } catch (err) {
          // Silently handle verification errors - still accept the submission
          response = { status: 'unknown', message: 'Verification skipped' };
        }
        // Save fieldValues (not submission) so restoration works correctly
        await recordSubmission(sid, problemId, JSON.stringify(fieldValues), 'solved', selectedLang, response);
        // Stage 1: Blind submission - always show "Submission accepted"
        setResult({ status: 'accepted', message: 'Submission accepted' });

      } else if (verification && verification.mode === 'judge0') {
        if (answer.length > CODE_SIZE_LIMIT) {
          setResult({ status: 'error', message: `Code is too large (${Math.round(answer.length / 1024)}KB). Maximum allowed is 50KB.` });
          setCompiling(false);
          return;
        }
        const response = await executeCode(teamId || 'anonymous', problemId, answer, selectedLang);
        setResult(response);
        // 'success' = all tests pass, 'partial' = some tests pass (award partial points)
        const passed = response.status === 'success' || response.status === 'partial';
        await recordSubmission(sid, problemId, answer, passed ? 'solved' : 'unsolved', selectedLang, response);

      } else {
        setResult({ status: 'error', message: 'This problem has no verification mode configured. Contact an admin.' });
      }
    } catch (err) {
      const errResult = {
        status: 'error',
        message: err.message === 'Failed to fetch'
          ? 'Cannot reach the verification server. Check your connection or try again.'
          : `Unexpected error: ${err.message}`,
      };
      setResult(errResult);
    } finally {
      setCompiling(false);
      submittingRef.current = false;
    }
  };

  const hintUsedOnThisProblem = (problemHints[problemId] || 0) > 0;

  const revealHint = () => {
    if (hintUsedOnThisProblem || hintsRemaining <= 0) return;
    useHintOnProblem(problemId, sid);
  };

  const codeValue = hasCode ? (problem.code[selectedLang] || '') : '';
  const codeLineCount = codeValue ? codeValue.split('\n').length : 0;

  // Debug case submit handler (Level 3)
  const submitDebugCase = async () => {
    if (debugCompiling || solved) return;
    setDebugCompiling(true);
    setDebugResult(null);
    try {
      const dvConfig = problem.debugVerification;
      const fields = {};
      for (const field of dvConfig.fields) {
        const cfg = dvConfig.fieldConfig[field] || {};
        const submitKey = dvConfig.submitKeys[field];
        if (cfg.type === 'array') {
          const nums = (debugFieldValues[field] || '').split(',').map(v => parseInt(v.trim(), 10));
          if (nums.some(isNaN)) {
            setDebugResult({ status: 'error', message: `Invalid input for "${cfg.label || field}". All values must be integers.` });
            setDebugCompiling(false);
            return;
          }
          fields[submitKey] = nums;
        } else {
          const val = (debugFieldValues[field] || '').trim();
          if (!val) {
            setDebugResult({ status: 'error', message: `Please fill in "${cfg.label || field}".` });
            setDebugCompiling(false);
            return;
          }
          fields[submitKey] = val;
        }
      }
      const response = await verifyDebugCase(teamId || 'anonymous', problemId, fields, selectedLang);
      setDebugResult(response);
      // Optimistically mark as verified on success
      if (response.status === 'success') {
        setDebugVerified(prev => ({ ...prev, [problemId]: true }));
      }
    } catch (err) {
      setDebugResult({ status: 'error', message: err.message || 'Debug verification failed.' });
    } finally {
      setDebugCompiling(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="w-[90%] max-w-[1400px] mx-auto pt-10 pb-12">

        <button onClick={() => navigate(isHintProblem ? '/' : `/stage/${sid}`)}
          className="flex items-center gap-1.5 text-sm mb-8 transition-colors"
          style={{ color: '#6a7488', background: 'none', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={14} /> {isHintProblem ? 'Back' : stage.name}
        </button>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-2xl font-bold tracking-tight" style={{ color: '#eef0f4' }}>
              {problem.title}
              {solved && <Check size={20} className="inline ml-2" style={{ color: '#4ade80' }} />}
            </h2>
            {problem.difficulty && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md" style={{ background: `${DIFF_COLORS[problem.difficulty]}15`, color: DIFF_COLORS[problem.difficulty], border: `1px solid ${DIFF_COLORS[problem.difficulty]}25` }}>
                {problem.difficulty}
              </span>
            )}
          </div>
          <p className="text-xs" style={{ color: '#6a7488' }}>
            {isHintProblem ? 'Emergency Broadcast Challenge' : `Stage ${sid} · Task ${idx + 1} of ${visibleProblems.length}`}
          </p>
        </div>

        {/* Timer for hint broadcast problems */}
        {problemId?.startsWith('hint-') && globalMessage?.type === 'HINT' && globalMessage.id === problemId && globalMessage.expiresAt > currentTime && (() => {
          const timeLeft = Math.max(0, Math.floor((globalMessage.expiresAt - currentTime) / 1000));
          const mins = Math.floor(timeLeft / 60);
          const secs = timeLeft % 60;
          const progressPct = Math.max(0, (globalMessage.expiresAt - currentTime) / (5 * 60 * 1000)) * 100;

          return (
            <div className="mb-6 p-4 rounded-xl flex items-center justify-between gap-4"
              style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)' }}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.15)' }}>
                  <AlertTriangle size={16} style={{ color: timeLeft < 60 ? '#f87171' : '#8b5cf6' }} />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#8b5cf6' }}>
                    Emergency Broadcast
                  </p>
                  <p className="text-xs" style={{ color: '#a0a8b8' }}>Solve to earn a hint token</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-32 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)' }}>
                  <div className="h-full rounded-full transition-all duration-1000" style={{ background: timeLeft < 60 ? '#f87171' : '#8b5cf6', width: `${progressPct}%` }} />
                </div>
                <span className="text-lg font-mono font-bold tabular-nums" style={{ color: timeLeft < 60 ? '#f87171' : '#eef0f4' }}>
                  {mins}:{secs.toString().padStart(2, '0')}
                </span>
              </div>
            </div>
          );
        })()}

        <div className="rounded-xl p-5 mb-6" style={{ background: 'rgba(90,173,255,0.04)', borderLeft: '3px solid rgba(90,173,255,0.4)' }}>
          <p className="text-sm leading-relaxed italic" style={{ color: '#8a94a8' }}>
            {problem.story}
          </p>
        </div>

        <div className="mb-8">
          <TaskRenderer text={problem.task} />
        </div>

        {/* Hint */}
        {!solved && (
          <div className="mb-6">
            {!hintUsedOnThisProblem ? (
              <button onClick={revealHint} disabled={hintsRemaining <= 0}
                className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg transition-colors"
                style={{
                  background: hintsRemaining > 0 ? 'rgba(251,191,36,0.08)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${hintsRemaining > 0 ? 'rgba(251,191,36,0.2)' : 'rgba(255,255,255,0.1)'}`,
                  color: hintsRemaining > 0 ? '#fbbf24' : '#6a7488',
                  cursor: hintsRemaining > 0 ? 'pointer' : 'not-allowed',
                  opacity: hintsRemaining > 0 ? 1 : 0.6,
                }}>
                <Lightbulb size={14} /> {hintsRemaining > 0 ? `Use a hint (${hintsRemaining} left)` : 'No hints available'}
              </button>
            ) : (
              <div className="text-sm px-4 py-3 rounded-lg" style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.15)', color: '#fbbf24' }}>
                💡 {problem.hint}
              </div>
            )}
          </div>
        )}

        {/* Show hint permanently if already used (even after solving) */}
        {solved && hintUsedOnThisProblem && (
          <div className="mb-6">
            <div className="text-sm px-4 py-3 rounded-lg" style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.15)', color: '#fbbf24' }}>
              💡 {problem.hint}
            </div>
          </div>
        )}

        {/* For non-code problems (Stage 1 analytic): show code ABOVE answer fields */}
        {hasCode && !isCodeProblem && (() => {
          const codeValue = problem.code?.[selectedLang] || '';
          const codeLineCount = codeValue.split('\n').length;
          return (
            <>
              {/* Language Tabs */}
              <div className="flex rounded-t-lg overflow-hidden mb-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)' }}>
                {['python', 'cpp', 'c', 'java'].map(lang => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLang(lang)}
                    style={{
                      padding: '10px 20px',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      border: 'none',
                      borderBottom: selectedLang === lang ? '2px solid #3b82f6' : '2px solid transparent',
                      background: selectedLang === lang ? 'rgba(255,255,255,0.05)' : 'transparent',
                      color: selectedLang === lang ? '#60a5fa' : 'rgba(255,255,255,0.35)',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    {LANG_LABELS[lang]}
                  </button>
                ))}
              </div>
              {/* Code Block */}
              <div className="rounded-xl overflow-hidden mb-6" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ background: 'rgba(0,0,0,0.4)' }}>
                  <Editor
                    key={`code-${selectedLang}-${problemId}`}
                    height={`${Math.max(140, codeLineCount * 20 + 40)}px`}
                    language={MONACO_LANG[selectedLang]}
                    theme="vs-dark"
                    value={codeValue}
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      fontSize: 13,
                      fontFamily: 'JetBrains Mono, monospace',
                      padding: { top: 16, bottom: 16 },
                      lineNumbersMinChars: 3,
                      overviewRulerLanes: 0,
                      hideCursorInOverviewRuler: true,
                      scrollbar: { vertical: 'hidden', horizontal: 'hidden' },
                      domReadOnly: true,
                      cursorStyle: 'line-thin',
                    }}
                  />
                </div>
              </div>
            </>
          );
        })()}

        {/* Analytic Fields (for server verification) */}
        {hasFields && (() => {
          const config = problem.verification.fieldConfig || {};
          const fields = problem.verification.fields;

          // Group fields: array/text + following selects into one visual group
          const groups = [];
          let i = 0;
          while (i < fields.length) {
            const f = fields[i];
            const cfg = config[f] || {};
            if (cfg.type === 'array' || cfg.type === 'text') {
              const group = [f];
              i++;
              // Consume all following selects into this group
              while (i < fields.length && (config[fields[i]] || {}).type === 'select') {
                group.push(fields[i]);
                i++;
              }
              groups.push(group);
            } else {
              groups.push([f]);
              i++;
            }
          }

          return (
            <div className="mb-6 border rounded-xl p-5 space-y-5" style={{ background: 'rgba(0,0,0,0.2)', borderColor: 'rgba(255,255,255,0.1)' }}>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium tracking-wider uppercase" style={{ color: '#60a5fa' }}>Your Answer</h3>
                {!solved && (
                  <button
                    onClick={() => { setFieldValues({}); userEdited.current = true; }}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#6a7488',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(248,113,113,0.1)'; e.currentTarget.style.borderColor = 'rgba(248,113,113,0.2)'; e.currentTarget.style.color = '#f87171'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#6a7488'; }}
                  >
                    <RotateCcw size={12} /> Reset
                  </button>
                )}
              </div>
              {groups.map((group, gi) => (
                <div key={gi} className="space-y-3">
                  {group.map(field => {
                    const cfg = config[field] || {};
                    const label = cfg.label || field.replace(/_/g, ' ');

                    if (cfg.type === 'array') {
                      const size = cfg.size || 5;
                      const vals = (fieldValues[field] || '').split(',').map(v => v.trim());
                      while (vals.length < size) vals.push('');
                      return (
                        <div key={field}>
                          <label className="text-[11px] uppercase tracking-wider font-medium block mb-2" style={{ color: 'rgba(255,255,255,0.45)' }}>
                            {label} <span className="normal-case" style={{ color: '#4a5468' }}>— array of {size} integers</span>
                          </label>
                          <div className="inline-flex items-center gap-1">
                            <span className="text-lg" style={{ color: '#7a8498', fontFamily: 'JetBrains Mono, monospace' }}>[</span>
                            {Array.from({ length: size }).map((_, idx) => (
                              <React.Fragment key={idx}>
                                <input
                                  type="text"
                                  value={vals[idx] || ''}
                                  onChange={e => {
                                    userEdited.current = true;
                                    const newVals = [...vals];
                                    newVals[idx] = e.target.value;
                                    setFieldValues({ ...fieldValues, [field]: newVals.join(', ') });
                                  }}
                                  style={{
                                    width: '48px',
                                    background: '#0d1117',
                                    border: '1px solid rgba(255,255,255,0.3)',
                                    boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.3)',
                                    borderRadius: '6px',
                                    padding: '8px 4px',
                                    fontSize: '14px',
                                    color: '#4ade80',
                                    fontFamily: 'JetBrains Mono, monospace',
                                    outline: 'none',
                                    textAlign: 'center',
                                  }}
                                  disabled={solved}
                                />
                                {idx < size - 1 && <span style={{ color: '#4a5468', fontSize: '12px' }}>,</span>}
                              </React.Fragment>
                            ))}
                            <span className="text-lg" style={{ color: '#7a8498', fontFamily: 'JetBrains Mono, monospace' }}>]</span>
                          </div>
                        </div>
                      );
                    }

                    if (cfg.type === 'select') {
                      return (
                        <div key={field}>
                          <label className="text-[11px] uppercase tracking-wider font-medium block mb-2" style={{ color: 'rgba(255,255,255,0.45)' }}>{label}</label>
                          <select
                            value={fieldValues[field] || ''}
                            onChange={e => { userEdited.current = true; setFieldValues({ ...fieldValues, [field]: e.target.value }); }}
                            disabled={solved}
                            style={{
                              maxWidth: '280px',
                              width: '100%',
                              background: '#0d1117',
                              border: '1px solid rgba(255,255,255,0.12)',
                              borderRadius: '8px',
                              padding: '10px 14px',
                              fontSize: '14px',
                              color: fieldValues[field] ? '#60a5fa' : '#6a7488',
                              fontFamily: 'JetBrains Mono, monospace',
                              outline: 'none',
                              cursor: 'pointer',
                              colorScheme: 'dark',
                            }}
                          >
                            <option value="" disabled>Select {(cfg.label || 'option').toLowerCase()}...</option>
                            {(cfg.options || []).map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </div>
                      );
                    }

                    // Default: text input
                    return (
                      <div key={field}>
                        <label className="text-[11px] uppercase tracking-wider font-medium block mb-2" style={{ color: 'rgba(255,255,255,0.45)' }}>{label}</label>
                        <input
                          type="text"
                          value={fieldValues[field] || ''}
                          onChange={e => { userEdited.current = true; setFieldValues({ ...fieldValues, [field]: e.target.value }); }}
                          style={{
                            width: '100%',
                            background: '#0d1117',
                            border: '1px solid rgba(255,255,255,0.3)',
                            boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.3)',
                            borderRadius: '8px',
                            padding: '10px 14px',
                            fontSize: '14px',
                            color: '#4ade80',
                            fontFamily: 'JetBrains Mono, monospace',
                            outline: 'none',
                          }}
                          placeholder={cfg.placeholder || ''}
                          disabled={solved}
                        />
                      </div>
                    );
                  })}
                  {gi < groups.length - 1 && <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', margin: '8px 0' }} />}
                </div>
              ))}
            </div>
          );
        })()}

        {/* Language Tabs — only for code problems or Stage 3 (not rendered above for Stage 1) */}
        {(hasCode || hasTemplate) && (isCodeProblem || !hasFields) && (
          <div className="flex rounded-t-lg overflow-hidden mb-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)' }}>
            {['python', 'cpp', 'c', 'java'].map(lang => (
              <button
                key={lang}
                onClick={() => setSelectedLang(lang)}
                style={{
                  padding: '10px 20px',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  border: 'none',
                  borderBottom: selectedLang === lang ? '2px solid #3b82f6' : '2px solid transparent',
                  background: selectedLang === lang ? 'rgba(255,255,255,0.05)' : 'transparent',
                  color: selectedLang === lang ? '#60a5fa' : 'rgba(255,255,255,0.35)',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {LANG_LABELS[lang]}
              </button>
            ))}
          </div>
        )}

        {/* Read-only Reference Code (Level 3 "Buggy Code") — only for code/debug problems, not Stage 1 */}
        {hasCode && (isCodeProblem || !hasFields) && (
          <div className="rounded-xl overflow-hidden mb-6" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
            {hasDebug && (
              <div className="px-4 py-2" style={{ background: 'rgba(0,0,0,0.35)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <span className="font-mono text-xs" style={{ color: '#f87171' }}>🔍 Buggy Algorithm</span>
              </div>
            )}
            <div style={{ background: 'rgba(0,0,0,0.4)' }}>
              <Editor
                key={`code-${selectedLang}-${problemId}`}
                height={`${Math.max(140, codeLineCount * 20 + 40)}px`}
                language={MONACO_LANG[selectedLang]}
                theme="vs-dark"
                value={codeValue}
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  fontSize: 13,
                  fontFamily: 'JetBrains Mono, monospace',
                  padding: { top: 16, bottom: 16 },
                  lineNumbersMinChars: 3,
                  overviewRulerLanes: 0,
                  hideCursorInOverviewRuler: true,
                  scrollbar: { vertical: 'hidden', horizontal: 'hidden' },
                  domReadOnly: true,
                  cursorStyle: 'line-thin',
                }}
              />
            </div>
          </div>
        )}

        {/* Debug Fields (Level 3 - Find Failing Test Case) */}
        {hasDebug && (() => {
          const dvConfig = problem.debugVerification;
          const dvFieldConfig = dvConfig.fieldConfig || {};
          return (
            <div className="mb-6 border rounded-xl p-5 space-y-4" style={{ background: 'rgba(0,0,0,0.2)', borderColor: 'rgba(248,113,113,0.15)' }}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-medium tracking-wider uppercase flex items-center gap-2" style={{ color: '#f87171' }}>
                    <span className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold" style={{ background: 'rgba(248,113,113,0.15)', border: '1px solid rgba(248,113,113,0.25)' }}>A</span>
                    Find a Failing Test Case
                  </h3>
                  <p className="text-xs mt-1" style={{ color: '#8a94a8' }}>Provide an input that makes the buggy algorithm produce a <strong style={{ color: '#eef0f4' }}>wrong answer</strong>.</p>
                  {dvConfig.description && (
                    <p className="text-[11px] mt-2 px-2 py-1.5 rounded" style={{ color: '#a0a8b8', background: 'rgba(90,173,255,0.08)', border: '1px solid rgba(90,173,255,0.15)' }}>{dvConfig.description}</p>
                  )}
                </div>
                {!solved && (
                  <button
                    onClick={() => setDebugFieldValues({})}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all shrink-0"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#6a7488',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(248,113,113,0.1)'; e.currentTarget.style.borderColor = 'rgba(248,113,113,0.2)'; e.currentTarget.style.color = '#f87171'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#6a7488'; }}
                  >
                    <RotateCcw size={12} /> Reset
                  </button>
                )}
              </div>
              {dvConfig.fields.map(field => {
                const cfg = dvFieldConfig[field] || {};
                const label = cfg.label || field.replace(/_/g, ' ');
                if (cfg.type === 'array') {
                  const size = cfg.size || 3;
                  const vals = (debugFieldValues[field] || '').split(',').map(v => v.trim());
                  while (vals.length < size) vals.push('');
                  return (
                    <div key={field}>
                      <label className="text-[11px] uppercase tracking-wider font-medium block mb-2" style={{ color: 'rgba(255,255,255,0.45)' }}>
                        {label} <span className="normal-case" style={{ color: '#6a7488' }}>— {size} values</span>
                      </label>
                      <div className="inline-flex items-center gap-1">
                        <span className="text-lg" style={{ color: '#7a8498', fontFamily: 'JetBrains Mono, monospace' }}>[</span>
                        {Array.from({ length: size }).map((_, idx) => (
                          <React.Fragment key={idx}>
                            <input
                              type="text" value={vals[idx] || ''}
                              onChange={e => {
                                const newVals = [...vals]; newVals[idx] = e.target.value;
                                setDebugFieldValues({ ...debugFieldValues, [field]: newVals.join(', ') });
                              }}
                              style={{ width: '48px', background: '#0d1117', border: '1px solid rgba(248,113,113,0.4)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.3)', borderRadius: '6px', padding: '8px 4px', fontSize: '14px', color: '#f87171', fontFamily: 'JetBrains Mono, monospace', outline: 'none', textAlign: 'center' }}
                              disabled={solved}
                            />
                            {idx < size - 1 && <span style={{ color: '#7a8498', fontSize: '12px' }}>,</span>}
                          </React.Fragment>
                        ))}
                        <span className="text-lg" style={{ color: '#7a8498', fontFamily: 'JetBrains Mono, monospace' }}>]</span>
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={field}>
                    <label className="text-[11px] uppercase tracking-wider font-medium block mb-2" style={{ color: 'rgba(255,255,255,0.45)' }}>{label}</label>
                    <input type="text" value={debugFieldValues[field] || ''}
                      onChange={e => setDebugFieldValues({ ...debugFieldValues, [field]: e.target.value })}
                      style={{ width: '140px', background: '#0d1117', border: '1px solid rgba(248,113,113,0.4)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.3)', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', color: '#f87171', fontFamily: 'JetBrains Mono, monospace', outline: 'none' }}
                      placeholder={cfg.placeholder || ''} disabled={solved} />
                  </div>
                );
              })}
              <button onClick={submitDebugCase} disabled={debugCompiling || solved}
                className="flex items-center gap-2 text-sm font-medium px-5 py-2 rounded-lg transition-all"
                style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.25)', color: '#f87171', cursor: debugCompiling || solved ? 'default' : 'pointer', opacity: debugCompiling || solved ? 0.5 : 1 }}>
                {debugCompiling ? (<><Loader2 size={14} className="animate-spin" /> Checking...</>) : 'Verify Test Case'}
              </button>
              {debugResult && (
                <div className="px-4 py-3 rounded-lg text-sm" style={{ background: debugResult.status === 'success' ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)', border: `1px solid ${debugResult.status === 'success' ? 'rgba(74,222,128,0.2)' : 'rgba(248,113,113,0.2)'}`, color: debugResult.status === 'success' ? '#4ade80' : '#f87171' }}>
                  <span className="font-medium">{debugResult.status === 'success' ? '✓ VALID' : '✗ INVALID'}</span>
                  <span style={{ color: debugResult.status === 'success' ? '#86efac' : '#fca5a5' }}>{' — '}{debugResult.message}</span>
                </div>
              )}
            </div>
          );
        })()}

        {/* Editable Answer Editor */}
        {hasTemplate && (
          <div className="rounded-xl overflow-hidden mb-6" style={{ border: '1px solid rgba(74,222,128,0.15)' }}>
            <div className="flex items-center justify-between px-4 py-2" style={{ background: 'rgba(0,0,0,0.35)', borderBottom: '1px solid rgba(74,222,128,0.1)' }}>
              <span className="font-mono text-xs flex items-center gap-2" style={{ color: '#4ade80' }}>
                {hasDebug && (
                  <span className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold" style={{ background: 'rgba(74,222,128,0.15)', border: '1px solid rgba(74,222,128,0.25)' }}>B</span>
                )}
                {hasDebug ? 'Fix the Algorithm' : 'Your Solution'}
              </span>
              <div className="flex items-center gap-3">
                {!solved && (
                  <button
                    onClick={() => {
                      if (window.confirm('Reset code to the original template?')) {
                        setCodePerLang(prev => ({ ...prev, [selectedLang]: problem.answerTemplate[selectedLang] || '' }));
                        userEdited.current = true;
                      }
                    }}
                    className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#6a7488',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(248,113,113,0.1)'; e.currentTarget.style.borderColor = 'rgba(248,113,113,0.2)'; e.currentTarget.style.color = '#f87171'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#6a7488'; }}
                  >
                    <RotateCcw size={11} /> Reset
                  </button>
                )}
                {!solved && (
                  <span className="text-[10px] uppercase tracking-widest font-bold" style={{ color: attemptsLeft <= 1 ? '#f87171' : '#6a7488' }}>
                    {attemptsLeft} attempt{attemptsLeft !== 1 ? 's' : ''} left
                  </span>
                )}
              </div>
            </div>
            <div style={{ height: '300px', background: 'rgba(0,0,0,0.4)' }}>
              <Editor
                key={`answer-${selectedLang}-${problemId}`}
                height="100%"
                language={MONACO_LANG[selectedLang]}
                theme="vs-dark"
                value={answer}
                onChange={(val) => { userEdited.current = true; setAnswer(val); }}
                options={{
                  readOnly: solved,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  fontSize: 13,
                  fontFamily: 'JetBrains Mono, monospace',
                  padding: { top: 16, bottom: 16 },
                  lineNumbersMinChars: 3,
                  overviewRulerLanes: 0,
                  hideCursorInOverviewRuler: true,
                  scrollbar: { vertical: 'auto', horizontal: 'auto' },
                }}
              />
            </div>
          </div>
        )}

        {/* Debug Problem Requirement Checklist (Stage 3) */}
        {isDebugProblem && !solved && (
          <div className="mb-4 p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: '#8a94a8' }}>Requirements to solve</p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold shrink-0"
                  style={{
                    background: debugCaseVerified ? 'rgba(74,222,128,0.15)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${debugCaseVerified ? 'rgba(74,222,128,0.25)' : 'rgba(255,255,255,0.1)'}`,
                    color: debugCaseVerified ? '#4ade80' : '#4a5468',
                  }}>
                  {debugCaseVerified ? '✓' : 'A'}
                </div>
                <span style={{ color: debugCaseVerified ? '#4ade80' : '#8a94a8' }}>
                  Find a failing test case {debugCaseVerified && '— verified'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold shrink-0"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: debugCaseVerified ? '#8a94a8' : '#4a5468',
                  }}>
                  B
                </div>
                <span style={{ color: debugCaseVerified ? '#8a94a8' : '#4a5468' }}>
                  Submit corrected code that passes all test cases
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button Row */}
        {(hasTemplate || hasFields) && (
          <div className="flex items-center justify-between mb-6">
            <div />
            <div className="flex gap-2">
              {solved && !problemId?.startsWith('hint-') && (
                <button onClick={async () => {
                  if (attemptsLeft <= 0) {
                    if (!window.confirm("You have 0 attempts left. If you retract this submission, you will NOT be able to submit again and this problem will remain unsolved! Are you sure?")) return;
                  } else {
                    if (!window.confirm("Are you sure you want to retract your submission? You will need to submit again.")) return;
                  }
                  await retractSubmission(sid, problemId);
                  setResult(null);
                }}
                className="flex items-center gap-2 text-sm font-medium px-4 py-2.5 rounded-lg transition-all duration-200"
                style={{
                  background: 'rgba(248,113,113,0.1)',
                  border: '1px solid rgba(248,113,113,0.25)',
                  color: '#f87171',
                }}>
                  Retract Submission
                </button>
              )}
              <button onClick={submit} disabled={!canSubmit}
              className="flex items-center gap-2 text-sm font-medium px-6 py-2.5 rounded-lg transition-all duration-200"
              style={{
                background: solved ? 'rgba(74,222,128,0.08)' : 'rgba(74,222,128,0.1)',
                border: `1px solid ${solved ? 'rgba(74,222,128,0.15)' : 'rgba(74,222,128,0.25)'}`,
                color: '#4ade80',
                cursor: canSubmit ? 'pointer' : 'default',
                opacity: canSubmit ? 1 : 0.5,
              }}>
              {compiling ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Verifying...
                </>
              ) : solved ? (isCodeProblem ? '✓ Solved' : '✓ Submitted')
                : isDebugProblem && !debugCaseVerified ? 'Find Failing Case First'
                : `Submit (${attemptsLeft} left)`}
              </button>
            </div>
          </div>
        )}

        {/* Verification Result */}
        {result && (
          <div
            className="mb-4 px-4 py-3 rounded-lg text-sm leading-relaxed flex items-start gap-3"
            style={{
              background: result.status === 'success' || result.status === 'accepted' ? 'rgba(74,222,128,0.08)'
                : result.status === 'submitted' ? 'rgba(90,173,255,0.08)'
                : result.status === 'format-error' ? 'rgba(251,191,36,0.08)'
                : 'rgba(248,113,113,0.08)',
              border: `1px solid ${result.status === 'success' || result.status === 'accepted' ? 'rgba(74,222,128,0.2)'
                : result.status === 'submitted' ? 'rgba(90,173,255,0.2)'
                : result.status === 'format-error' ? 'rgba(251,191,36,0.2)'
                : 'rgba(248,113,113,0.2)'}`,
              color: result.status === 'success' || result.status === 'accepted' ? '#4ade80'
                : result.status === 'submitted' ? '#5aadff'
                : result.status === 'format-error' ? '#fbbf24'
                : '#f87171',
            }}
          >
            <div className="shrink-0 mt-0.5">
              {result.status === 'success' || result.status === 'accepted' ? <Check size={16} />
                : result.status === 'submitted' ? <Check size={16} />
                : <AlertTriangle size={16} />}
            </div>
            <div>
              {(result.status === 'accepted' || result.status === 'format-error') ? (
                <span className={result.status === 'accepted' ? 'font-medium' : ''}>{result.message}</span>
              ) : (
                <>
                  <span className="font-medium">
                    {result.status === 'success' ? 'VERIFIED'
                      : result.status === 'submitted' ? 'RECORDED'
                      : 'REJECTED'}
                  </span>
                  <span style={{ color: result.status === 'success' ? '#86efac'
                    : result.status === 'submitted' ? '#93c5fd'
                    : '#fca5a5' }}>
                    {' — '}{result.message}
                  </span>
                </>
              )}
            </div>
          </div>
        )}

        {/* ──── Unified Test Cases Panel (always visible for judge0 problems) ──── */}
        {isCodeProblem && problem.visibleTestCases && problem.visibleTestCases.length > 0 && (() => {
          // Build a merged view: if we have results, overlay pass/fail onto visible test cases
          const visibleResults = result?.results?.filter(r => r.visible) || [];
          const hasResults = visibleResults.length > 0;

          // Helper to format inputs into key-value pairs
          const formatTestCaseInput = (problemId, rawInput) => {
            const lines = (rawInput || '').trim().split('\n');
            if (lines.length === 0) return rawInput;

            try {
              if (problemId === 'hint-1') {
                return (
                  <div>
                    <span style={{color: '#8a94a8'}}>numRows = </span><span style={{color: '#eef0f4'}}>{lines[0]}</span>
                  </div>
                );
              }
              if (problemId === 'hint-2') {
                return (
                  <div>
                    <span style={{color: '#8a94a8'}}>n = </span><span style={{color: '#eef0f4'}}>{lines[0]}</span>
                  </div>
                );
              }
              if (problemId === '2-1') {
                return (
                  <div>
                    <span style={{color: '#8a94a8'}}>n = </span><span style={{color: '#eef0f4'}}>{lines[0]}</span><br/>
                    <span style={{color: '#8a94a8'}}>readings = </span><span style={{color: '#eef0f4'}}>[{lines[1]?.split(' ').join(', ')}]</span>
                  </div>
                );
              }
              if (problemId === '2-2') {
                const head = lines[0].split(' ');
                return (
                  <div>
                    <span style={{color: '#8a94a8'}}>n = </span><span style={{color: '#eef0f4'}}>{head[0]}</span>, <span style={{color: '#8a94a8'}}>k = </span><span style={{color: '#eef0f4'}}>{head[1]}</span><br/>
                    <span style={{color: '#8a94a8'}}>debris = </span><span style={{color: '#eef0f4'}}>[{lines[1]?.split(' ').join(', ')}]</span>
                  </div>
                );
              }
              if (problemId === '2-3') {
                const head = lines[0].split(' ');
                const edges = lines.slice(1).map(l => l.split(' ').join(', '));
                return (
                  <div>
                    <span style={{color: '#8a94a8'}}>n = </span><span style={{color: '#eef0f4'}}>{head[0]}</span>, <span style={{color: '#8a94a8'}}>m = </span><span style={{color: '#eef0f4'}}>{head[1]}</span><br/>
                    <span style={{color: '#8a94a8'}}>links = </span><span style={{color: '#eef0f4'}}>[{edges.map(e => `[${e}]`).join(', ')}]</span>
                  </div>
                );
              }
              if (problemId === '3-1') {
                const head = lines[0].split(' ');
                return (
                  <div>
                    <span style={{color: '#8a94a8'}}>n = </span><span style={{color: '#eef0f4'}}>{head[0]}</span>, <span style={{color: '#8a94a8'}}>capacity = </span><span style={{color: '#eef0f4'}}>{head[1]}</span><br/>
                    <span style={{color: '#8a94a8'}}>weights = </span><span style={{color: '#eef0f4'}}>[{lines[1]?.split(' ').join(', ')}]</span><br/>
                    <span style={{color: '#8a94a8'}}>values = </span><span style={{color: '#eef0f4'}}>[{lines[2]?.split(' ').join(', ')}]</span>
                  </div>
                );
              }
              if (problemId === '3-2') {
                const head = lines[0].split(' ');
                const edges = lines.slice(1).map(l => l.split(' ').join(', '));
                return (
                  <div>
                    <span style={{color: '#8a94a8'}}>n = </span><span style={{color: '#eef0f4'}}>{head[0]}</span>, <span style={{color: '#8a94a8'}}>m = </span><span style={{color: '#eef0f4'}}>{head[1]}</span>, <span style={{color: '#8a94a8'}}>source = </span><span style={{color: '#eef0f4'}}>{head[2]}</span><br/>
                    <span style={{color: '#8a94a8'}}>edges = </span><span style={{color: '#eef0f4'}}>[{edges.map(e => `[${e}]`).join(', ')}]</span>
                  </div>
                );
              }
            } catch(e) {}
            return <div className="whitespace-pre-wrap">{rawInput}</div>;
          };

          return (
            <div className="mb-6 rounded-xl overflow-hidden" style={{ border: `1px solid ${hasResults ? 'rgba(255,255,255,0.08)' : 'rgba(90,173,255,0.1)'}` }}>
              <div className="px-4 py-2.5 flex items-center justify-between" style={{ background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#8a94a8' }}>
                  {hasResults ? 'Test Results' : 'Sample Test Cases'}
                </span>
              </div>
              <div className="divide-y max-h-[500px] overflow-y-auto" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                {/* For hint problems: if visible passed but hidden failed, show ONLY the failing hidden case */}
                {problemId?.startsWith('hint-') && result?.revealedHiddenCase ? (
                  <div className="px-4 py-3" style={{ background: 'rgba(248,113,113,0.05)', borderLeft: '2px solid rgba(248,113,113,0.4)' }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold" style={{ color: '#f87171' }}>
                        ✗ Failed Test Case
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 text-xs font-mono sm:grid-cols-3">
                      <div>
                        <div className="mb-0.5" style={{ color: '#6a7488', fontFamily: 'Inter, sans-serif', fontSize: '10px' }}>INPUT</div>
                        <div className="px-2 py-1.5 rounded" style={{ background: 'rgba(0,0,0,0.3)', color: '#a0a8b8', lineHeight: '1.6' }}>
                          {formatTestCaseInput(problemId, result.revealedHiddenCase.input)}
                        </div>
                      </div>
                      <div>
                        <div className="mb-0.5" style={{ color: '#6a7488', fontFamily: 'Inter, sans-serif', fontSize: '10px' }}>EXPECTED</div>
                        <div className="px-2 py-1.5 rounded" style={{ background: 'rgba(0,0,0,0.3)', color: '#a0a8b8' }}>{result.revealedHiddenCase.expectedOutput}</div>
                      </div>
                      <div>
                        <div className="mb-0.5" style={{ color: '#6a7488', fontFamily: 'Inter, sans-serif', fontSize: '10px' }}>YOUR OUTPUT</div>
                        <div className="px-2 py-1.5 rounded" style={{ background: 'rgba(0,0,0,0.3)', color: '#f87171' }}>
                          {result.revealedHiddenCase.actualOutput || result.revealedHiddenCase.error || '(empty)'}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Normal display: show all visible test cases (for non-hint problems, or hint problems where visible failed/all passed) */
                  problem.visibleTestCases.map((tc, i) => {
                    const tcResult = visibleResults[i]; // may be undefined pre-submission
                    const statusColor = tcResult ? (tcResult.passed ? '#4ade80' : '#f87171') : '#5aadff';
                    const statusIcon = tcResult ? (tcResult.passed ? '✓' : '✗') : '○';
                    const leftBorder = tcResult ? (tcResult.passed ? '2px solid rgba(74,222,128,0.4)' : '2px solid rgba(248,113,113,0.4)') : '2px solid transparent';

                    return (
                      <div key={`tc-${i}`} className="px-4 py-3" style={{ background: 'rgba(0,0,0,0.2)', borderLeft: leftBorder }}>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-bold" style={{ color: statusColor }}>
                            {statusIcon} Test {i + 1}
                          </span>

                          {tcResult?.time && <span className="text-[10px]" style={{ color: '#6a7488' }}>{tcResult.time}</span>}
                        </div>
                        <div className={`grid grid-cols-1 gap-2 text-xs font-mono ${tcResult ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                          <div>
                            <div className="mb-0.5" style={{ color: '#6a7488', fontFamily: 'Inter, sans-serif', fontSize: '10px' }}>INPUT</div>
                            <div className="px-2 py-1.5 rounded" style={{ background: 'rgba(0,0,0,0.3)', color: '#a0a8b8', lineHeight: '1.6' }}>
                              {formatTestCaseInput(problemId, tc.input)}
                            </div>
                          </div>
                          <div>
                            <div className="mb-0.5" style={{ color: '#6a7488', fontFamily: 'Inter, sans-serif', fontSize: '10px' }}>EXPECTED</div>
                            <div className="px-2 py-1.5 rounded" style={{ background: 'rgba(0,0,0,0.3)', color: '#a0a8b8' }}>{tc.expectedOutput}</div>
                          </div>
                          {tcResult && (
                            <div>
                              <div className="mb-0.5" style={{ color: '#6a7488', fontFamily: 'Inter, sans-serif', fontSize: '10px' }}>YOUR OUTPUT</div>
                              <div className="px-2 py-1.5 rounded" style={{ background: 'rgba(0,0,0,0.3)', color: tcResult.passed ? '#4ade80' : '#f87171' }}>
                                {typeof tcResult.actualOutput === 'string' ? (tcResult.actualOutput || '(empty)') : (tcResult.error || '(empty)')}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}

                {/* For non-hint problems: also show revealed hidden case if it exists */}
                {!problemId?.startsWith('hint-') && result?.revealedHiddenCase && (
                  <div className="px-4 py-3" style={{ background: 'rgba(248,113,113,0.05)', borderLeft: '2px solid rgba(248,113,113,0.4)' }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold" style={{ color: '#f87171' }}>
                        ✗ Failed Test Case
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 text-xs font-mono sm:grid-cols-3">
                      <div>
                        <div className="mb-0.5" style={{ color: '#6a7488', fontFamily: 'Inter, sans-serif', fontSize: '10px' }}>INPUT</div>
                        <div className="px-2 py-1.5 rounded" style={{ background: 'rgba(0,0,0,0.3)', color: '#a0a8b8', lineHeight: '1.6' }}>
                          {formatTestCaseInput(problemId, result.revealedHiddenCase.input)}
                        </div>
                      </div>
                      <div>
                        <div className="mb-0.5" style={{ color: '#6a7488', fontFamily: 'Inter, sans-serif', fontSize: '10px' }}>EXPECTED</div>
                        <div className="px-2 py-1.5 rounded" style={{ background: 'rgba(0,0,0,0.3)', color: '#a0a8b8' }}>{result.revealedHiddenCase.expectedOutput}</div>
                      </div>
                      <div>
                        <div className="mb-0.5" style={{ color: '#6a7488', fontFamily: 'Inter, sans-serif', fontSize: '10px' }}>YOUR OUTPUT</div>
                        <div className="px-2 py-1.5 rounded" style={{ background: 'rgba(0,0,0,0.3)', color: '#f87171' }}>
                          {result.revealedHiddenCase.actualOutput || result.revealedHiddenCase.error || '(empty)'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          );
        })()}

        {/* Out of attempts warning */}
        {!solved && attemptsLeft <= 0 && (
          <div className="mb-6 px-4 py-3 rounded-lg text-sm flex items-center gap-2"
            style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171' }}>
            <AlertTriangle size={16} /> No attempts remaining for this problem.
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {prev && (
              <button onClick={() => navigate(`/stage/${sid}/problem/${prev.id}`)}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors"
                style={{ color: '#6a7488', background: 'none', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer' }}>
                <ChevronLeft size={14} /> Prev
              </button>
            )}
            {next && (
              <button onClick={() => navigate(`/stage/${sid}/problem/${next.id}`)}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors"
                style={{ color: '#6a7488', background: 'none', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer' }}>
                Next <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemView;
