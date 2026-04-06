import { ShieldAlert, Clock, AlertTriangle, CheckCircle } from 'lucide-react';

const LockdownOverlay = ({ type }) => {
  if (type === 'disqualified') {
    return (
      <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center p-8 backdrop-blur-md" style={{ background: 'rgba(20, 0, 0, 0.85)' }}>
        <AlertTriangle size={80} className="mb-6 animate-pulse" style={{ color: '#f87171' }} />
        <h1 className="text-5xl font-bold tracking-widest uppercase mb-4" style={{ color: '#f87171' }}>Fleet Terminated</h1>
        <p className="text-lg text-center max-w-lg mb-8" style={{ color: '#eef0f4' }}>
          Your connection to the Vanguard Network has been severed. Your team has been disqualified from the simulation.
        </p>
      </div>
    );
  }

  if (type === 'pre_launch') {
    return (
      <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center p-8 backdrop-blur-sm" style={{ background: 'rgba(5, 8, 15, 0.85)' }}>
        <Clock size={60} className="mb-6 animate-pulse" style={{ color: '#5aadff' }} />
        <h1 className="text-4xl font-bold tracking-widest uppercase mb-4" style={{ color: '#eef0f4' }}>Pre-Launch Sequence</h1>
        <p className="text-lg text-center max-w-lg" style={{ color: '#8a94a8' }}>
          Awaiting Ground Control authorization. Systems remain in standby.
        </p>
      </div>
    );
  }

  if (type === 'paused') {
    return (
      <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center p-8 backdrop-blur-sm" style={{ background: 'rgba(20, 15, 0, 0.85)' }}>
        <ShieldAlert size={60} className="mb-6 animate-pulse" style={{ color: '#fbbf24' }} />
        <h1 className="text-4xl font-bold tracking-widest uppercase mb-4" style={{ color: '#fbbf24' }}>Simulation Halted</h1>
        <p className="text-lg text-center max-w-lg" style={{ color: '#eef0f4' }}>
          Ground Control has temporarily paused the simulation grid. Hold your current positions.
        </p>
      </div>
    );
  }

  if (type === 'phase_1_complete') {
    return (
      <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center p-8 backdrop-blur-md" style={{ background: 'rgba(15, 10, 0, 0.9)' }}>
        <CheckCircle size={80} className="mb-6 animate-pulse" style={{ color: '#f97316' }} />
        <h1 className="text-4xl md:text-5xl font-bold tracking-widest uppercase mb-4 text-center" style={{ color: '#eef0f4' }}>
          Initial Repairs Complete
        </h1>
        <p className="text-lg text-center max-w-2xl" style={{ color: '#8a94a8' }}>
          The Odyssey's core systems have been stabilized. Stand by for the upcoming Sabotage Phase.
        </p>
      </div>
    );
  }

  if (type === 'completed') {
    return (
      <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center p-8 backdrop-blur-md" style={{ background: 'rgba(0, 0, 0, 0.9)' }}>
        <CheckCircle size={80} className="mb-6 animate-pulse" style={{ color: '#4ade80' }} />
        <h1 className="text-4xl md:text-5xl font-bold tracking-widest uppercase mb-4 text-center" style={{ color: '#eef0f4' }}>
          Simulation Concluded
        </h1>
        <p className="text-lg text-center max-w-2xl" style={{ color: '#8a94a8' }}>
          Ground Control has officially terminated the simulation. The vanguard grid is sealed.
        </p>
      </div>
    );
  }

  return null;
};

export default LockdownOverlay;
