import { useState, useEffect } from 'react';
import { ShieldAlert, Users, Rocket, Target, Activity } from 'lucide-react';
import { useGame } from '../contexts/GameContext';

const AdminDashboard = () => {
  const { grantHint } = useGame();
  const [password, setPassword] = useState('');
  const [auth, setAuth] = useState(false);

  // Fake team data for scaffold
  const [teams, setTeams] = useState([
    { id: 1, name: 'Team Alpha', progress: 71, status: 'Online', lastActive: '2m ago' },
    { id: 2, name: 'Team Bravo', progress: 43, status: 'Online', lastActive: 'Just now' },
    { id: 3, name: 'Team Charlie', progress: 100, status: 'Completed', lastActive: '15m ago' },
    { id: 4, name: 'Team Delta', progress: 14, status: 'Offline', lastActive: '2h ago' }
  ]);

  const authenticate = (e) => {
    e.preventDefault();
    if (password === 'admin123') setAuth(true);
    else alert('Invalid credentials');
  };

  if (!auth) {
    return (
      <div className="flex-1 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.3)' }}>
        <div className="p-8 rounded-2xl w-full max-w-sm" style={{ background: 'rgba(10,12,20,0.95)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="flex justify-center mb-6">
            <ShieldAlert size={40} style={{ color: '#fbbf24' }} />
          </div>
          <h2 className="text-center text-xl font-bold mb-6" style={{ color: '#eef0f4' }}>Restricted Access</h2>
          <form onSubmit={authenticate} className="space-y-4">
            <input 
              type="password" 
              placeholder="Authorization Code" 
              value={password}
              onChange={v => setPassword(v.target.value)}
              className="w-full px-4 py-3 rounded-lg text-sm transition-all focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#eef0f4' }}
            />
            <button type="submit" className="w-full py-3 rounded-lg text-sm font-semibold transition-colors"
                style={{ background: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.2)', cursor: 'pointer' }}>
              Access Mainframe
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="max-w-5xl mx-auto px-8 pt-12 pb-24">
        
        <div className="flex items-center gap-3 mb-10">
          <ShieldAlert size={28} style={{ color: '#fbbf24' }} />
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: '#eef0f4' }}>Ground Control Override</h1>
            <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Administration Panel</p>
          </div>
        </div>

        {/* Global Controls */}
        <div className="grid grid-cols-3 gap-6 mb-12">
          
          <div className="p-6 rounded-2xl flex flex-col items-center justify-center text-center" style={{ background: 'rgba(90,173,255,0.05)', border: '1px solid rgba(90,173,255,0.1)' }}>
            <Activity className="mb-3" style={{ color: '#5aadff' }} size={24} />
            <h3 className="text-sm font-semibold mb-1" style={{ color: '#eef0f4' }}>Game State</h3>
            <p className="text-xs mb-4" style={{ color: '#8a94a8' }}>Active (Phase 1)</p>
            <div className="flex gap-2 w-full">
               <button className="flex-1 py-1.5 rounded text-xs" style={{ background: 'rgba(255,255,255,0.03)', color: '#a8b0c0' }}>Pause</button>
               <button className="flex-1 py-1.5 rounded text-xs" style={{ background: 'rgba(251,191,36,0.1)', color: '#fbbf24' }}>Sabotage</button>
            </div>
          </div>

          <div className="p-6 rounded-2xl flex flex-col items-center justify-center text-center" style={{ background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.1)' }}>
            <Target className="mb-3" style={{ color: '#4ade80' }} size={24} />
            <h3 className="text-sm font-semibold mb-1" style={{ color: '#eef0f4' }}>Tactical Reserves</h3>
            <p className="text-xs mb-4" style={{ color: '#8a94a8' }}>Grant global hint to all online teams</p>
            <button onClick={() => { grantHint(); alert("Hint pushed to all active teams!"); }} className="w-full py-1.5 rounded text-xs" style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80' }}>
               Deploy Global Hint
            </button>
          </div>

          <div className="p-6 rounded-2xl flex flex-col items-center justify-center text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <Users className="mb-3" style={{ color: '#a8b0c0' }} size={24} />
            <h3 className="text-sm font-bold text-3xl mb-1" style={{ color: '#eef0f4' }}>{teams.length}</h3>
            <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Total Registered Teams</p>
          </div>
          
        </div>

        {/* Leaderboard Scaffold */}
        <h2 className="text-sm uppercase tracking-wider font-semibold mb-4" style={{ color: '#eef0f4' }}>Active Fleets</h2>
        <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.05)' }}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)', color: '#6a7488', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                <th className="p-4 font-medium min-w-[200px]">Team Name</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium w-full">Hull Integrity</th>
                <th className="p-4 font-medium text-right shrink-0 whitespace-nowrap">Last Pulse</th>
              </tr>
            </thead>
            <tbody>
              {teams.sort((a,b) => b.progress - a.progress).map((team, idx) => (
                <tr key={team.id} style={{ borderTop: '1px solid rgba(255,255,255,0.02)', background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                  <td className="p-4 text-sm font-medium" style={{ color: '#eef0f4' }}>{team.name}</td>
                  <td className="p-4">
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full" 
                          style={{ 
                            background: team.status === 'Online' ? 'rgba(90,173,255,0.1)' : team.status === 'Completed' ? 'rgba(74,222,128,0.1)' : 'rgba(255,255,255,0.05)', 
                            color: team.status === 'Online' ? '#5aadff' : team.status === 'Completed' ? '#4ade80' : '#6a7488' 
                          }}>
                      {team.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold w-10" style={{ color: team.progress === 100 ? '#4ade80' : '#eef0f4' }}>{team.progress}%</span>
                      <div className="h-1.5 rounded-full bg-black flex-1 overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                        <div className="h-full rounded-full" style={{ width: `${team.progress}%`, background: team.progress === 100 ? '#4ade80' : '#5aadff' }} />
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs text-right whitespace-nowrap" style={{ color: '#6a7488' }}>{team.lastActive}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
