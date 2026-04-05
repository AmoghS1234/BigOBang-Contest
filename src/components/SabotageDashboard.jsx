import { ShieldAlert, Crosshair } from 'lucide-react';

const SabotageDashboard = () => {
  return (
    <div className="flex-1 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <div className="max-w-4xl mx-auto px-8 pt-12 pb-24">
        <div className="flex items-center gap-3 mb-10">
          <Crosshair size={28} style={{ color: '#f87171' }} className="animate-pulse" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: '#f87171' }}>Sabotage Protocol Engaged</h1>
            <p className="text-xs uppercase tracking-wider" style={{ color: '#6a7488' }}>Shields down across the vanguard grid.</p>
          </div>
        </div>

        <div className="p-8 rounded-2xl text-center" style={{ background: 'rgba(248,113,113,0.05)', border: '1px solid rgba(248,113,113,0.2)' }}>
          <ShieldAlert size={40} className="mx-auto mb-4" style={{ color: '#f87171' }} />
          <h2 className="text-xl font-bold mb-2" style={{ color: '#eef0f4' }}>Offensive Systems Online</h2>
          <p className="text-sm max-w-xl mx-auto mb-6" style={{ color: '#8a94a8' }}>
            We are tracking all enemy systems. You can now access and execute edge-cases against rival solvers to deal massive hull damage and syphon their points. Select a target from the radar below.
          </p>
          <p className="text-xs uppercase font-bold" style={{ color: '#6a7488' }}>Radar Initializing (Coming up next...)</p>
        </div>
      </div>
    </div>
  );
};

export default SabotageDashboard;
