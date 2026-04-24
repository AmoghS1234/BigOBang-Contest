import { useState, useEffect } from 'react';
import { ArrowLeft, Radio, Play, Square, Clock } from 'lucide-react';
import { supabase } from '../services/supabaseClient';

const HINT_PROBLEMS = [
  { id: 'hint-1', name: 'Shield Harmonics', stage: 1, difficulty: 'Easy' },
  { id: 'hint-2', name: 'Gravimetric Cycles', stage: 2, difficulty: 'Medium' },
  { id: 'hint-3', name: 'Core Cascade', stage: 3, difficulty: 'Hard' }
];

const HintBroadcastPanel = ({ onClose }) => {
  const [selectedHint, setSelectedHint] = useState('');
  const [duration, setDuration] = useState(5);
  const [currentBroadcast, setCurrentBroadcast] = useState(null);

  useEffect(() => {
    fetchGlobalMessage();
    const inv = setInterval(fetchGlobalMessage, 2000);
    return () => clearInterval(inv);
  }, []);

  const fetchGlobalMessage = async () => {
    const { data } = await supabase.from('global_settings').select('global_message').eq('id', 1).single();
    if (data && data.global_message) {
      try {
        const parsed = JSON.parse(data.global_message);
        if (parsed.type === 'HINT' && parsed.expiresAt > Date.now()) {
          setCurrentBroadcast(parsed);
          return;
        }
      } catch (e) {
          // not json
      }
    }
    setCurrentBroadcast(null);
  };

  const startBroadcast = async () => {
    if (!selectedHint) return alert("Select a hint problem first");
    const expiresAt = Date.now() + (duration * 60 * 1000);
    
    const { data } = await supabase.from('global_settings').select('global_message').eq('id', 1).single();
    let currentMsg = {};
    if (data?.global_message) { try { currentMsg = JSON.parse(data.global_message); } catch {} }
    
    const hintObj = HINT_PROBLEMS.find(h => h.id === selectedHint);
    
    currentMsg.type = 'HINT';
    currentMsg.id = selectedHint;
    currentMsg.stage = hintObj.stage;
    currentMsg.expiresAt = expiresAt;

    await supabase.from('global_settings').update({ global_message: JSON.stringify(currentMsg) }).eq('id', 1);
    fetchGlobalMessage();
  };

  const stopBroadcast = async () => {
    const { data } = await supabase.from('global_settings').select('global_message').eq('id', 1).single();
    let currentMsg = {};
    if (data?.global_message) { try { currentMsg = JSON.parse(data.global_message); } catch {} }
    
    delete currentMsg.type;
    delete currentMsg.id;
    delete currentMsg.expiresAt;

    await supabase.from('global_settings').update({ global_message: JSON.stringify(currentMsg) }).eq('id', 1);
    fetchGlobalMessage();
  };

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="max-w-7xl mx-auto px-8 pt-12 pb-24">
        
        <button onClick={onClose} className="flex items-center gap-2 mb-8 text-sm transition-colors hover:text-white" style={{ color: '#8a94a8' }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <div className="flex items-center gap-3 mb-10">
          <Radio size={28} style={{ color: '#4ade80' }} className={currentBroadcast ? 'animate-pulse' : ''} />
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: '#eef0f4' }}>Hint Broadcast Terminal</h1>
            <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Selectively deploy hint puzzles to all active fleets.</p>
          </div>
        </div>

        {currentBroadcast && (
            <div className="mb-10 p-6 rounded-2xl flex items-center justify-between" style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)' }}>
                <div>
                   <h2 className="text-lg font-bold mb-1" style={{ color: '#4ade80' }}>ACTIVE BROADCAST DETECTED</h2>
                   <p className="text-sm" style={{ color: '#eef0f4' }}>Transmitting <strong>{currentBroadcast.id}</strong></p>
                   <p className="text-xs mt-1" style={{ color: '#8a94a8' }}>Automatically expires at {new Date(currentBroadcast.expiresAt).toLocaleTimeString()}</p>
                </div>
                <button onClick={stopBroadcast} className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all shadow-[0_0_15px_rgba(248,113,113,0.3)]">
                    <Square size={16} /> TERMINATE BROADCAST
                </button>
            </div>
        )}

        <div className="grid grid-cols-3 gap-6">
            <div className="col-span-2 space-y-3">
                <h3 className="text-sm uppercase tracking-wider font-semibold mb-2" style={{ color: '#eef0f4' }}>Available Payloads</h3>
                {HINT_PROBLEMS.map(p => (
                    <div 
                       key={p.id}
                       onClick={() => setSelectedHint(p.id)}
                       className="p-4 rounded-xl flex items-center justify-between cursor-pointer transition-all border"
                       style={{ 
                         background: selectedHint === p.id ? 'rgba(90,173,255,0.1)' : 'rgba(255,255,255,0.02)',
                         borderColor: selectedHint === p.id ? '#5aadff' : 'rgba(255,255,255,0.05)',
                       }}
                    >
                        <div>
                            <p className="font-bold text-sm" style={{ color: '#eef0f4' }}>{p.name} <span className="font-mono text-xs opacity-50 ml-2">({p.id})</span></p>
                            <p className="text-xs mt-1" style={{ color: '#8a94a8' }}>Stage {p.stage} — {p.difficulty}</p>
                        </div>
                        <div className="w-4 h-4 rounded-full border border-white/20 flex items-center justify-center">
                            {selectedHint === p.id && <div className="w-2 h-2 rounded-full" style={{ background: '#5aadff' }}></div>}
                        </div>
                    </div>
                ))}
            </div>

            <div>
                <h3 className="text-sm uppercase tracking-wider font-semibold mb-4" style={{ color: '#eef0f4' }}>Transmission Settings</h3>
                <div className="p-6 rounded-2xl border" style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.05)' }}>
                    <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: '#8a94a8' }}>Window Duration (Minutes)</label>
                    <input 
                       type="number"
                       value={duration}
                       onChange={e => setDuration(e.target.value)}
                       min="1" max="60"
                       className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white mb-6 outline-none focus:border-accent"
                    />

                    <button 
                       onClick={startBroadcast}
                       disabled={!selectedHint || currentBroadcast}
                       className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-sm font-bold uppercase tracking-wider transition-all disabled:opacity-50"
                       style={{ 
                           background: (!selectedHint || currentBroadcast) ? 'rgba(255,255,255,0.05)' : '#4ade80', 
                           color: (!selectedHint || currentBroadcast) ? '#6a7488' : '#000',
                           boxShadow: (!selectedHint || currentBroadcast) ? 'none' : '0 0 20px rgba(74,222,128,0.4)',
                           border: 'none', cursor: 'pointer'
                       }}
                    >
                       <Radio size={18} /> Initiate Broadcast
                    </button>
                    <p className="text-xs text-center mt-4" style={{ color: '#6a7488' }}>
                         This will override any active broadcasts. Hints will vanish from student radards instantly when duration ends.
                    </p>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};
export default HintBroadcastPanel;
