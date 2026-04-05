import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, AlertTriangle, ShieldCheck } from 'lucide-react';

const ManualPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="max-w-3xl mx-auto px-8 pt-12 pb-24">
        
        <button onClick={() => navigate(-1)} 
          className="flex items-center gap-1.5 text-sm mb-8 transition-colors"
          style={{ color: '#6a7488', background: 'none', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={14} /> Back
        </button>

        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-4 text-xs font-semibold uppercase tracking-widest" style={{ background: 'rgba(255,255,255,0.05)', color: '#8a94a8', border: '1px solid rgba(255,255,255,0.1)' }}>
            <BookOpen size={14} /> Standard Operating Procedures
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-4" style={{ color: '#eef0f4' }}>Operations Manual</h1>
          <p className="text-sm leading-relaxed" style={{ color: '#8a94a8' }}>
            Document Reference: <span style={{ fontFamily: 'monospace', color: '#5aadff' }}>ENG-DIR-402</span>. Essential guidelines for emergency algorithmic repairs during critical ship failures.
          </p>
        </div>

        <div className="space-y-12">
          
          {/* Section 1 */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#5aadff' }} />
               1. Diagnostic Protocols (Stage 1)
            </h2>
            <div className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm leading-relaxed mb-4" style={{ color: '#8a94a8' }}>
                Before altering core systems, engineers must understand the runtime bounds of failing functions. You will be provided with raw algorithmic logic. 
                Your task is to identify the inputs that trigger the absolute best-case and worst-case scenarios, and report their Big-O time complexity.
              </p>
              <div className="p-3 rounded-lg flex items-start gap-3" style={{ background: 'rgba(90,173,255,0.05)', border: '1px solid rgba(90,173,255,0.1)' }}>
                <ShieldCheck size={16} className="mt-0.5 shrink-0" style={{ color: '#5aadff' }} />
                <p className="text-xs leading-relaxed" style={{ color: '#a8b0c0' }}>
                  <strong style={{ color: '#eef0f4' }}>Requirement:</strong> 100% completion (2/2 tasks) is required to unlock Stage 2.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#4ade80' }} />
               2. Core Reboot Sequences (Stage 2)
            </h2>
            <div className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm leading-relaxed mb-4" style={{ color: '#8a94a8' }}>
                Total system failure requires rewriting sub-routines from scratch. You must write robust functions to handle inputs varying in size from a few elements to tens of thousands.
              </p>
              <ul className="space-y-2 text-sm pl-2 mb-4" style={{ color: '#a8b0c0' }}>
                <li>• Solutions are tested against a private suite of edge cases.</li>
                <li>• Memory limits are strict. If your solution yields an OutOfMemory panic, it fails.</li>
                <li>• At least 50% of systems must be restored to run debugging scans (Stage 3).</li>
              </ul>
            </div>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#fbbf24' }} />
               3. Sabotage Phase (Contingency)
            </h2>
            <div className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm leading-relaxed mb-4" style={{ color: '#8a94a8' }}>
                If multiple engineering teams are active during a crisis, Ground Control will initiate a cross-validation period. You will be provided with snippets of logic written by other teams for the Core Reboot sequences.
              </p>
              <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(251,191,36,0.04)', border: '1px dashed rgba(251,191,36,0.2)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle size={14} style={{ color: '#fbbf24' }} />
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: '#fbbf24' }}>Objective</span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: '#a8b0c0' }}>
                  Submit adversarial test cases (edge cases) designed to break other teams' code. If their code fails your test case (and your test case is valid), you gain bonus points.
                </p>
              </div>
            </div>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#b8c0cc' }} />
               4. Tactical Reserves (Hints)
            </h2>
            <div className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm leading-relaxed mb-4" style={{ color: '#8a94a8' }}>
                Ground Control may periodically transmit hint packages (Tactical Reserves) to teams. You can store a maximum of <strong>2</strong> hints at any given time.
              </p>
              <p className="text-sm leading-relaxed" style={{ color: '#a8b0c0' }}>
                Hints can be consumed to reveal critical boundary conditions or algorithmic suggestions for any unsolved problem. Unused hints at the end of the mission convert into <span style={{ color: '#4ade80' }}>+50 bonus points</span>.
              </p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default ManualPage;
