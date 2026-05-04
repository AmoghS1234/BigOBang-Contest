import { useState } from 'react';
import { Rocket, CheckCircle, AlertCircle, Users, User, Shield, Sparkles, ChevronRight, Calendar, Clock, MapPin, Info, AlertTriangle } from 'lucide-react';
import { supabase } from './supabaseClient';
import SpaceBackground from './components/SpaceBackground';

const EVENT_INFO = {
  name: 'Big-O Bang',
  tagline: 'Algorithmic Coding Challenge',
  date: 'Coming Soon',
  duration: '2 Hours',
  teamSize: '1-2 Members',
  venue: 'Design Thinking Huddle'
};

const InputField = ({ label, name, value, onChange, type = 'text', placeholder, required, uppercase, error }) => (
  <div>
    <label className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-widest mb-2" style={{ color: '#6a7488' }}>
      {label} {required && <span style={{ color: '#f87171' }}>*</span>}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      autoComplete="off"
      className={`w-full px-3 sm:px-4 py-3 sm:py-3.5 rounded-xl text-sm outline-none transition-all ${uppercase ? 'uppercase' : ''}`}
      style={{
        background: error ? 'rgba(248,113,113,0.08)' : 'rgba(255,255,255,0.04)',
        border: `1px solid ${error ? 'rgba(248,113,113,0.4)' : 'rgba(255,255,255,0.1)'}`,
        color: '#eef0f4',
        fontSize: '16px', // Prevents iOS zoom on focus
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

    const usnRegex = /^1RV\d{2}[A-Z]{2}\d{3}$/i;

    if (!formData.p1_usn.trim()) {
      errors.p1_usn = 'Captain USN is required';
    } else if (!usnRegex.test(formData.p1_usn.trim())) {
      errors.p1_usn = 'Invalid USN format. Expected: 1RVXXYYZZZ (e.g., 1RV24IS013)';
    }

    if (formData.p2_name.trim() && !formData.p2_usn.trim()) {
      errors.p2_usn = 'USN required if name is provided';
    } else if (formData.p2_usn.trim() && !usnRegex.test(formData.p2_usn.trim())) {
      errors.p2_usn = 'Invalid USN format. Expected: 1RVXXYYZZZ (e.g., 1RV24IS013)';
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
          <div className="rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-center" style={{ background: 'rgba(10,12,20,0.9)', border: '1px solid rgba(74,222,128,0.25)', backdropFilter: 'blur(20px)', boxShadow: '0 0 60px rgba(74,222,128,0.1)' }}>
            <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-5 sm:mb-6 rounded-xl sm:rounded-2xl flex items-center justify-center animate-float" style={{ background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.25)' }}>
              <CheckCircle size={32} className="sm:hidden" style={{ color: '#4ade80' }} />
              <CheckCircle size={40} className="hidden sm:block" style={{ color: '#4ade80' }} />
            </div>
            <h2 className="text-xl sm:text-3xl font-bold mb-2 sm:mb-3" style={{ color: '#4ade80' }}>Registration Successful</h2>
            <p className="text-sm sm:text-base mb-5 sm:mb-6" style={{ color: '#a8b0c0' }}>
              Team <span className="font-semibold" style={{ color: '#eef0f4' }}>{formData.team_name}</span> is now registered for {EVENT_INFO.name}.
            </p>

            <div className="space-y-3 text-left mb-5 sm:mb-6">
              <div className="p-3 sm:p-4 rounded-xl" style={{ background: 'rgba(90,173,255,0.06)', border: '1px solid rgba(90,173,255,0.15)' }}>
                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: '#5aadff' }}>What's Next?</p>
                <p className="text-xs sm:text-sm" style={{ color: '#a8b0c0' }}>
                  Your unique Join Code will be sent to <span className="break-all" style={{ color: '#5aadff' }}>{formData.college_email}</span> before the event begins.
                </p>
              </div>

              <div className="p-3 sm:p-4 rounded-xl" style={{ background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.15)' }}>
                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: '#fbbf24' }}>Important</p>
                <p className="text-xs sm:text-sm" style={{ color: '#a8b0c0' }}>
                  Keep an eye on your inbox (and spam folder). The code is required to access the contest.
                </p>
              </div>
            </div>

            <div className="pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <p className="text-[10px] sm:text-xs" style={{ color: '#4a5468' }}>
                Questions? Contact the organizing committee.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white overflow-x-hidden">
      <SpaceBackground />

      <div className="relative z-10 min-h-screen flex flex-col items-center px-3 sm:px-4 py-6 sm:py-12">
        <div className="max-w-4xl w-full">

          {/* Header */}
          <div className="text-center mb-6 sm:mb-10">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full mb-4 sm:mb-5" style={{ background: 'rgba(90,173,255,0.1)', border: '1px solid rgba(90,173,255,0.2)' }}>
              <Rocket size={12} className="sm:hidden" style={{ color: '#5aadff' }} />
              <Rocket size={14} className="hidden sm:block" style={{ color: '#5aadff' }} />
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest" style={{ color: '#5aadff' }}>Team Registration</span>
            </div>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-2 sm:mb-4 relative">
              <span className="absolute inset-0 blur-2xl opacity-30" style={{ background: 'linear-gradient(135deg, #5aadff 0%, #8b5cf6 100%)', transform: 'scale(1.1)' }} />
              <span className="relative" style={{ color: '#eef0f4' }}>{EVENT_INFO.name}<span style={{ color: '#5aadff' }}>.</span></span>
            </h1>
            <p className="text-sm sm:text-lg max-w-xl mx-auto px-2" style={{ color: '#8a94a8' }}>
              {EVENT_INFO.tagline}. Assemble your crew and prepare for launch.
            </p>
          </div>

          {/* Event Info Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-6 sm:mb-8">
            {[
              { icon: Calendar, label: 'Date', value: EVENT_INFO.date, color: '#8b5cf6' },
              { icon: Clock, label: 'Duration', value: EVENT_INFO.duration, color: '#f59e0b' },
              { icon: Users, label: 'Team Size', value: EVENT_INFO.teamSize, color: '#10b981' },
              { icon: MapPin, label: 'Venue', value: EVENT_INFO.venue, color: '#3b82f6' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="p-3 sm:p-4 rounded-xl sm:rounded-2xl text-center transition-all duration-300 hover:scale-[1.02] hover:border-opacity-20" style={{ background: 'rgba(10,12,20,0.7)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <Icon size={16} className="mx-auto mb-1.5 sm:mb-2 sm:w-[18px] sm:h-[18px]" style={{ color }} />
                <p className="text-[9px] sm:text-[10px] uppercase tracking-wider mb-0.5" style={{ color: '#6a7488' }}>{label}</p>
                <p className="text-xs sm:text-sm font-semibold" style={{ color: '#eef0f4' }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Mobile: Warning Banner */}
          <div className="lg:hidden mb-4 rounded-xl p-3" style={{ background: 'rgba(248,113,113,0.06)', border: '1px solid rgba(248,113,113,0.12)' }}>
            <p className="text-[11px] flex items-start gap-2" style={{ color: '#fca5a5' }}>
              <AlertTriangle size={14} className="shrink-0 mt-0.5" />
              <span>Each USN can only be registered once. You cannot change teams after registration.</span>
            </p>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">

            {/* Form Card */}
            <div className="lg:col-span-2 order-1 rounded-2xl sm:rounded-3xl p-4 sm:p-8 animate-pulse-glow" style={{ background: 'rgba(10,12,20,0.85)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}>

              {error && (
                <div className="flex items-start gap-2 sm:gap-3 p-3 sm:p-4 rounded-xl mb-5 sm:mb-6" style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.25)' }}>
                  <AlertTriangle size={16} className="shrink-0 mt-0.5" style={{ color: '#f87171' }} />
                  <p className="text-xs sm:text-sm" style={{ color: '#fca5a5' }}>{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-7">

                {/* Team Details */}
                <div>
                  <div className="flex items-center gap-2 mb-4 sm:mb-5 pb-2 sm:pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.25)' }}>
                      <Shield size={12} className="sm:hidden" style={{ color: '#a78bfa' }} />
                      <Shield size={14} className="hidden sm:block" style={{ color: '#a78bfa' }} />
                    </div>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest" style={{ color: '#a78bfa' }}>Team Details</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                    <InputField label="Team Name" name="team_name" value={formData.team_name} onChange={handleChange} placeholder="Team Name" required error={fieldErrors.team_name} />
                    <InputField label="College email id" name="college_email" value={formData.college_email} onChange={handleChange} type="email" placeholder="name.is24@rvce.edu.in" required error={fieldErrors.college_email} />
                  </div>
                </div>

                {/* Captain */}
                <div>
                  <div className="flex items-center gap-2 mb-4 sm:mb-5 pb-2 sm:pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)' }}>
                      <User size={12} className="sm:hidden" style={{ color: '#60a5fa' }} />
                      <User size={14} className="hidden sm:block" style={{ color: '#60a5fa' }} />
                    </div>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest" style={{ color: '#60a5fa' }}>Captain</span>
                    <span className="text-[8px] sm:text-[9px] px-1.5 sm:px-2 py-0.5 rounded-md" style={{ background: 'rgba(59,130,246,0.1)', color: '#60a5fa' }}>Player 1</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                    <InputField label="Full Name" name="p1_name" value={formData.p1_name} onChange={handleChange} placeholder="Name" required error={fieldErrors.p1_name} />
                    <InputField label="USN / Student ID" name="p1_usn" value={formData.p1_usn} onChange={handleChange} placeholder="e.g. 1RV24IS001" required uppercase error={fieldErrors.p1_usn} />
                  </div>
                </div>

                {/* Player 2 */}
                <div>
                  <div className="flex items-center gap-2 mb-4 sm:mb-5 pb-2 sm:pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)' }}>
                      <Users size={12} className="sm:hidden" style={{ color: '#34d399' }} />
                      <Users size={14} className="hidden sm:block" style={{ color: '#34d399' }} />
                    </div>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest" style={{ color: '#34d399' }}>Teammate</span>
                    <span className="text-[8px] sm:text-[9px] px-1.5 sm:px-2 py-0.5 rounded-md" style={{ background: 'rgba(255,255,255,0.05)', color: '#6a7488' }}>Optional</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                    <InputField label="Full Name" name="p2_name" value={formData.p2_name} onChange={handleChange} placeholder="Name" error={fieldErrors.p2_name} />
                    <InputField label="USN / Student ID" name="p2_usn" value={formData.p2_usn} onChange={handleChange} placeholder="e.g. 1RV24IS002" uppercase error={fieldErrors.p2_usn} />
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading || checking}
                  className="w-full py-3.5 sm:py-4 rounded-xl text-sm font-bold tracking-wide transition-all disabled:opacity-50 flex items-center justify-center gap-2 group active:scale-[0.98]"
                  style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', color: '#fff', cursor: (loading || checking) ? 'default' : 'pointer' }}
                >
                  {checking ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span className="text-xs sm:text-sm">Checking...</span>
                    </>
                  ) : loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span className="text-xs sm:text-sm">Registering...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span className="text-xs sm:text-sm">Complete Registration</span>
                      <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Sidebar - Hidden on mobile, shown on lg */}
            <div className="hidden lg:block space-y-4 order-2">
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
                    Use your college email to receive join code
                  </li>
                  <li className="flex gap-2">
                    <span style={{ color: '#5aadff' }}>4.</span>
                    Team names must be unique and appropriate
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

            {/* Mobile: Collapsed Info */}
            <div className="lg:hidden order-3 mt-2">
              <details className="rounded-xl" style={{ background: 'rgba(10,12,20,0.7)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <summary className="p-3 flex items-center justify-between cursor-pointer text-xs font-semibold" style={{ color: '#a8b0c0' }}>
                  <span className="flex items-center gap-2">
                    <Info size={14} style={{ color: '#5aadff' }} /> Registration Guidelines
                  </span>
                  <ChevronRight size={14} className="chevron-icon" style={{ color: '#6a7488' }} />
                </summary>
                <div className="px-3 pb-3">
                  <div className="pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#5aadff' }}>Guidelines</p>
                    <ul className="space-y-1.5 text-xs" style={{ color: '#a8b0c0' }}>
                      <li>• Teams can have 1 or 2 members</li>
                      <li>• Each participant can only be in one team</li>
                      <li>• Use your college email for join code</li>
                      <li>• Team names must be unique</li>
                    </ul>
                  </div>
                </div>
              </details>
            </div>

          </div>

          {/* Footer */}
          <div className="mt-6 sm:mt-10 text-center">
            <p className="text-[10px] sm:text-xs" style={{ color: '#3a4458' }}>
              By registering, you agree to participate fairly and follow contest rules.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
