import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, AlertTriangle, ShieldCheck, Lightbulb, Code2, Swords, HelpCircle, User } from 'lucide-react';

const ManualPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="w-[90%] max-w-[900px] mx-auto pt-12 pb-24">
        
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

        <div className="space-y-10">
          
          {/* Quick Reference */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#8b5cf6' }} />
               Quick Reference
            </h2>
            <div className="p-5 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="space-y-2 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                <p>• Your <strong style={{ color: '#eef0f4' }}>team name and member info</strong> can be found in the <strong style={{ color: '#5aadff' }}>top-right corner</strong> of the screen.</p>
                <p>• Progress is saved automatically — you can close the browser and resume later.</p>
                <p>• All stages are unlocked from the start — solve in any order.</p>
              </div>
            </div>
          </section>

          {/* Section 1 */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#5aadff' }} />
               1. Diagnostic Protocols (Stage 1)
            </h2>
            <div className="p-5 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm leading-relaxed" style={{ color: '#8a94a8' }}>
                Before altering core systems, engineers must understand the runtime bounds of failing functions. You will be provided with algorithmic logic and must identify the inputs that trigger both <strong style={{ color: '#eef0f4' }}>best-case</strong> and <strong style={{ color: '#eef0f4' }}>worst-case</strong> scenarios.
              </p>
              <div className="space-y-2 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                <p>• Provide specific arrays of integers that demonstrate <strong style={{ color: '#eef0f4' }}>both best-case and worst-case</strong> behavior.</p>
                <p>• <strong style={{ color: '#eef0f4' }}>Value limit:</strong> All integers must be between <span style={{ fontFamily: 'monospace' }}>-1,000,000</span> and <span style={{ fontFamily: 'monospace' }}>1,000,000</span>.</p>
                <p>• Select the Big-O <strong style={{ color: '#eef0f4' }}>time complexity</strong> and <strong style={{ color: '#eef0f4' }}>space complexity</strong> for each case from dropdown menus.</p>
                <p>• Both the input arrays and complexity selections are verified server-side.</p>
                <p>• You have <strong style={{ color: '#fbbf24' }}>3 submission attempts</strong> per problem.</p>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#4ade80' }} />
               2. Core Reboot Sequences (Stage 2)
            </h2>
            <div className="p-5 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm leading-relaxed" style={{ color: '#8a94a8' }}>
                Total system failure requires rewriting sub-routines from scratch. Write working solutions in <strong style={{ color: '#eef0f4' }}>Python, C++, C, or Java</strong>.
              </p>
              <div className="space-y-2 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                <p>• Solutions are evaluated against both <strong style={{ color: '#eef0f4' }}>visible</strong> and <strong style={{ color: '#eef0f4' }}>hidden</strong> test cases.</p>
                <p>• Passing all <strong style={{ color: '#eef0f4' }}>visible</strong> test cases marks the problem as solved. Your <strong style={{ color: '#4ade80' }}>points</strong> depend on how many hidden test cases pass.</p>
                <p>• <strong style={{ color: '#eef0f4' }}>Time limit:</strong> 2 seconds per test case. <strong style={{ color: '#eef0f4' }}>Memory limit:</strong> 128 MB.</p>
                <p>• You have <strong style={{ color: '#fbbf24' }}>3 submission attempts</strong> per problem.</p>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#f87171' }} />
               3. Debugging Phase (Stage 3)
            </h2>
            <div className="p-5 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm leading-relaxed" style={{ color: '#8a94a8' }}>
                You will be given <strong style={{ color: '#eef0f4' }}>buggy implementations</strong> of known algorithms. Your mission has two parts that must be completed <strong style={{ color: '#eef0f4' }}>in order</strong>:
              </p>
              <div className="space-y-2 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                <p><strong style={{ color: '#f87171' }}>Part A:</strong> Provide a test case (input) where the buggy code produces a <strong style={{ color: '#eef0f4' }}>wrong answer</strong>. This must be verified first.</p>
                <p><strong style={{ color: '#60a5fa' }}>Part B:</strong> Write a corrected version of the algorithm. Your code is tested against test cases via Judge0.</p>
              </div>
              <div className="p-3 rounded-lg flex items-start gap-3" style={{ background: 'rgba(248,113,113,0.05)', border: '1px solid rgba(248,113,113,0.1)' }}>
                <Swords size={16} className="mt-0.5 shrink-0" style={{ color: '#f87171' }} />
                <p className="text-xs leading-relaxed" style={{ color: '#a8b0c0' }}>
                  <strong style={{ color: '#eef0f4' }}>Dual-Gate Requirement:</strong> You must successfully find a failing test case (Part A) before the corrected code submission (Part B) is unlocked. Both parts must pass for the problem to count as solved.
                </p>
              </div>
            </div>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#fbbf24' }} />
               4. Tactical Reserves (Hints)
            </h2>
            <div className="p-5 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm leading-relaxed" style={{ color: '#8a94a8' }}>
                Ground Control may transmit tactical hint packages during the mission. Hints are a limited resource — use them wisely.
              </p>
              <div className="space-y-2 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                <p>• Maximum <strong style={{ color: '#eef0f4' }}>2 hints</strong> can be stored at any time.</p>
                <p>• Hints are earned by solving <strong style={{ color: '#fbbf24' }}>timed broadcast challenges</strong> that appear in the sidebar.</p>
                <p>• Using a hint on a problem <strong style={{ color: '#eef0f4' }}>permanently reveals</strong> a clue for that problem.</p>
                <p>• Each hint can only be used once — it cannot be recovered.</p>
                <p>• Unused hints at mission end convert to <span style={{ color: '#4ade80' }}>+50 bonus points each</span>.</p>
              </div>
              <div className="p-3 rounded-lg flex items-start gap-3" style={{ background: 'rgba(251,191,36,0.05)', border: '1px solid rgba(251,191,36,0.1)' }}>
                <Lightbulb size={16} className="mt-0.5 shrink-0" style={{ color: '#fbbf24' }} />
                <p className="text-xs leading-relaxed" style={{ color: '#a8b0c0' }}>
                  <strong style={{ color: '#eef0f4' }}>Strategy:</strong> If your hints are full (2/2), solving a broadcast challenge gives <strong style={{ color: '#4ade80' }}>+50 points</strong> instead.
                </p>
              </div>
            </div>
          </section>

          {/* Section 5 */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#b8c0cc' }} />
               5. General Rules
            </h2>
            <div className="p-5 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="space-y-2 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                <p>• You can <strong style={{ color: '#f87171' }}>retract a solved submission</strong> to improve your code, provided you still have submission attempts remaining. If your attempts drop to 0, you cannot retract and resubmit.</p>
                <p>• <strong style={{ color: '#fbbf24' }}>3 attempts maximum</strong> per problem. Manage them carefully.</p>
                <p>• Code solutions support: <strong style={{ color: '#eef0f4' }}>Python, C++, C, and Java</strong>.</p>
                <p>• Speed bonus: faster teams earn more points.</p>
              </div>
            </div>
          </section>

          {/* Complexity Reference */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#06b6d4' }} />
               6. Complexity Reference
            </h2>
            <div className="p-5 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm leading-relaxed" style={{ color: '#8a94a8' }}>
                Standard Big-O notations used in Stage 1 diagnostics:
              </p>
              <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm font-mono pl-2" style={{ color: '#a8b0c0' }}>
                <p><span style={{ color: '#4ade80' }}>O(1)</span> — Constant</p>
                <p><span style={{ color: '#4ade80' }}>O(log n)</span> — Logarithmic</p>
                <p><span style={{ color: '#fbbf24' }}>O(n)</span> — Linear</p>
                <p><span style={{ color: '#fbbf24' }}>O(n log n)</span> — Linearithmic</p>
                <p><span style={{ color: '#f97316' }}>O(n²)</span> — Quadratic</p>
                <p><span style={{ color: '#f97316' }}>O(n³)</span> — Cubic</p>
                <p><span style={{ color: '#f87171' }}>O(2ⁿ)</span> — Exponential</p>
                <p><span style={{ color: '#f87171' }}>O(n!)</span> — Factorial</p>
              </div>
              <p className="text-xs mt-3" style={{ color: '#6a7488' }}>
                Note: O(√n) may also appear in some problems.
              </p>
            </div>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#ec4899' }} />
               Need Assistance?
            </h2>
            <div className="p-5 rounded-2xl" style={{ background: 'rgba(236,72,153,0.05)', border: '1px solid rgba(236,72,153,0.15)' }}>
              <p className="text-sm leading-relaxed mb-4" style={{ color: '#8a94a8' }}>
                For technical issues, rule clarifications, or emergencies, contact Ground Control:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {['Officer Vance', 'Officer Ramirez', 'Officer Chen', 'BM Sagar'].map(name => (
                  <div key={name} className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <User size={14} style={{ color: '#ec4899' }} />
                    <span className="text-xs font-medium" style={{ color: '#eef0f4' }}>{name}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs mt-4" style={{ color: '#6a7488' }}>
                Raise your hand or approach the control desk. Do not leave your station without notifying an officer.
              </p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default ManualPage;
