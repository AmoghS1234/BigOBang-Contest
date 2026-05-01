import { useState } from 'react';
import { Rocket, CheckCircle, AlertCircle, Users, User, Shield, Sparkles, ChevronRight } from 'lucide-react';
import { supabase } from './supabaseClient';
import SpaceBackground from './components/SpaceBackground';

function App() {
  const [formData, setFormData] = useState({
    team_name: '',
    college_email: '',
    p1_name: '',
    p1_usn: '',
    p2_name: '',
    p2_usn: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!formData.team_name.trim() || !formData.college_email.trim() || !formData.p1_name.trim() || !formData.p1_usn.trim()) {
      setError("Please fill in all required fields (Team Name, Email, and Captain details).");
      setLoading(false);
      return;
    }

    try {
      const { error: dbError } = await supabase
        .from('registrations')
        .insert([{
          team_name: formData.team_name.trim(),
          college_email: formData.college_email.trim(),
          p1_name: formData.p1_name.trim(),
          p1_usn: formData.p1_usn.trim().toUpperCase(),
          p2_name: formData.p2_name.trim() || null,
          p2_usn: formData.p2_usn.trim().toUpperCase() || null,
        }]);

      if (dbError) throw dbError;
      setSuccess(true);
    } catch (err) {
      if (err.code === '23505') {
        setError("A team with this name or a player with this USN is already registered.");
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen text-white flex items-center justify-center p-4">
        <SpaceBackground />
        <div className="relative z-10 max-w-lg w-full">
          <div className="rounded-3xl p-8 sm:p-10 text-center" style={{ background: 'rgba(10,12,20,0.85)', border: '1px solid rgba(74,222,128,0.2)', backdropFilter: 'blur(20px)' }}>
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)' }}>
              <CheckCircle size={40} style={{ color: '#4ade80' }} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-3" style={{ color: '#4ade80' }}>Registration Complete</h2>
            <p className="text-base mb-6" style={{ color: '#a8b0c0' }}>
              Team <span className="font-semibold" style={{ color: '#eef0f4' }}>{formData.team_name}</span> has been successfully registered for Big-O Bang.
            </p>
            <div className="p-4 rounded-xl" style={{ background: 'rgba(90,173,255,0.06)', border: '1px solid rgba(90,173,255,0.15)' }}>
              <p className="text-sm" style={{ color: '#8a94a8' }}>
                Your unique Join Code will be sent to <span style={{ color: '#5aadff' }}>{formData.college_email}</span> before the event.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white">
      <SpaceBackground />

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-10 sm:py-16">
        <div className="max-w-2xl w-full">

          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6" style={{ background: 'rgba(90,173,255,0.08)', border: '1px solid rgba(90,173,255,0.15)' }}>
              <Rocket size={16} style={{ color: '#5aadff' }} />
              <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#5aadff' }}>Mission Registration</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4" style={{ color: '#eef0f4' }}>
              Big-O Bang<span style={{ color: '#5aadff' }}>.</span>
            </h1>
            <p className="text-base sm:text-lg" style={{ color: '#8a94a8' }}>
              Assemble your crew. Prepare for algorithmic challenges.
            </p>
          </div>

          {/* Form Card */}
          <div className="rounded-3xl p-6 sm:p-8" style={{ background: 'rgba(10,12,20,0.85)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}>

            {error && (
              <div className="flex items-start gap-3 p-4 rounded-xl mb-6" style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
                <AlertCircle size={18} className="shrink-0 mt-0.5" style={{ color: '#f87171' }} />
                <p className="text-sm" style={{ color: '#f87171' }}>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">

              {/* Team Details Section */}
              <div>
                <div className="flex items-center gap-2 mb-5 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)' }}>
                    <Shield size={14} style={{ color: '#8b5cf6' }} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#8b5cf6' }}>Team Details</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#6a7488' }}>
                      Team Name <span style={{ color: '#f87171' }}>*</span>
                    </label>
                    <input
                      type="text" name="team_name" value={formData.team_name} onChange={handleChange}
                      placeholder="e.g. The Algorithmists"
                      className="w-full px-4 py-3.5 rounded-xl text-sm outline-none transition-all"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#eef0f4' }}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#6a7488' }}>
                      Contact Email <span style={{ color: '#f87171' }}>*</span>
                    </label>
                    <input
                      type="email" name="college_email" value={formData.college_email} onChange={handleChange}
                      placeholder="team@college.edu"
                      className="w-full px-4 py-3.5 rounded-xl text-sm outline-none transition-all"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#eef0f4' }}
                    />
                  </div>
                </div>
              </div>

              {/* Captain Section */}
              <div>
                <div className="flex items-center gap-2 mb-5 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(90,173,255,0.1)', border: '1px solid rgba(90,173,255,0.2)' }}>
                    <User size={14} style={{ color: '#5aadff' }} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#5aadff' }}>Captain (Player 1)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#6a7488' }}>
                      Full Name <span style={{ color: '#f87171' }}>*</span>
                    </label>
                    <input
                      type="text" name="p1_name" value={formData.p1_name} onChange={handleChange}
                      placeholder="e.g. Alice Smith"
                      className="w-full px-4 py-3.5 rounded-xl text-sm outline-none transition-all"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#eef0f4' }}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#6a7488' }}>
                      USN / Student ID <span style={{ color: '#f87171' }}>*</span>
                    </label>
                    <input
                      type="text" name="p1_usn" value={formData.p1_usn} onChange={handleChange}
                      placeholder="e.g. 1RV24IS001"
                      className="w-full px-4 py-3.5 rounded-xl text-sm outline-none transition-all uppercase"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#eef0f4' }}
                    />
                  </div>
                </div>
              </div>

              {/* Player 2 Section */}
              <div>
                <div className="flex items-center gap-2 mb-5 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)' }}>
                    <Users size={14} style={{ color: '#4ade80' }} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#4ade80' }}>Player 2</span>
                  <span className="text-[9px] px-2 py-0.5 rounded-md ml-1" style={{ background: 'rgba(255,255,255,0.05)', color: '#6a7488' }}>Optional</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#6a7488' }}>Full Name</label>
                    <input
                      type="text" name="p2_name" value={formData.p2_name} onChange={handleChange}
                      placeholder="e.g. Bob Jones"
                      className="w-full px-4 py-3.5 rounded-xl text-sm outline-none transition-all"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#eef0f4' }}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#6a7488' }}>USN / Student ID</label>
                    <input
                      type="text" name="p2_usn" value={formData.p2_usn} onChange={handleChange}
                      placeholder="e.g. 1RV24IS002"
                      className="w-full px-4 py-3.5 rounded-xl text-sm outline-none transition-all uppercase"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#eef0f4' }}
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl text-sm font-bold tracking-wide transition-all disabled:opacity-50 flex items-center justify-center gap-2 group"
                style={{ background: 'linear-gradient(135deg, #5aadff 0%, #3b82f6 100%)', color: '#fff', cursor: loading ? 'default' : 'pointer' }}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Transmitting...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    Register Team
                    <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Footer Info */}
          <div className="mt-8 text-center">
            <p className="text-xs" style={{ color: '#4a5468' }}>
              Teams of 1-2 members. Join codes will be emailed before the event.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
