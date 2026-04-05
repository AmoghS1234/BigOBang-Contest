import { Clock } from 'lucide-react';
import SpaceBackground from './SpaceBackground';

const PreLaunchPage = () => {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center relative overflow-hidden bg-black text-white">
      <SpaceBackground />
      <div className="relative z-10 flex flex-col items-center p-12 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)' }}>
        <Clock size={64} className="mb-8 animate-pulse" style={{ color: '#5aadff' }} />
        <h1 className="text-4xl md:text-5xl font-bold tracking-widest uppercase mb-4 text-center" style={{ color: '#eef0f4' }}>
          Simulation on Standby
        </h1>
        <p className="text-lg text-center max-w-xl" style={{ color: '#8a94a8' }}>
          Ground Control is verifying network integrity. The Odyssey vanguard grid is sealed. Await further instructions.
        </p>
        
        <div className="mt-12 flex items-center gap-3 text-xs uppercase tracking-widest" style={{ color: '#6a7488' }}>
            <span className="w-2 h-2 rounded-full animate-ping" style={{ background: '#5aadff' }}></span>
            Awaiting Admin Authorization...
        </div>
      </div>
    </div>
  );
};

export default PreLaunchPage;
