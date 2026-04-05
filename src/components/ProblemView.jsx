import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../contexts/GameContext';
import { STAGES } from '../data/problems';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Lightbulb } from 'lucide-react';
import { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';

const ProblemView = () => {
  const { stageId, problemId } = useParams();
  const navigate = useNavigate();
  const { isProblemSolved, solveProblem, hintsRemaining, useHint } = useGame();
  const [compiling, setCompiling] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [code, setCode] = useState('');

  const sid = parseInt(stageId, 10);
  const stage = STAGES.find(s => s.id === sid);
  const problem = stage?.problems.find(p => p.id === problemId);

  useEffect(() => {
    if (problem) {
      const draft = localStorage.getItem(`draft_${problemId}`);
      setCode(draft !== null ? draft : problem.code);
    }
  }, [problemId, problem]);

  if (!stage || !problem) return <div className="flex-1 flex items-center justify-center" style={{ color: '#6a7488' }}>Not found</div>;

  const solved = isProblemSolved(problemId);
  const idx = stage.problems.findIndex(p => p.id === problemId);
  const prev = idx > 0 ? stage.problems[idx - 1] : null;
  const next = idx < stage.problems.length - 1 ? stage.problems[idx + 1] : null;

  const submit = () => {
    if (compiling || solved) return;
    setCompiling(true);
    setTimeout(() => { 
        solveProblem(sid, problemId, code); 
        setCompiling(false); 
    }, 2000);
  };

  const hint = () => {
    if (hintsRemaining <= 0 || showHint) return;
    useHint();
    setShowHint(true);
  };

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="max-w-3xl mx-auto px-8 pt-10 pb-12">

        <button onClick={() => navigate(`/stage/${sid}`)}
          className="flex items-center gap-1.5 text-sm mb-8 transition-colors"
          style={{ color: '#6a7488', background: 'none', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={14} /> {stage.name}
        </button>

        <div className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight mb-1" style={{ color: '#eef0f4' }}>
            {problem.title}
            {solved && <Check size={20} className="inline ml-2" style={{ color: '#4ade80' }} />}
          </h2>
          <p className="text-xs" style={{ color: '#6a7488' }}>Stage {sid} · Task {idx + 1} of {stage.problems.length}</p>
        </div>

        <p className="text-sm leading-relaxed mb-6 pl-4" style={{ color: '#8a94a8', borderLeft: '2px solid rgba(90,173,255,0.25)' }}>
          {problem.story}
        </p>

        <div className="mb-6">
          <h4 className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: '#6a7488' }}>What to do</h4>
          <p className="text-[14px] leading-relaxed whitespace-pre-line" style={{ color: '#c8d0dc' }}>{problem.task}</p>
        </div>

        {!solved && (
          <div className="mb-6">
            {!showHint ? (
              <button onClick={hint} disabled={hintsRemaining <= 0}
                className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg transition-colors"
                style={{
                  background: hintsRemaining > 0 ? 'rgba(251,191,36,0.08)' : 'transparent',
                  border: `1px solid ${hintsRemaining > 0 ? 'rgba(251,191,36,0.2)' : 'rgba(255,255,255,0.07)'}`,
                  color: hintsRemaining > 0 ? '#fbbf24' : '#4a5468',
                  cursor: hintsRemaining > 0 ? 'pointer' : 'default',
                }}>
                <Lightbulb size={14} /> Use a hint ({hintsRemaining} left)
              </button>
            ) : (
              <div className="text-sm px-4 py-3 rounded-lg" style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.15)', color: '#fbbf24' }}>
                💡 Think about edge cases — empty inputs, single elements, already sorted data, duplicates.
              </div>
            )}
          </div>
        )}

        <div className="rounded-xl overflow-hidden mb-6" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-center justify-between px-4 py-2" style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <span className="font-mono text-xs" style={{ color: '#6a7488' }}>solution.py</span>
          </div>
          <div style={{ height: '300px', background: 'rgba(0,0,0,0.4)' }}>
            <Editor
              height="100%"
              defaultLanguage="python"
              theme="vs-dark"
              value={code}
              onChange={(val) => {
                setCode(val);
                if (!solved) localStorage.setItem(`draft_${problemId}`, val);
              }}
              options={{
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                fontSize: 13,
                fontFamily: 'JetBrains Mono, monospace',
                padding: { top: 16, bottom: 16 },
                lineNumbersMinChars: 3,
                overviewRulerLanes: 0,
                hideCursorInOverviewRuler: true,
                scrollbar: {
                  vertical: 'hidden',
                  horizontal: 'hidden'
                }
              }}
            />
          </div>
        </div>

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

          <button onClick={submit} disabled={compiling || solved}
            className="flex items-center gap-2 text-sm font-medium px-6 py-2.5 rounded-lg transition-all duration-200"
            style={{
              background: solved ? 'rgba(74,222,128,0.08)' : 'rgba(74,222,128,0.1)',
              border: `1px solid ${solved ? 'rgba(74,222,128,0.15)' : 'rgba(74,222,128,0.25)'}`,
              color: '#4ade80',
              cursor: solved || compiling ? 'default' : 'pointer',
              opacity: solved ? 0.6 : 1,
            }}>
            {compiling ? 'Verifying...' : solved ? '✓ Repaired' : 'Submit'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProblemView;
