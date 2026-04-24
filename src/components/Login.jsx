import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Rocket, Plus, LogIn, Copy, Check, ArrowLeft } from 'lucide-react';

const Login = () => {
  const { session, userProfile, authError, setAuthError, signInAnonymously, registerUser, createTeam, joinTeam, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('identity'); // identity | teamChoice | createTeam | joinTeam | done
  const [name, setName] = useState('');
  const [usn, setUsn] = useState('');
  const [teamName, setTeamName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [createdCode, setCreatedCode] = useState('');
  const [createdTeamName, setCreatedTeamName] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Auto-advance step based on profile state
  useEffect(() => {
    if (userProfile?.team_id) {
      // Already has team — they should be in the contest!
      navigate('/');
      return;
    }
    if (userProfile && !userProfile.team_id && step === 'identity') {
      setStep('teamChoice');
    }
  }, [userProfile, step, navigate]);

  const handleRegister = async () => {
    if (!name.trim() || !usn.trim()) return;
    setLoading(true);
    setAuthError(null);
    try {
      if (!session) await signInAnonymously();
      await registerUser(usn, name);
      setStep('teamChoice');
    } catch (err) {
      setAuthError(err.message);
    }
    setLoading(false);
  };

  const handleCreateTeam = async () => {
    if (!teamName.trim()) return;
    setLoading(true);
    setAuthError(null);
    try {
      const result = await createTeam(teamName);
      setCreatedCode(result.join_code);
      setCreatedTeamName(teamName.trim());
      setStep('done');
    } catch (err) {
      setAuthError(err.message);
    }
    setLoading(false);
  };

  const handleJoinTeam = async () => {
    if (!joinCode.trim()) return;
    setLoading(true);
    setAuthError(null);
    try {
      await joinTeam(joinCode);
      // userProfile will update and useEffect will redirect
    } catch (err) {
      setAuthError(err.message);
    }
    setLoading(false);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(createdCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (authLoading) {
    return (
      <div className="h-screen w-screen bg-black flex items-center justify-center text-white">
        <div className="w-6 h-6 rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen w-screen relative flex items-center justify-center overflow-hidden bg-black text-white z-10">

      <div className="relative z-10 w-full max-w-md p-8">
        <div className="mb-8 flex flex-col items-center">
          <div className="p-4 rounded-3xl mb-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <Rocket size={32} style={{ color: '#5aadff' }} />
          </div>
          <h1 className="text-3xl tracking-tight font-bold mb-1 text-center text-white">Odyssey</h1>
          <p className="text-sm text-center text-gray-500">Algorithm Contest Registration</p>
        </div>

        {authError && (
          <div className="w-full mb-6 p-4 rounded-xl text-sm font-medium text-center"
               style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171' }}>
            {authError}
          </div>
        )}

        {/* Step 1: Identity */}
        {step === 'identity' && (
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Full Name</label>
              <input
                type="text" value={name} onChange={e => setName(e.target.value)}
                placeholder="Name"
                className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-colors focus:border-blue-500/50"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                onKeyDown={e => e.key === 'Enter' && handleRegister()}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">USN (College ID)</label>
              <input
                type="text" value={usn} onChange={e => setUsn(e.target.value)}
                placeholder="1RV24ISXXX"
                className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-colors focus:border-blue-500/50 uppercase"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                onKeyDown={e => e.key === 'Enter' && handleRegister()}
              />
            </div>
            <button onClick={handleRegister} disabled={loading || !name.trim() || !usn.trim()}
              className="w-full py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-40"
              style={{ background: '#5aadff', color: '#000' }}
            >
              {loading ? 'Registering...' : 'Continue'}
            </button>
          </div>
        )}

        {/* Step 2: Team Choice */}
        {step === 'teamChoice' && (
          <div className="space-y-4">
            <p className="text-sm text-gray-400 text-center mb-4">
              Welcome, <span className="text-white font-medium">{userProfile?.full_name || name}</span>. Now join or create a team.
            </p>
            <button onClick={() => { setAuthError(null); setStep('createTeam'); }}
              className="w-full flex items-center justify-center gap-3 py-4 rounded-xl text-sm font-bold transition-all hover:scale-[1.02]"
              style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)', color: '#4ade80' }}>
              <Plus size={18} /> Create a New Team
            </button>
            <button onClick={() => { setAuthError(null); setStep('joinTeam'); }}
              className="w-full flex items-center justify-center gap-3 py-4 rounded-xl text-sm font-bold transition-all hover:scale-[1.02]"
              style={{ background: 'rgba(90,173,255,0.1)', border: '1px solid rgba(90,173,255,0.2)', color: '#5aadff' }}>
              <LogIn size={18} /> Join Existing Team
            </button>
          </div>
        )}

        {/* Step 3a: Create Team */}
        {step === 'createTeam' && (
          <div className="space-y-4">
            <button onClick={() => setStep('teamChoice')} className="flex items-center gap-1 text-xs text-gray-500 hover:text-white transition mb-2">
              <ArrowLeft size={12} /> Back
            </button>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Team Name</label>
              <input type="text" value={teamName} onChange={e => setTeamName(e.target.value)}
                placeholder="e.g. Quantum Falcons"
                className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-colors focus:border-green-500/50"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                onKeyDown={e => e.key === 'Enter' && handleCreateTeam()}
              />
            </div>
            <button onClick={handleCreateTeam} disabled={loading || !teamName.trim()}
              className="w-full py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-40"
              style={{ background: '#4ade80', color: '#000' }}>
              {loading ? 'Creating...' : 'Create Team'}
            </button>
          </div>
        )}

        {/* Step 3b: Join Team */}
        {step === 'joinTeam' && (
          <div className="space-y-4">
            <button onClick={() => setStep('teamChoice')} className="flex items-center gap-1 text-xs text-gray-500 hover:text-white transition mb-2">
              <ArrowLeft size={12} /> Back
            </button>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">6-Digit Join Code</label>
              <input type="text" value={joinCode} onChange={e => setJoinCode(e.target.value)}
                placeholder="e.g. 482917" maxLength={6}
                className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none text-center font-mono text-2xl tracking-[0.5em] transition-colors focus:border-blue-500/50"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                onKeyDown={e => e.key === 'Enter' && handleJoinTeam()}
              />
            </div>
            <button onClick={handleJoinTeam} disabled={loading || joinCode.trim().length !== 6}
              className="w-full py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-40"
              style={{ background: '#5aadff', color: '#000' }}>
              {loading ? 'Joining...' : 'Join Team'}
            </button>
          </div>
        )}

        {/* Step 4: Team Created — Show Join Code */}
        {step === 'done' && createdCode && (
          <div className="flex flex-col items-center space-y-6">
            <div className="p-6 rounded-2xl w-full text-center" style={{ background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.15)' }}>
              <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-2">Your Team Join Code</p>
              <p className="text-5xl font-mono font-bold text-green-400 tracking-[0.3em] mb-4">{createdCode}</p>
              <p className="text-xs text-gray-500 mb-4">Share this code with your teammates so they can join.</p>
              <button onClick={copyCode} className="flex items-center gap-2 mx-auto px-4 py-2 rounded-lg text-xs font-bold transition bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10">
                {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy Code</>}
              </button>
            </div>
            <p className="text-sm text-gray-400">Team: <span className="text-white font-medium">{createdTeamName}</span></p>
            <p className="text-xs text-gray-500">The page will update once the admin starts the event.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
