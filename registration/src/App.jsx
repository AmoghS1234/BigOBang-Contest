import { useState } from 'react';
import { Rocket, CheckCircle, AlertCircle, Users, User, Shield, Sparkles, ChevronRight, Calendar, Clock, Code, Cpu, Info, Trophy, AlertTriangle } from 'lucide-react';
import { supabase } from './supabaseClient';
import SpaceBackground from './components/SpaceBackground';

const EVENT_INFO = {
  name: 'Big-O Bang',
  tagline: 'Algorithmic Coding Challenge',
  date: 'Coming Soon',
  duration: '2 Hours',
  teamSize: '1-2 Members',
  format: '3 Stages'
};

const InputField = ({ label, name, value, onChange, type = 'text', placeholder, required, uppercase, error }) => (
  <div>
    <label className="block text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#6a7488' }}>
      {label} {required && <span style={{ color: '#f87171' }}>*</span>}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      autoComplete="off"
      className={`w-full px-4 py-3.5 rounded-xl text-sm outline-none transition-all ${uppercase ? 'uppercase' : ''}`}
      style={{
        background: error ? 'rgba(248,113,113,0.08)' : 'rgba(255,255,255,0.04)',
        border: `1px solid ${error ? 'rgba(248,113,113,0.4)' : 'rgba(255,255,255,0.1)'}`,
        color: '#eef0f4'
      }}
    />
    {error && (
      <p className="text-[11px] mt-1.5 flex items-center gap-1" style={{ color: '#f87171' }}>
        <AlertCircle size={11} /> {error}
      </p>
    )}
  </div>
);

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
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (fieldErrors[name]) {
      setFieldErrors({ ...fieldErrors, [name]: null });
    }
    if (error) setError(null);
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.team_name.trim()) {
      errors.team_name = 'Team name is required';
    } else if (formData.team_name.trim().length < 3) {
      errors.team_name = 'Team name must be at least 3 characters';
    } else if (formData.team_name.trim().length > 30) {
      errors.team_name = 'Team name must be under 30 characters';
    } else if (!/^[a-zA-Z0-9\s\-_]+$/.test(formData.team_name.trim())) {
      errors.team_name = 'Only letters, numbers, spaces, hyphens and underscores allowed';
    }

    if (!formData.college_email.trim()) {
      errors.college_email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.college_email)) {
      errors.college_email = 'Please enter a valid email address';
    }

    if (!formData.p1_name.trim()) {
      errors.p1_name = 'Captain name is required';
    } else if (formData.p1_name.trim().length < 2) {
      errors.p1_name = 'Name must be at least 2 characters';
    }

    if (!formData.p1_usn.trim()) {
      errors.p1_usn = 'Captain USN is required';
    } else if (formData.p1_usn.trim().length < 5) {
      errors.p1_usn = 'Please enter a valid USN';
    }

    if (formData.p2_name.trim() && !formData.p2_usn.trim()) {
      errors.p2_usn = 'USN required if name is provided';
    }
    if (formData.p2_usn.trim() && !formData.p2_name.trim()) {
      errors.p2_name = 'Name required if USN is provided';
    }

    if (formData.p1_usn.trim() && formData.p2_usn.trim()) {
      if (formData.p1_usn.trim().toUpperCase() === formData.p2_usn.trim().toUpperCase()) {
        errors.p2_usn = 'Both players cannot have the same USN';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const checkDuplicates = async () => {
    const teamName = formData.team_name.trim().toLowerCase();
    const p1Usn = formData.p1_usn.trim().toUpperCase();
    const p2Usn = formData.p2_usn.trim().toUpperCase() || null;

    const { data: existingTeams } = await supabase
      .from('registrations')
      .select('team_name, p1_usn, p2_usn')
      .or(`team_name.ilike.${teamName},p1_usn.ilike.${p1Usn},p2_usn.ilike.${p1Usn}${p2Usn ? `,p1_usn.ilike.${p2Usn},p2_usn.ilike.${p2Usn}` : ''}`);

    if (existingTeams && existingTeams.length > 0) {
      for (const team of existingTeams) {
        if (team.team_name.toLowerCase() === teamName) {
          return { field: 'team_name', message: `Team name "${formData.team_name.trim()}" is already taken` };
        }
        if (team.p1_usn?.toUpperCase() === p1Usn || team.p2_usn?.toUpperCase() === p1Usn) {
          return { field: 'p1_usn', message: `USN ${p1Usn} is already registered with another team` };
        }
        if (p2Usn && (team.p1_usn?.toUpperCase() === p2Usn || team.p2_usn?.toUpperCase() === p2Usn)) {
          return { field: 'p2_usn', message: `USN ${p2Usn} is already registered with another team` };
        }
      }
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) return;

    setChecking(true);

    try {
      const duplicateError = await checkDuplicates();
      if (duplicateError) {
        setFieldErrors({ ...fieldErrors, [duplicateError.field]: duplicateError.message });
        setChecking(false);
        return;
      }
    } catch (err) {
      console.error('Duplicate check failed:', err);
    }

    setChecking(false);
    setLoading(true);

    try {
      const { error: dbError } = await supabase
        .from('registrations')
        .insert([{
          team_name: formData.team_name.trim(),
          college_email: formData.college_email.trim().toLowerCase(),
          p1_name: formData.p1_name.trim(),
          p1_usn: formData.p1_usn.trim().toUpperCase(),
          p2_name: formData.p2_name.trim() || null,
          p2_usn: formData.p2_usn.trim().toUpperCase() || null,
        }]);

      if (dbError) throw dbError;
      setSuccess(true);
    } catch (err) {
      if (err.code === '23505') {
        if (err.message?.includes('team_name')) {
          setFieldErrors({ ...fieldErrors, team_name: 'This team name is already taken' });
        } else if (err.message?.includes('p1_usn')) {
          setFieldErrors({ ...fieldErrors, p1_usn: 'This USN is already registered' });
        } else if (err.message?.includes('p2_usn')) {
          setFieldErrors({ ...fieldErrors, p2_usn: 'This USN is already registered' });
        } else {
          setError('A team with this name or a player with this USN is already registered.');
        }
      } else {
        setError(err.message || 'Registration failed. Please try again.');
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
          <div className="rounded-3xl p-8 sm:p-10 text-center" style={{ background: 'rgba(10,12,20,0.9)', border: '1px solid rgba(74,222,128,0.25)', backdropFilter: 'blur(20px)', boxShadow: '0 0 60px rgba(74,222,128,0.1)' }}>
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.25)' }}>
              <CheckCircle size={40} style={{ color: '#4ade80' }} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-3" style={{ color: '#4ade80' }}>Registration Successful</h2>
            <p className="text-base mb-6" style={{ color: '#a8b0c0' }}>
              Team <span className="font-semibold" style={{ color: '#eef0f4' }}>{formData.team_name}</span> is now registered for {EVENT_INFO.name}.
            </p>

            <div className="space-y-3 text-left mb-6">
              <div className="p-4 rounded-xl" style={{ background: 'rgba(90,173,255,0.06)', border: '1px solid rgba(90,173,255,0.15)' }}>
                <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: '#5aadff' }}>What's Next?</p>
                <p className="text-sm" style={{ color: '#a8b0c0' }}>
                  Your unique Join Code will be sent to <span style={{ color: '#5aadff' }}>{formData.college_email}</span> before the event begins.
                </p>
              </div>

              <div className="p-4 rounded-xl" style={{ background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.15)' }}>
                <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: '#fbbf24' }}>Important</p>
                <p className="text-sm" style={{ color: '#a8b0c0' }}>
                  Keep an eye on your inbox (and spam folder). The code is required to access the contest.
                </p>
              </div>
            </div>

            <div className="pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <p className="text-xs" style={{ color: '#4a5468' }}>
                Questions? Contact the organizing committee.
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

      <div className="relative z-10 min-h-screen flex flex-col items-center px-4 py-8 sm:py-12">
        <div className="max-w-4xl w-full">

          {/* Header */}
          <div className="text-center mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-5" style={{ background: 'rgba(90,173,255,0.1)', border: '1px solid rgba(90,173,255,0.2)' }}>
              <Rocket size={14} style={{ color: '#5aadff' }} />
              <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#5aadff' }}>Team Registration</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4" style={{ color: '#eef0f4' }}>
              {EVENT_INFO.name}<span style={{ color: '#5aadff' }}>.</span>
            </h1>
            <p className="text-base sm:text-lg max-w-xl mx-auto" style={{ color: '#8a94a8' }}>
              {EVENT_INFO.tagline}. Assemble your crew and prepare for launch.
            </p>
          </div>

          {/* Event Info Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {[
              { icon: Calendar, label: 'Date', value: EVENT_INFO.date, color: '#8b5cf6' },
              { icon: Clock, label: 'Duration', value: EVENT_INFO.duration, color: '#f59e0b' },
              { icon: Users, label: 'Team Size', value: EVENT_INFO.teamSize, color: '#10b981' },
              { icon: Code, label: 'Format', value: EVENT_INFO.format, color: '#3b82f6' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="p-4 rounded-2xl text-center" style={{ background: 'rgba(10,12,20,0.7)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <Icon size={18} className="mx-auto mb-2" style={{ color }} />
                <p className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: '#6a7488' }}>{label}</p>
                <p className="text-sm font-semibold" style={{ color: '#eef0f4' }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Form Card */}
            <div className="lg:col-span-2 rounded-3xl p-6 sm:p-8" style={{ background: 'rgba(10,12,20,0.85)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}>

              {error && (
                <div className="flex items-start gap-3 p-4 rounded-xl mb-6" style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.25)' }}>
                  <AlertTriangle size={18} className="shrink-0 mt-0.5" style={{ color: '#f87171' }} />
                  <p className="text-sm" style={{ color: '#fca5a5' }}>{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-7">

                {/* Team Details */}
                <div>
                  <div className="flex items-center gap-2 mb-5 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.25)' }}>
                      <Shield size={14} style={{ color: '#a78bfa' }} />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#a78bfa' }}>Team Details</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Team Name" name="team_name" value={formData.team_name} onChange={handleChange} placeholder="e.g. Binary Bandits" required error={fieldErrors.team_name} />
                    <InputField label="Contact Email" name="college_email" value={formData.college_email} onChange={handleChange} type="email" placeholder="team@example.com" required error={fieldErrors.college_email} />
                  </div>
                </div>

                {/* Captain */}
                <div>
                  <div className="flex items-center gap-2 mb-5 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)' }}>
                      <User size={14} style={{ color: '#60a5fa' }} />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#60a5fa' }}>Captain</span>
                    <span className="text-[9px] px-2 py-0.5 rounded-md" style={{ background: 'rgba(59,130,246,0.1)', color: '#60a5fa' }}>Player 1</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Full Name" name="p1_name" value={formData.p1_name} onChange={handleChange} placeholder="e.g. Alice Smith" required error={fieldErrors.p1_name} />
                    <InputField label="USN / Student ID" name="p1_usn" value={formData.p1_usn} onChange={handleChange} placeholder="e.g. 1RV24IS001" required uppercase error={fieldErrors.p1_usn} />
                  </div>
                </div>

                {/* Player 2 */}
                <div>
                  <div className="flex items-center gap-2 mb-5 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)' }}>
                      <Users size={14} style={{ color: '#34d399' }} />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#34d399' }}>Teammate</span>
                    <span className="text-[9px] px-2 py-0.5 rounded-md" style={{ background: 'rgba(255,255,255,0.05)', color: '#6a7488' }}>Optional</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Full Name" name="p2_name" value={formData.p2_name} onChange={handleChange} placeholder="e.g. Bob Jones" error={fieldErrors.p2_name} />
                    <InputField label="USN / Student ID" name="p2_usn" value={formData.p2_usn} onChange={handleChange} placeholder="e.g. 1RV24IS002" uppercase error={fieldErrors.p2_usn} />
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading || checking}
                  className="w-full py-4 rounded-xl text-sm font-bold tracking-wide transition-all disabled:opacity-50 flex items-center justify-center gap-2 group hover:shadow-lg hover:shadow-blue-500/20"
                  style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', color: '#fff', cursor: (loading || checking) ? 'default' : 'pointer' }}
                >
                  {checking ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Checking availability...
                    </>
                  ) : loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Registering...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      Complete Registration
                      <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <div className="rounded-2xl p-5" style={{ background: 'rgba(10,12,20,0.7)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
                  <Info size={14} style={{ color: '#5aadff' }} /> Guidelines
                </h3>
                <ul className="space-y-3 text-sm" style={{ color: '#a8b0c0' }}>
                  <li className="flex gap-2">
                    <span style={{ color: '#5aadff' }}>1.</span>
                    Teams can have 1 or 2 members
                  </li>
                  <li className="flex gap-2">
                    <span style={{ color: '#5aadff' }}>2.</span>
                    Each participant can only be in one team
                  </li>
                  <li className="flex gap-2">
                    <span style={{ color: '#5aadff' }}>3.</span>
                    Use a valid email to receive your join code
                  </li>
                  <li className="flex gap-2">
                    <span style={{ color: '#5aadff' }}>4.</span>
                    Team names must be unique and appropriate
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl p-5" style={{ background: 'rgba(10,12,20,0.7)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: '#eef0f4' }}>
                  <Trophy size={14} style={{ color: '#fbbf24' }} /> Contest Format
                </h3>
                <ul className="space-y-3 text-sm" style={{ color: '#a8b0c0' }}>
                  <li className="flex gap-2">
                    <Cpu size={14} className="shrink-0 mt-0.5" style={{ color: '#8b5cf6' }} />
                    <span><strong style={{ color: '#eef0f4' }}>Stage 1:</strong> Algorithm Analysis</span>
                  </li>
                  <li className="flex gap-2">
                    <Code size={14} className="shrink-0 mt-0.5" style={{ color: '#10b981' }} />
                    <span><strong style={{ color: '#eef0f4' }}>Stage 2:</strong> Implementation</span>
                  </li>
                  <li className="flex gap-2">
                    <AlertCircle size={14} className="shrink-0 mt-0.5" style={{ color: '#f59e0b' }} />
                    <span><strong style={{ color: '#eef0f4' }}>Stage 3:</strong> Debugging</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl p-4" style={{ background: 'rgba(248,113,113,0.06)', border: '1px solid rgba(248,113,113,0.12)' }}>
                <p className="text-xs flex items-start gap-2" style={{ color: '#fca5a5' }}>
                  <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                  <span>Each USN can only be registered once. You cannot change teams after registration.</span>
                </p>
              </div>

              <div className="rounded-2xl p-4 text-center" style={{ background: 'rgba(90,173,255,0.06)', border: '1px solid rgba(90,173,255,0.12)' }}>
                <p className="text-xs" style={{ color: '#8a94a8' }}>
                  Questions? Contact the organizing team.
                </p>
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="mt-10 text-center">
            <p className="text-xs" style={{ color: '#3a4458' }}>
              By registering, you agree to participate fairly and follow contest rules.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
