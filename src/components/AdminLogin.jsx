import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ShieldAlert } from 'lucide-react';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

const AdminLogin = () => {
  const { loginAsAdmin, loading } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [checking, setChecking] = useState(false);

  const handleLogin = async () => {
    if (!password.trim()) return;
    setChecking(true);
    setError(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.message || 'Invalid password.');
      } else {
        loginAsAdmin(password);
      }
    } catch (err) {
      setError('Cannot reach server. Is the backend running?');
    }
    setChecking(false);
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-black text-white">
        <p className="text-sm text-gray-500 animate-pulse">Loading...</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen relative flex items-center justify-center overflow-hidden bg-black text-white z-10">
      <div className="relative z-10 w-full max-w-sm p-8 flex flex-col items-center">
        <div className="mb-6 p-4 rounded-2xl" style={{ background: 'rgba(248,113,113,0.05)', border: '1px solid rgba(248,113,113,0.15)' }}>
          <ShieldAlert size={32} style={{ color: '#f87171' }} />
        </div>

        <h1 className="text-2xl font-bold mb-1 text-white">Admin Access</h1>
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-8">Restricted Area</p>

        {error && (
          <div className="w-full mb-6 p-4 rounded-xl text-sm font-medium text-center"
               style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171' }}>
            {error}
          </div>
        )}

        <div className="w-full mb-4">
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter admin password"
            className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-colors focus:border-red-500/50"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
        </div>

        <button
          onClick={handleLogin}
          disabled={checking || !password.trim()}
          className="w-full flex items-center justify-center gap-3 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-40"
          style={{ background: '#f87171', color: '#000', cursor: 'pointer' }}
        >
          {checking ? 'Verifying...' : 'Authenticate'}
        </button>

        <p className="mt-6 text-[10px] text-gray-600 text-center uppercase tracking-widest">
          Admin password is verified server-side.
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
