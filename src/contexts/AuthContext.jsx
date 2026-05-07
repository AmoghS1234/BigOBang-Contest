import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';

const AuthContext = createContext({});

const SESSION_KEY = 'odyssey_session';

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);       // { userId, teamId } or { isAdmin: true }
  const [userProfile, setUserProfile] = useState(null); // { id, usn, full_name, team_id, role }
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // ─── Restore session from localStorage on mount ────────────
  useEffect(() => {
    const restore = async () => {
      try {
        const stored = localStorage.getItem(SESSION_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);

          // Admin session
          if (parsed?.isAdmin) {
            setSession(parsed);
            setUserProfile({ id: 'admin', usn: 'ADMIN', full_name: 'Contest Admin', team_id: null, role: 'admin' });
            setLoading(false);
            return;
          }

          // Student session
          if (parsed?.userId && parsed?.teamId) {
            setSession(parsed);
            try {
              await fetchProfile(parsed.userId);
            } catch (e) {
              console.error('Failed to fetch profile:', e);
              localStorage.removeItem(SESSION_KEY);
              setSession(null);
              setLoading(false);
            }
            return;
          }
        }
      } catch (e) {
        localStorage.removeItem(SESSION_KEY);
      }
      setLoading(false);
    };
    restore();
  }, []);

  // ─── Fetch user profile from Supabase ──────────────────────
  const fetchProfile = async (userId) => {
    const { data } = await supabase
      .from('users')
      .select('id, usn, full_name, team_id, role')
      .eq('id', userId)
      .single();

    if (data) {
      setUserProfile(data);
    } else {
      setUserProfile(null);
      localStorage.removeItem(SESSION_KEY);
      setSession(null);
    }
    setLoading(false);
  };

  // ─── Student Login: USN + Team Code ────────────────────────
  const loginWithCredentials = async (usn, teamCode) => {
    const cleanUsn = usn.trim().toUpperCase();
    const cleanCode = teamCode.trim();

    // 1. Look up the user by USN
    const { data: user, error: userErr } = await supabase
      .from('users')
      .select('id, usn, full_name, team_id, role')
      .eq('usn', cleanUsn)
      .single();

    if (userErr || !user) {
      throw new Error('USN not found. Contact the admin if you believe this is an error.');
    }

    if (!user.team_id) {
      throw new Error('You are not assigned to any team. Contact the admin.');
    }

    // 2. Look up the team and verify join code
    const { data: team, error: teamErr } = await supabase
      .from('teams')
      .select('id, join_code')
      .eq('id', user.team_id)
      .single();

    if (teamErr || !team) {
      throw new Error('Team not found. Contact the admin.');
    }

    if (team.join_code !== cleanCode) {
      throw new Error('Invalid team code. Double-check and try again.');
    }

    // 3. Success — save session
    const sess = { userId: user.id, teamId: user.team_id };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    setSession(sess);
    setUserProfile(user);
  };

  // ─── Admin Login: Password-based (verified server-side) ────
  const loginAsAdmin = (password) => {
    const sess = { isAdmin: true, adminToken: password };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    setSession(sess);
    setUserProfile({ id: 'admin', usn: 'ADMIN', full_name: 'Contest Admin', team_id: null, role: 'admin' });
  };

  // ─── Logout ────────────────────────────────────────────────
  const logout = async () => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setUserProfile(null);
  };

  const userRole = userProfile?.role || null;

  return (
    <AuthContext.Provider value={{
      session, userProfile, userRole, loading, authError, setAuthError, fetchProfile,
      loginWithCredentials, loginAsAdmin, logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
