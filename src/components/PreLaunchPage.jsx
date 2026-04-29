import { Clock, LogOut, Users } from 'lucide-react';
import SpaceBackground from './SpaceBackground';
import { useAuth } from '../contexts/AuthContext';
import { useGame } from '../contexts/GameContext';
import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';

const PreLaunchPage = () => {
  const { logout, userProfile, fetchProfile } = useAuth();
  const { teamName } = useGame();
  
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (!userProfile?.team_id || !userProfile?.id) return;
    
    let isSubscribed = true;

    const fetchMembers = async () => {
      const { data } = await supabase.from('users').select('*').eq('team_id', userProfile.team_id);
      if (data && isSubscribed) {
        setMembers(data);
      }
    };

    fetchMembers();
    const interval = setInterval(fetchMembers, 5000);
    return () => { 
      isSubscribed = false;
      clearInterval(interval);
    };
  }, [userProfile?.team_id, userProfile?.id]);

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center relative overflow-hidden bg-black text-white">
      <SpaceBackground />
      <div className="relative z-10 flex flex-col items-center p-10 rounded-3xl max-w-2xl w-full" style={{ background: 'rgba(20, 25, 45, 0.4)', border: '1px solid rgba(255,255,255,0.05)' }}>
        <Clock size={48} className="mb-6 animate-pulse" style={{ color: '#5aadff' }} />
        <h1 className="text-2xl font-bold tracking-tight mb-2 text-center text-white">
          Contest Not Started
        </h1>
        <p className="text-sm text-center mb-6 text-gray-400">
          The contest will begin when the admin starts the event. Stay on this page — it will automatically update.
        </p>

        <div className="w-full p-5 rounded-xl mb-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Users size={18} className="text-blue-400" />
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Your Team</p>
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
                </div>
              </div>
            ))}
          </div>
        </div>

        <button onClick={logout} className="w-full py-3 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
          style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171', cursor: 'pointer' }}>
          <LogOut size={14} /> Logout
        </button>
        
        <div className="mt-6 flex items-center gap-3 text-xs uppercase tracking-widest" style={{ color: '#6a7488' }}>
            <span className="w-2 h-2 rounded-full animate-ping" style={{ background: '#5aadff' }}></span>
            Awaiting Admin Authorization...
        </div>
      </div>
    </div>
  );
};

export default PreLaunchPage;
