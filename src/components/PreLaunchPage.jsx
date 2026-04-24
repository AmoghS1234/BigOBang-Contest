import { Clock, LogOut, Users } from 'lucide-react';
import SpaceBackground from './SpaceBackground';
import { useAuth } from '../contexts/AuthContext';
import { useGame } from '../contexts/GameContext';
import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';

const PreLaunchPage = () => {
  const { logout, userProfile, leaveTeam, kickPlayer, disbandTeam, fetchProfile } = useAuth();
  const { teamName } = useGame();
  
  const [members, setMembers] = useState([]);
  const [loadingAction, setLoadingAction] = useState(null);

  useEffect(() => {
    if (!userProfile?.team_id || !userProfile?.id) return;
    
    let isSubscribed = true;

    const fetchMembers = async () => {
      const { data } = await supabase.from('users').select('*').eq('team_id', userProfile.team_id);
      if (data && isSubscribed) {
        // Did we get kicked?
        const amIStillHere = data.find(m => m.id === userProfile.id);
        if (!amIStillHere) {
          // Gracefully fetch our own profile to update Context, which will redirect us back to Login
          if (fetchProfile) fetchProfile(userProfile.id);
        } else {
          setMembers(data);
        }
      }
    };

    fetchMembers();
    const interval = setInterval(fetchMembers, 3000);
    return () => { 
      isSubscribed = false;
      clearInterval(interval);
    };
  }, [userProfile?.team_id, userProfile?.id, fetchProfile]);

  const handleAction = async (actionFn, actionName) => {
    if (!confirm(`Are you sure you want to ${actionName}?`)) return;
    setLoadingAction(actionName);
    try {
      await actionFn();
      if (['leave', 'disband'].includes(actionName)) {
        if (fetchProfile) fetchProfile(userProfile.id);
      }
    } catch (e) {
      alert(e.message);
    }
    setLoadingAction(null);
  };

  const isCaptain = userProfile?.role === 'captain';

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center relative overflow-hidden bg-black text-white">
      <SpaceBackground />
      <div className="relative z-10 flex flex-col items-center p-10 rounded-3xl max-w-2xl w-full" style={{ background: 'rgba(20, 25, 45, 0.4)', border: '1px solid rgba(255,255,255,0.05)' }}>
        <Clock size={48} className="mb-6 animate-pulse" style={{ color: '#5aadff' }} />
        <h1 className="text-2xl font-bold tracking-tight mb-2 text-center text-white">
          Waiting for Launch
        </h1>
        <p className="text-sm text-center mb-6 text-gray-400">
          The contest hasn't started yet. Sit tight — the admin will begin the event shortly.
        </p>

        <div className="w-full p-5 rounded-xl mb-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Users size={18} className="text-blue-400" />
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Your Team {isCaptain && '(Captain)'}</p>
                <p className="text-base font-medium text-white">{teamName || 'Loading...'}</p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-white/5">
            <p className="text-xs text-gray-400 font-medium mb-1">Roster</p>
            {members.map(m => (
              <div key={m.id} className="flex items-center justify-between px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-200">{m.full_name}</span>
                  <span className="text-xs text-gray-500 uppercase tracking-wider">{m.usn}</span>
                  {m.role === 'captain' && <span className="text-[9px] px-1.5 py-0.5 rounded text-blue-300 font-bold uppercase tracking-wider" style={{ background: 'rgba(59, 130, 246, 0.15)' }}>CAP</span>}
                </div>
                {isCaptain && m.id !== userProfile.id && (
                  <button 
                    onClick={() => handleAction(() => kickPlayer(m.id), 'kick player')}
                    disabled={loadingAction !== null}
                    className="text-xs text-red-500 hover:text-red-400 transition-colors bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded"
                  >
                    Kick
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="w-full flex gap-3 mb-8">
           {isCaptain ? (
              <button 
                onClick={() => handleAction(disbandTeam, 'disband')}
                disabled={loadingAction !== null}
                className="flex-1 py-3 rounded-lg text-sm transition-colors"
                style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444' }}
              >
                {loadingAction === 'disband' ? 'Disbanding...' : 'Disband Team'}
              </button>
           ) : (
              <button 
                onClick={() => handleAction(leaveTeam, 'leave')}
                disabled={loadingAction !== null}
                className="flex-1 py-3 rounded-lg text-sm transition-colors"
                style={{ background: 'rgba(249, 115, 22, 0.08)', border: '1px solid rgba(249, 115, 22, 0.2)', color: '#f97316' }}
              >
                {loadingAction === 'leave' ? 'Leaving...' : 'Leave Team'}
              </button>
           )}
        </div>
        
        <div className="flex items-center gap-3 text-xs uppercase tracking-widest" style={{ color: '#6a7488' }}>
            <span className="w-2 h-2 rounded-full animate-ping" style={{ background: '#5aadff' }}></span>
            Awaiting Admin Authorization...
        </div>
      </div>
    </div>
  );
};

export default PreLaunchPage;
