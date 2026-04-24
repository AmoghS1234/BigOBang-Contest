import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { User, Users } from 'lucide-react';

const AccountWidget = () => {
    const { userProfile, session } = useAuth();
    const [teamMembers, setTeamMembers] = useState([]);
    const [expanded, setExpanded] = useState(false);
    const [teamData, setTeamData] = useState(null);

    useEffect(() => {
        if (expanded && userProfile?.team_id) {
            fetchMembers();
        }
    }, [expanded, userProfile]);

    const fetchMembers = async () => {
        const { data } = await supabase.from('users').select('usn, full_name, role').eq('team_id', userProfile.team_id);
        if (data) setTeamMembers(data);
        
        const { data: td } = await supabase.from('teams').select('name').eq('id', userProfile.team_id).single();
        if (td) setTeamData(td);
    };

    if (!userProfile) return null;

    return (
        <div className="absolute top-6 right-8" style={{ zIndex: 100 }}>
            <button onClick={() => setExpanded(!expanded)} 
                className="flex items-center gap-2 px-4 py-2 rounded-full transition-colors backdrop-blur-md shadow-lg"
                style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>
                <User size={16} style={{ color: '#5aadff' }} />
                <span className="text-sm font-medium tracking-wide" style={{ color: '#eef0f4' }}>{userProfile.usn}</span>
            </button>
            
            {expanded && (
                <div className="absolute top-full right-0 mt-3 w-64 rounded-2xl p-5 shadow-2xl backdrop-blur-xl" 
                     style={{ background: 'rgba(10,12,20,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <h3 className="text-[10px] uppercase tracking-[0.2em] mb-4 flex items-center gap-2" style={{ color: '#8a94a8' }}>
                        <Users size={12} /> {teamData ? teamData.name : 'Team Roster'}
                    </h3>
                    <div className="space-y-3">
                        {teamMembers.map(member => (
                            <div key={member.usn} className="flex flex-col pb-3 border-b last:border-b-0 last:pb-0" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                                <span className="text-sm font-medium truncate" style={{ color: '#eef0f4' }}>{member.full_name}</span>
                                <div className="flex items-center gap-2 mt-1">
                                   <span className="text-[10px] font-mono" style={{ color: '#6a7488' }}>{member.usn}</span>
                                   <span className="text-[9px] uppercase px-1.5 py-0.5 rounded-sm" 
                                        style={{ 
                                            background: member.role === 'captain' ? 'rgba(90,173,255,0.15)' : 'rgba(255,255,255,0.05)',
                                            color: member.role === 'captain' ? '#5aadff' : '#8a94a8'
                                        }}>
                                        {member.role}
                                   </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
export default AccountWidget;
