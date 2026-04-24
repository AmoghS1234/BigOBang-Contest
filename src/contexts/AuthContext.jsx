import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [userProfile, setUserProfile] = useState(null); // { usn, full_name, team_id, role }
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else {
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (uid) => {
    const { data } = await supabase.from('users').select('id, usn, full_name, team_id, role').eq('id', uid).single();
    if (data) {
      setUserProfile(data);
    } else {
      setUserProfile(null);
    }
    setLoading(false);
  };

  // Player auth: anonymous sign-in
  const signInAnonymously = async () => {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
    return data;
  };

  // Player registration: insert profile row
  const registerUser = async (usn, fullName) => {
    const uid = (await supabase.auth.getUser()).data.user?.id;
    if (!uid) throw new Error('No auth session');

    const cleanUsn = usn.trim().toUpperCase();
    const cleanName = fullName.trim();

    const { error } = await supabase.from('users').insert({
      id: uid,
      usn: cleanUsn,
      full_name: cleanName,
      role: 'player'
    });

    if (error) {
      if (error.code === '23505') {
        // Duplicate USN — attempt to reconnect the new anonymous session to the existing USN row
        const { data: success, error: rpcError } = await supabase.rpc('reconnect_session_to_usn', {
          p_usn: cleanUsn,
          p_name: cleanName
        });
        
        if (rpcError || !success) {
          throw new Error('This USN is already registered. Contact an admin if you need to be reconnected manually.');
        }
      } else {
        throw error;
      }
    }

    await fetchProfile(uid);
  };

  // Create team with 6-digit join code
  const createTeam = async (teamName) => {
    const uid = (await supabase.auth.getUser()).data.user?.id;
    if (!uid) throw new Error('No auth session');

    let attempts = 0;
    const maxAttempts = 5;
    while (attempts < maxAttempts) {
      const joinCode = String(Math.floor(100000 + Math.random() * 900000));
      const { data, error } = await supabase.from('teams').insert({
        name: teamName.trim(),
        join_code: joinCode
      }).select('id, join_code').single();

      if (error) {
        if (error.code === '23505') {
          if (error.message?.includes('join_code')) {
            attempts++;
            continue;
          }
          throw new Error('Team name already taken. Pick another.');
        }
        throw error;
      }

      await supabase.from('users').update({ team_id: data.id, role: 'captain' }).eq('id', uid);
      await fetchProfile(uid);
      return data;
    }
    throw new Error('Could not generate a unique join code. Please try again.');
  };

  // Join team by code
  const joinTeam = async (joinCode) => {
    const uid = (await supabase.auth.getUser()).data.user?.id;
    if (!uid) throw new Error('No auth session');

    const { data: team, error } = await supabase.from('teams').select('id, name').eq('join_code', joinCode.trim()).single();
    if (error || !team) throw new Error('Invalid join code. Check with your team captain.');

    await supabase.from('users').update({ team_id: team.id, role: 'player' }).eq('id', uid);
    await fetchProfile(uid);
    return team;
  };

  // Team Management
  const leaveTeam = async () => {
    const uid = (await supabase.auth.getUser()).data.user?.id;
    if (!uid) return;
    await supabase.from('users').update({ team_id: null, role: 'player' }).eq('id', uid);
    await fetchProfile(uid);
  };

  const kickPlayer = async (targetUserId) => {
    const { error } = await supabase.rpc('kick_player', { p_user_id: targetUserId });
    if (error) throw new Error('Failed to kick player. Are you the captain?');
  };

  const disbandTeam = async () => {
    const { error } = await supabase.rpc('disband_team');
    if (error) throw new Error('Failed to disband team.');
    const uid = (await supabase.auth.getUser()).data.user?.id;
    if (uid) await fetchProfile(uid);
  };

  // Admin auth: Google OAuth login + role check
  const loginWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/aezakmi' }
    });
    if (error) throw error;
  };

  // Check if the current Google user is an admin
  const verifyAdminAccess = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    // Check if a users row already exists
    let { data } = await supabase.from('users').select('role').eq('id', user.id).single();

    if (!data) {
      // First-time Google login — auto-create the users row
      const email = user.email || '';
      const displayName = user.user_metadata?.full_name || user.user_metadata?.name || email;
      await supabase.from('users').insert({
        id: user.id,
        usn: email.toUpperCase(),
        full_name: displayName,
        role: 'player' // Default — admin must set role='admin' via SQL
      });
      // Re-fetch
      const { data: newData } = await supabase.from('users').select('role').eq('id', user.id).single();
      data = newData;
    }

    if (data?.role === 'admin') {
      await fetchProfile(user.id);
      return true;
    }

    // Not an admin — sign them out
    await supabase.auth.signOut();
    setSession(null);
    setUserProfile(null);
    return false;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUserProfile(null);
  };

  const userRole = userProfile?.role || null;

  return (
    <AuthContext.Provider value={{
      session, userProfile, userRole, loading, authError, setAuthError, fetchProfile,
      signInAnonymously, registerUser, createTeam, joinTeam,
      leaveTeam, kickPlayer, disbandTeam,
      loginWithGoogle, verifyAdminAccess, logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
