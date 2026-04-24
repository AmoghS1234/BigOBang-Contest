import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ShieldAlert, LogOut } from 'lucide-react';

const AdminLogin = () => {
  const { session, userRole, loading, loginWithGoogle, verifyAdminAccess, logout } = useAuth();
  const [error, setError] = useState(null);
  const [checking, setChecking] = useState(false);

  // When user lands back here after Google OAuth redirect, verify admin access
  useEffect(() => {
    if (session && !userRole && !checking) {
      setChecking(true);
      verifyAdminAccess().then(isAdmin => {
        if (!isAdmin) {
          setError('Access denied. This Google account is not registered as an admin.');
        }
        setChecking(false);
      });
    }
  }, [session, userRole]);

  const handleLogin = async () => {
    setError(null);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading || checking) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-black text-white">
        <p className="text-sm text-gray-500 animate-pulse">Verifying admin credentials...</p>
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

        <button
          onClick={handleLogin}
          className="w-full flex items-center justify-center gap-3 py-3 rounded-xl text-sm font-bold transition-all hover:bg-opacity-80"
          style={{ background: '#eef0f4', color: '#0a0c14' }}
        >
          Sign in with Google
        </button>

        <p className="mt-6 text-[10px] text-gray-600 text-center uppercase tracking-widest">
          Only pre-configured admin accounts are allowed.
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
