import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Rocket, ShieldCheck } from 'lucide-react';

const Login = () => {
  const [loading, setLoading] = useState(false);
  const { loginWithGoogle, authError, setAuthError } = useAuth();

  const handleLogin = async () => {
    setAuthError(null);
    setLoading(true);
    try {
      await loginWithGoogle();
      // Browser will redirect to Google immediately
    } catch (err) {
      setAuthError(err.message || 'Failed to initiate secure handshake.');
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen relative flex items-center justify-center overflow-hidden bg-black text-white selection:bg-accent/30 z-10">
      {/* Glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="relative z-10 w-full max-w-sm p-8 flex flex-col items-center">
        <div className="mb-8 p-4 rounded-3xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <Rocket size={32} style={{ color: '#5aadff' }} />
        </div>
        
        <h1 className="text-3xl tracking-tight font-bold mb-2 text-center" style={{ color: '#eef0f4' }}>Odyssey Access</h1>
        <p className="text-sm mb-10 text-center" style={{ color: '#8a94a8' }}>Authenticate via your college communications array to initiate sync.</p>

        {authError && (
            <div className="w-full mb-6 p-4 rounded-xl flex items-center justify-center text-center text-sm font-medium animate-pulse" 
                 style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171' }}>
                {authError}
            </div>
        )}

        <button 
            onClick={handleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3 rounded-lg text-sm font-medium transition-all hover:bg-opacity-80 disabled:opacity-50"
            style={{ background: '#eef0f4', color: '#0a0c14' }}
        >
            <ShieldCheck size={18} />
            {loading ? 'Initiating Handshake...' : 'Authenticate via Google Workspace'}
        </button>
        
        <p className="mt-6 text-xs text-center uppercase tracking-widest" style={{ color: '#4a5468' }}>
            Restricted to authorized <span style={{ color: '#8a94a8' }}>@rvce.edu.in</span> personnel
        </p>
      </div>
    </div>
  );
};

export default Login;
