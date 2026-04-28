import { useParams, useNavigate, Link } from 'react-router-dom';
import { useGame } from '../contexts/GameContext';
import { STAGES } from '../data/problems';
import { ChevronRight, Check, ArrowLeft, AlertTriangle, Lock } from 'lucide-react';
import { useEffect } from 'react';

const DIFF_COLORS = { easy: '#4ade80', medium: '#fbbf24', hard: '#f87171' };

const StageView = () => {
  const { stageId } = useParams();
  const navigate = useNavigate();
  const { isProblemSolved, levelProgress, setCurrentLevel, getStageWarning } = useGame();
  const sid = parseInt(stageId, 10);
  const stage = STAGES.find(s => s.id === sid);

  useEffect(() => { setCurrentLevel(sid); }, [sid, setCurrentLevel]);
  if (!stage) return <div className="flex-1 flex items-center justify-center" style={{ color: '#6a7488' }}>Stage not found</div>;

  const prog = levelProgress[sid];
  const warning = getStageWarning(sid);
  const visibleProblems = stage.problems.filter(p => !p.isHidden);
  const solvedCount = prog.solved.filter(id => !id.startsWith('hint-')).length;

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="w-[90%] max-w-[1000px] mx-auto py-10 sm:py-12">

        <button onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-sm mb-8 transition-colors"
          style={{ color: '#6a7488', background: 'none', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={14} /> Overview
        </button>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md" style={{ background: 'rgba(90,173,255,0.1)', color: '#5aadff', border: '1px solid rgba(90,173,255,0.15)' }}>
              Stage {sid}
            </span>
            <div className="flex gap-[3px]">
              {Array.from({ length: visibleProblems.length }).map((_, i) => (
                <div key={i} className="w-2 h-2 rounded-full transition-all duration-500"
                  style={{ background: i < solvedCount ? '#4ade80' : 'rgba(255,255,255,0.1)' }} />
              ))}
            </div>
          </div>
          <h2 className="text-3xl font-bold tracking-tight mb-1" style={{ color: '#eef0f4' }}>{stage.name}</h2>
          <p className="text-sm" style={{ color: '#6a7488' }}>
            {stage.subtitle} — {solvedCount} of {visibleProblems.length} tasks completed
          </p>
        </div>

        {/* Prerequisite warning */}
        {warning && (
          <div className="flex items-start gap-3 p-4 rounded-xl mb-8"
            style={{ background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.15)' }}>
            <Lock size={18} style={{ color: '#fbbf24', marginTop: '2px', flexShrink: 0 }} />
            <div>
              <p className="text-sm font-medium mb-1" style={{ color: '#fbbf24' }}>Stage Locked</p>
              <p className="text-sm leading-relaxed" style={{ color: '#a8b0c0' }}>{warning}</p>
            </div>
          </div>
        )}

        {/* Story intro */}
        <div className="rounded-xl p-5 mb-8" style={{ background: 'rgba(90,173,255,0.03)', borderLeft: '3px solid rgba(90,173,255,0.3)' }}>
          <p className="text-sm leading-relaxed italic" style={{ color: '#8a94a8' }}>
            {stage.storyIntro}
          </p>
        </div>

        {/* Problem cards */}
        {!warning ? (
          <div className="space-y-3 mb-10">
            {visibleProblems.map((prob, i) => {
              const solved = isProblemSolved(prob.id);
              const diffColor = DIFF_COLORS[prob.difficulty] || '#6a7488';
              return (
                <Link key={prob.id} to={`/stage/${sid}/problem/${prob.id}`}
                  className="flex items-center gap-4 p-4 sm:p-5 rounded-xl transition-all duration-200 no-underline group"
                  style={{
                    background: solved ? 'rgba(74,222,128,0.04)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${solved ? 'rgba(74,222,128,0.12)' : 'rgba(255,255,255,0.06)'}`,
                  }}>
                  
                  {/* Number / Check */}
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                    style={{
                      background: solved ? 'rgba(74,222,128,0.1)' : 'rgba(255,255,255,0.04)',
                      color: solved ? '#4ade80' : '#6a7488',
                      border: `1px solid ${solved ? 'rgba(74,222,128,0.15)' : 'rgba(255,255,255,0.06)'}`,
                    }}>
                    {solved ? <Check size={15} /> : i + 1}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[14px] font-medium" style={{ color: solved ? '#4ade80' : '#eef0f4' }}>
                        {prob.title}
                      </span>
                      {prob.difficulty && (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded" style={{ background: `${diffColor}12`, color: diffColor, border: `1px solid ${diffColor}20` }}>
                          {prob.difficulty}
                        </span>
                      )}
                    </div>
                    <span className="text-xs block truncate" style={{ color: '#6a7488' }}>
                      {prob.story.replace(/\[.*?\]\s*/g, '').length > 120
                        ? prob.story.replace(/\[.*?\]\s*/g, '').substring(0, 120) + '...'
                        : prob.story.replace(/\[.*?\]\s*/g, '')}
                    </span>
                  </div>

                  {/* Arrow */}
                  <ChevronRight size={16} style={{ color: '#4a5568' }} className="group-hover:translate-x-0.5 transition-transform shrink-0" />
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center border rounded-xl" style={{ border: '1px dashed rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.01)' }}>
            <Lock size={24} className="mb-3" style={{ color: '#4a5468' }} />
            <p className="text-sm" style={{ color: '#6a7488' }}>Complete the required stages to unlock these tasks.</p>
          </div>
        )}

        <p className="text-xs leading-relaxed" style={{ color: '#4a5468' }}>{stage.description}</p>
      </div>
    </div>
  );
};

export default StageView;
