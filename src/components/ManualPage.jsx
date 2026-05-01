import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, AlertTriangle, Lightbulb, Swords, User, Clock, Target, Zap } from 'lucide-react';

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
                <p>• Your <strong style={{ color: '#eef0f4' }}>team name and members</strong> are displayed in the <strong style={{ color: '#5aadff' }}>top-right corner</strong>.</p>
                <p>• Progress is <strong style={{ color: '#eef0f4' }}>saved automatically</strong> — you can close and resume anytime.</p>
                <p>• All stages are <strong style={{ color: '#eef0f4' }}>unlocked from the start</strong> — tackle them in any order.</p>
                <p>• Each problem allows <strong style={{ color: '#fbbf24' }}>3 submission attempts</strong> — use them wisely.</p>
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
                Analyze algorithmic logic to identify inputs that trigger <strong style={{ color: '#eef0f4' }}>best-case</strong> and <strong style={{ color: '#eef0f4' }}>worst-case</strong> performance scenarios.
              </p>
              <div className="space-y-2 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                <p>• Provide arrays of integers demonstrating both best and worst case behavior.</p>
                <p>• <strong style={{ color: '#eef0f4' }}>Value limit:</strong> Integers must be between <span style={{ fontFamily: 'monospace' }}>-1,000,000</span> and <span style={{ fontFamily: 'monospace' }}>1,000,000</span>.</p>
                <p>• Select the correct <strong style={{ color: '#eef0f4' }}>time complexity</strong> and <strong style={{ color: '#eef0f4' }}>space complexity</strong> from the dropdown menus.</p>
                <p>• Both inputs and complexity selections are <strong style={{ color: '#eef0f4' }}>verified server-side</strong>.</p>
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
                Write working solutions in <strong style={{ color: '#eef0f4' }}>Python, C++, C, or Java</strong> to restore critical sub-systems.
              </p>
              <div className="space-y-2 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                <p>• Solutions are tested against <strong style={{ color: '#eef0f4' }}>visible</strong> (shown) and <strong style={{ color: '#eef0f4' }}>hidden</strong> (secret) test cases.</p>
                <p>• Passing all visible cases marks the problem as <strong style={{ color: '#4ade80' }}>solved</strong>, but this doesn't guarantee full correctness.</p>
                <p>• Your <strong style={{ color: '#4ade80' }}>points</strong> are determined by how many <strong style={{ color: '#eef0f4' }}>hidden test cases</strong> your solution passes.</p>
                <p>• <strong style={{ color: '#eef0f4' }}>Limits:</strong> 2 seconds per test case, 128 MB memory.</p>
              </div>
              <div className="p-3 rounded-lg flex items-start gap-3" style={{ background: 'rgba(251,191,36,0.05)', border: '1px solid rgba(251,191,36,0.1)' }}>
                <AlertTriangle size={16} className="mt-0.5 shrink-0" style={{ color: '#fbbf24' }} />
                <p className="text-xs leading-relaxed" style={{ color: '#a8b0c0' }}>
                  <strong style={{ color: '#eef0f4' }}>Important:</strong> Visible test cases are samples only. A solution passing all visible cases may still fail hidden cases. Aim for a correct algorithm, not just sample-passing code.
                </p>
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
                You will receive <strong style={{ color: '#eef0f4' }}>buggy implementations</strong>. Your mission has two sequential parts:
              </p>
              <div className="space-y-2 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                <p><strong style={{ color: '#f87171' }}>Part A — Find the Bug:</strong> Provide an input where the buggy code produces a wrong answer. This must be verified before proceeding.</p>
                <p><strong style={{ color: '#60a5fa' }}>Part B — Fix the Code:</strong> Submit a corrected version. Your fix is tested against hidden test cases.</p>
              </div>
              <div className="p-3 rounded-lg flex items-start gap-3" style={{ background: 'rgba(248,113,113,0.05)', border: '1px solid rgba(248,113,113,0.1)' }}>
                <Swords size={16} className="mt-0.5 shrink-0" style={{ color: '#f87171' }} />
                <p className="text-xs leading-relaxed" style={{ color: '#a8b0c0' }}>
                  <strong style={{ color: '#eef0f4' }}>Dual-Gate:</strong> Part A must be completed before Part B unlocks. Points are based on hidden test cases passed in Part B.
                </p>
              </div>
            </div>
          </section>

          {/* Section 4 - Scoring */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#06b6d4' }} />
               4. Scoring System
            </h2>
            <div className="p-5 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm font-medium mb-3" style={{ color: '#eef0f4' }}>Points per Problem:</p>
              <div className="space-y-2 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                <p>• <strong style={{ color: '#5aadff' }}>Stage 1 (Diagnostics):</strong> <span style={{ color: '#4ade80' }}>20 points</span> each — full points for correct analysis.</p>
                <p>• <strong style={{ color: '#4ade80' }}>Stage 2 (Core Reboot):</strong></p>
                <div className="pl-4 space-y-1">
                  <p>— Easy: <span style={{ color: '#4ade80' }}>30 points</span> (scaled by hidden tests passed)</p>
                  <p>— Medium: <span style={{ color: '#fbbf24' }}>50 points</span> (scaled by hidden tests passed)</p>
                  <p>— Hard: <span style={{ color: '#f87171' }}>75 points</span> (scaled by hidden tests passed)</p>
                </div>
                <p>• <strong style={{ color: '#f87171' }}>Stage 3 (Debugging):</strong> <span style={{ color: '#4ade80' }}>100 points</span> each (scaled by hidden tests passed).</p>
              </div>
              <div className="mt-4 p-3 rounded-lg" style={{ background: 'rgba(251,191,36,0.05)', border: '1px solid rgba(251,191,36,0.1)' }}>
                <p className="text-sm font-medium mb-2" style={{ color: '#fbbf24' }}>Bonus Points:</p>
                <div className="space-y-1 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                  <p>• Unused hints at contest end: <strong style={{ color: '#4ade80' }}>+20 points</strong> each</p>
                  <p>• Solving hint challenge when hints are full (2/2): <strong style={{ color: '#4ade80' }}>+20 points</strong></p>
                </div>
              </div>
              <div className="mt-4 p-3 rounded-lg" style={{ background: 'rgba(139,92,246,0.05)', border: '1px solid rgba(139,92,246,0.1)' }}>
                <p className="text-sm font-medium mb-2" style={{ color: '#a78bfa' }}>Tie-Breaking (in order):</p>
                <div className="space-y-1 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                  <p>1. Higher total score wins</p>
                  <p>2. More problems solved wins</p>
                  <p>3. Lower total solve time wins (sum of time taken for each problem)</p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 5 - Hints */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#fbbf24' }} />
               5. Tactical Reserves (Hints)
            </h2>
            <div className="p-5 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm leading-relaxed" style={{ color: '#8a94a8' }}>
                Ground Control may broadcast emergency hint challenges. Solve them to earn hint tokens.
              </p>
              <div className="space-y-2 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                <p>• You can hold a maximum of <strong style={{ color: '#eef0f4' }}>2 hints</strong> at any time.</p>
                <p>• Broadcast challenges appear in the sidebar with a <strong style={{ color: '#fbbf24' }}>countdown timer</strong>.</p>
                <p>• Using a hint <strong style={{ color: '#eef0f4' }}>permanently reveals</strong> a clue for that problem.</p>
                <p>• If hints are full (2/2), solving a broadcast awards <strong style={{ color: '#4ade80' }}>+20 points</strong> instead.</p>
              </div>
              <div className="p-3 rounded-lg flex items-start gap-3" style={{ background: 'rgba(251,191,36,0.05)', border: '1px solid rgba(251,191,36,0.1)' }}>
                <Lightbulb size={16} className="mt-0.5 shrink-0" style={{ color: '#fbbf24' }} />
                <p className="text-xs leading-relaxed" style={{ color: '#a8b0c0' }}>
                  <strong style={{ color: '#eef0f4' }}>Broadcast Rules:</strong> Hint challenges require <strong style={{ color: '#eef0f4' }}>all test cases</strong> to pass (visible + hidden). Partial solutions don't count.
                </p>
              </div>
            </div>
          </section>

          {/* Section 6 - General Rules */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#b8c0cc' }} />
               6. General Rules
            </h2>
            <div className="p-5 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="space-y-2 text-sm pl-2" style={{ color: '#a8b0c0' }}>
                <p>• <strong style={{ color: '#fbbf24' }}>3 attempts maximum</strong> per problem — plan your submissions.</p>
                <p>• You can <strong style={{ color: '#f87171' }}>retract a solved submission</strong> to improve it, if you have attempts remaining.</p>
                <p>• Supported languages: <strong style={{ color: '#eef0f4' }}>Python, C++, C, Java</strong>.</p>
                <p>• Do not refresh during submission — wait for the result.</p>
                <p>• External resources (documentation, notes) are allowed. AI tools are <strong style={{ color: '#f87171' }}>not permitted</strong>.</p>
              </div>
            </div>
          </section>

          {/* Complexity Reference */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
               <div className="w-1 h-4 rounded-full" style={{ background: '#a855f7' }} />
               7. Complexity Reference
            </h2>
            <div className="p-5 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm leading-relaxed" style={{ color: '#8a94a8' }}>
                Big-O notations for Stage 1 diagnostics:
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
                For technical issues, rule clarifications, or emergencies — contact Ground Control:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {['Avyav', 'Amogh', 'Suraj', 'Sujal'].map(name => (
                  <div key={name} className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <User size={14} style={{ color: '#ec4899' }} />
                    <span className="text-xs font-medium" style={{ color: '#eef0f4' }}>{name}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs mt-4" style={{ color: '#6a7488' }}>
                Raise your hand or approach the control desk.
              </p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default ManualPage;
