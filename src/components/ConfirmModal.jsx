import { AlertTriangle, X } from 'lucide-react';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = 'Confirm', type = 'warning', children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center backdrop-blur-md" style={{ background: 'rgba(0,0,0,0.6)' }}>
      <div className="max-w-md w-full p-6 rounded-2xl relative shadow-2xl" 
           style={{ 
             background: 'rgba(15,15,20,0.95)', 
             border: `1px solid ${type === 'danger' ? 'rgba(248,113,113,0.3)' : 'rgba(90,173,255,0.3)'}` 
           }}>
        
        <button onClick={onCancel} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
          <X size={20} />
        </button>

        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 rounded-full" style={{ background: type === 'danger' ? 'rgba(248,113,113,0.1)' : 'rgba(90,173,255,0.1)' }}>
             <AlertTriangle size={24} style={{ color: type === 'danger' ? '#f87171' : '#5aadff' }} />
          </div>
          <h2 className="text-xl font-bold tracking-tight" style={{ color: type === 'danger' ? '#f87171' : '#eef0f4' }}>{title}</h2>
        </div>

        <p className="text-sm mb-6" style={{ color: '#a8b0c0' }}>{message}</p>

        {children && <div className="mb-8">{children}</div>}

        <div className="flex items-center gap-3 justify-end">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm transition-colors hover:bg-white/5" style={{ color: '#8a94a8' }}>
            Cancel
          </button>
          <button onClick={onConfirm} className="px-5 py-2 rounded-lg text-sm font-semibold transition-transform hover:scale-105 active:scale-95" 
                  style={{ 
                    background: type === 'danger' ? '#f87171' : '#5aadff', 
                    color: '#000' 
                  }}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
