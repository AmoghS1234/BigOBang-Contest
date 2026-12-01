import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Radio, Play, Square, Clock } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';

const HINT_PROBLEMS = [
  { id: 'hint-1', name: "Pascal's Triangle", stage: 1, difficulty: 'Easy', desc: 'Generate the first N rows of Pascal\'s Triangle.' },
  { id: 'hint-2', name: 'Happy Number', stage: 2, difficulty: 'Medium', desc: 'Check if a number reaches 1 via digit-square sums.' },
  { id: 'hint-3', name: 'Sector Coordinate Decoder', stage: 3, difficulty: 'Medium', desc: 'Convert alphabetic sector codes to numeric coordinates.' },
];

const HintBroadcastPanel = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [selectedHint, setSelectedHint] = useState('');
  const [duration, setDuration] = useState(5);
  const [currentBroadcast, setCurrentBroadcast] = useState(null);

  const performAdminAction = async (action, payload = {}) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/admin/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: session?.adminToken, action, payload })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      return data;
    } catch (e) {
      alert(`Action failed: ${e.message}`);
    }
  };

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
      } catch (e) { /* not json */ }
    }
    setCurrentBroadcast(null);
  };

  const startBroadcast = async () => {
    if (!selectedHint) return alert("Select a hint problem first");
    const totalDuration = duration * 60 * 1000;
    const expiresAt = Date.now() + totalDuration;
    const hintObj = HINT_PROBLEMS.find(h => h.id === selectedHint);

    await performAdminAction('START_BROADCAST', {
      id: selectedHint,
      stage: hintObj.stage,
      expiresAt,
      totalDuration,
    });
    fetchGlobalMessage();
  };

  const stopBroadcast = async () => {
    await performAdminAction('STOP_BROADCAST');
    fetchGlobalMessage();
  };

  const getRemainingTime = () => {
    if (!currentBroadcast?.expiresAt) return '';
    const rem = Math.max(0, Math.floor((currentBroadcast.expiresAt - Date.now()) / 1000));
    const m = Math.floor(rem / 60);
    const s = rem % 60;
    return `${m}m ${s}s`;
  };

  const activeName = currentBroadcast ? HINT_PROBLEMS.find(h => h.id === currentBroadcast.id)?.name || currentBroadcast.id : '';

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'linear-gradient(180deg, rgba(10,12,20,0.95) 0%, rgba(5,8,15,0.98) 100%)' }}>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-24">

        <button onClick={() => navigate('/aezakmi')} className="flex items-center gap-2 mb-6 text-sm transition-colors hover:text-white cursor-pointer active:scale-95" style={{ color: '#8a94a8', background: 'none', border: 'none' }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <div className="flex items-center gap-3 mb-8">
          <Radio size={24} style={{ color: '#4ade80' }} className={currentBroadcast ? 'animate-pulse' : ''} />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Hint Broadcast</h1>
            <p className="text-[10px] sm:text-xs text-gray-500">Deploy bonus hint problems to all teams.</p>
          </div>
        </div>

        {/* Active Broadcast Banner */}
        {currentBroadcast && (
          <div className="mb-8 p-4 sm:p-5 rounded-xl" style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)' }}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold" style={{ color: '#4ade80' }}>🟢 LIVE BROADCAST</h2>
                <p className="text-sm text-white mt-1">Transmitting: <strong>{activeName}</strong></p>
                <p className="text-xs mt-1" style={{ color: '#8a94a8' }}>
                  Expires at {new Date(currentBroadcast.expiresAt).toLocaleTimeString()} ({getRemainingTime()} remaining)
                </p>
              </div>
              <button
                onClick={stopBroadcast}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition cursor-pointer shrink-0"
              >
                <Square size={14} /> Stop
              </button>
            </div>
          </div>
        )}

        {/* Hint Selection */}
        <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Select Hint Problem</h3>
        <div className="flex flex-col gap-2 mb-6">
          {HINT_PROBLEMS.map(p => (
            <div
              key={p.id}
              onClick={() => setSelectedHint(p.id)}
              className="p-4 rounded-xl flex items-center justify-between cursor-pointer transition-all border"
              style={{
                background: selectedHint === p.id ? 'rgba(90,173,255,0.1)' : 'rgba(255,255,255,0.03)',
                borderColor: selectedHint === p.id ? '#5aadff' : 'rgba(255,255,255,0.06)',
              }}
            >
              <div className="min-w-0">
                <p className="font-bold text-sm text-white truncate">{p.name}</p>
                <p className="text-xs mt-0.5" style={{ color: '#8a94a8' }}>Stage {p.stage} · {p.difficulty} · <span className="text-gray-600">{p.id}</span></p>
                <p className="text-[11px] mt-1 text-gray-500">{p.desc}</p>
              </div>
              <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ml-3" style={{ borderColor: selectedHint === p.id ? '#5aadff' : 'rgba(255,255,255,0.15)' }}>
                {selectedHint === p.id && <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#5aadff' }} />}
              </div>
            </div>
          ))}
        </div>

        {/* Duration + Launch */}
        <div className="p-5 rounded-xl border" style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.06)' }}>
          <label className="block text-[10px] uppercase tracking-widest font-bold mb-2" style={{ color: '#8a94a8' }}>
            <Clock size={11} className="inline mr-1" /> Duration (minutes)
          </label>
          <div className="flex items-center gap-2 mb-5">
            {[3, 5, 10, 15].map(v => (
              <button
                key={v}
                onClick={() => setDuration(v)}
                className="px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer"
                style={{
                  background: duration === v ? 'rgba(90,173,255,0.15)' : 'rgba(255,255,255,0.05)',
                  color: duration === v ? '#5aadff' : '#8a94a8',
                  border: `1px solid ${duration === v ? 'rgba(90,173,255,0.3)' : 'rgba(255,255,255,0.08)'}`,
                }}
              >
                {v}m
              </button>
            ))}
            <input
              type="number"
              value={duration}
              onChange={e => setDuration(Math.max(1, Math.min(60, parseInt(e.target.value) || 1)))}
              min="1" max="60"
              className="w-16 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-xs text-center outline-none focus:border-blue-500/50"
            />
          </div>

          <button
            onClick={startBroadcast}
            disabled={!selectedHint || !!currentBroadcast}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all disabled:opacity-30 cursor-pointer"
            style={{
              background: (!selectedHint || currentBroadcast) ? 'rgba(255,255,255,0.05)' : '#4ade80',
              color: (!selectedHint || currentBroadcast) ? '#6a7488' : '#000',
              boxShadow: (!selectedHint || currentBroadcast) ? 'none' : '0 0 20px rgba(74,222,128,0.3)',
              border: 'none',
            }}
          >
            <Radio size={16} /> {currentBroadcast ? 'Broadcast Active' : 'Start Broadcast'}
          </button>
          <p className="text-[10px] text-gray-600 text-center mt-3">
            Students will see the hint problem on their sidebar for the selected duration.
          </p>
        </div>

      </div>
    </div>
  );
};
export default HintBroadcastPanel;
