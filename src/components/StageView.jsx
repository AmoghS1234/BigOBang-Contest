import { useParams, useNavigate, Link } from 'react-router-dom';
import { useGame } from '../contexts/GameContext';
import { STAGES } from '../data/problems';
import { ChevronRight, Check, ArrowLeft, AlertTriangle } from 'lucide-react';
import { useEffect } from 'react';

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

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="max-w-3xl mx-auto px-8 pt-12 pb-12">

        <button onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-sm mb-8 transition-colors"
          style={{ color: '#6a7488', background: 'none', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={14} /> Back
        </button>

        {/* Header */}
        <div className="mb-10">
          <p className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: '#5aadff' }}>Stage {sid}</p>
          <h2 className="text-3xl font-bold tracking-tight mb-3" style={{ color: '#eef0f4' }}>{stage.name}</h2>
          <p className="text-sm" style={{ color: '#6a7488' }}>{prog.solved.length} of {prog.total} tasks completed</p>
        </div>

        {/* Prerequisite warning */}
        {warning && (
          <div className="flex items-start gap-3 p-4 rounded-xl mb-8"
            style={{ background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.15)' }}>
            <AlertTriangle size={18} style={{ color: '#fbbf24', marginTop: '2px', flexShrink: 0 }} />
            <div>
              <p className="text-sm font-medium mb-1" style={{ color: '#fbbf24' }}>Prerequisites not met</p>
              <p className="text-sm leading-relaxed" style={{ color: '#a8b0c0' }}>{warning}</p>
            </div>
          </div>
        )}

        {/* Story */}
        <p className="text-sm leading-relaxed mb-10 pl-4" style={{ color: '#8a94a8', borderLeft: '2px solid rgba(90,173,255,0.25)' }}>
          {stage.storyIntro}
        </p>

        {/* Problems or Locked State */}
        {!warning ? (
          <div className="space-y-2 mb-10">
            {stage.problems.map((prob, i) => {
              const solved = isProblemSolved(prob.id);
              return (
                <Link key={prob.id} to={`/stage/${sid}/problem/${prob.id}`}
                  className="flex items-center gap-4 p-4 rounded-xl transition-all duration-150 no-underline group"
                  style={{
                    background: solved ? 'rgba(74,222,128,0.04)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${solved ? 'rgba(74,222,128,0.12)' : 'rgba(255,255,255,0.07)'}`,
                  }}>
                  <div className="w-8 h-8 rounded-md flex items-center justify-center text-xs font-medium shrink-0"
                    style={{
                      background: solved ? 'rgba(74,222,128,0.1)' : 'rgba(255,255,255,0.05)',
                      color: solved ? '#4ade80' : '#6a7488',
                    }}>
                    {solved ? <Check size={14} /> : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[14px] font-medium block" style={{ color: solved ? '#4ade80' : '#eef0f4' }}>
                      {prob.title}
                    </span>
                    <span className="text-xs block mt-0.5 truncate" style={{ color: '#6a7488' }}>{prob.story.substring(0, 100)}</span>
                  </div>
                  <ChevronRight size={16} style={{ color: '#4a5468' }} className="group-hover:translate-x-0.5 transition-transform" />
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center border rounded-xl" style={{ border: '1px dashed rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.01)' }}>
             <p className="text-sm" style={{ color: '#6a7488' }}>Resolve warnings to access diagnostic tasks.</p>
          </div>
        )}

        <p className="text-xs leading-relaxed" style={{ color: '#5a6478' }}>{stage.description}</p>
      </div>
    </div>
  );
};

export default StageView;
