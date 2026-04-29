import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Rocket } from 'lucide-react';

const Login = () => {
  const { loginWithCredentials, authError, setAuthError, loading: authLoading, session, userProfile } = useAuth();
  const navigate = useNavigate();
  const [usn, setUsn] = useState('');
  const [teamCode, setTeamCode] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session && userProfile && userProfile.team_id) {
      navigate('/');
    }
  }, [session, userProfile, navigate]);

  const handleLogin = async () => {
    if (!usn.trim() || !teamCode.trim()) return;
    setLoading(true);
    setAuthError(null);
    try {
      await loginWithCredentials(usn, teamCode);
    } catch (err) {
      setAuthError(err.message);
    }
    setLoading(false);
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

        {/* Logo */}
        <div className="mb-10 flex flex-col items-center">
          <div className="p-4 rounded-3xl mb-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <Rocket size={32} style={{ color: '#5aadff' }} />
          </div>
          <h1 className="text-3xl tracking-tight font-bold mb-1 text-center text-white">Big-O Bang</h1>
          <p className="text-sm text-center text-gray-500">Algorithm Contest</p>
        </div>

        {/* Error Message */}
        {authError && (
          <div className="w-full mb-6 p-4 rounded-xl text-sm font-medium text-center"
               style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171' }}>
            {authError}
          </div>
        )}

        {/* Login Form */}
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">USN (College ID)</label>
            <input
              type="text" value={usn} onChange={e => setUsn(e.target.value)}
              placeholder="1RV24ISXXX"
              className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-colors focus:border-blue-500/50 uppercase"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
              onKeyDown={e => e.key === 'Enter' && document.getElementById('team-code-input')?.focus()}
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Team Code</label>
            <input
              id="team-code-input"
              type="text" value={teamCode} onChange={e => setTeamCode(e.target.value)}
              placeholder="6-digit code" maxLength={6}
              className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none text-center font-mono text-2xl tracking-[0.5em] transition-colors focus:border-blue-500/50"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
          </div>
          <button onClick={handleLogin} disabled={loading || !usn.trim() || teamCode.trim().length !== 6}
            className="w-full py-3.5 rounded-xl text-sm font-bold transition-all disabled:opacity-40 mt-2"
            style={{ background: '#5aadff', color: '#000', cursor: 'pointer' }}
          >
            {loading ? 'Authenticating...' : 'Launch'}
          </button>
        </div>

        <p className="text-[11px] text-gray-600 text-center mt-8">
          Enter the USN and team code provided by the contest admin.
        </p>
      </div>
    </div>
  );
};

export default Login;
