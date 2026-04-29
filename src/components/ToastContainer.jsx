import { useToast } from '../contexts/ToastContext';
import { AlertTriangle, CheckCircle, Info, X, Radio, Megaphone } from 'lucide-react';

const TOAST_STYLES = {
  info: {
    bg: 'rgba(90, 173, 255, 0.15)',
    border: 'rgba(90, 173, 255, 0.3)',
    icon: Info,
    iconColor: '#5aadff',
  },
  success: {
    bg: 'rgba(74, 222, 128, 0.15)',
    border: 'rgba(74, 222, 128, 0.3)',
    icon: CheckCircle,
    iconColor: '#4ade80',
  },
  warning: {
    bg: 'rgba(251, 191, 36, 0.15)',
    border: 'rgba(251, 191, 36, 0.3)',
    icon: AlertTriangle,
    iconColor: '#fbbf24',
  },
  error: {
    bg: 'rgba(248, 113, 113, 0.15)',
    border: 'rgba(248, 113, 113, 0.3)',
    icon: AlertTriangle,
    iconColor: '#f87171',
  },
  broadcast: {
    bg: 'rgba(139, 92, 246, 0.15)',
    border: 'rgba(139, 92, 246, 0.3)',
    icon: Radio,
    iconColor: '#8b5cf6',
  },
  announcement: {
    bg: 'rgba(6, 182, 212, 0.15)',
    border: 'rgba(6, 182, 212, 0.3)',
    icon: Megaphone,
    iconColor: '#06b6d4',
  },
};

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none">
      {toasts.map(toast => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const IconComponent = style.icon;

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg animate-slide-down max-w-md"
            style={{
              background: style.bg,
              border: `1px solid ${style.border}`,
              backdropFilter: 'blur(12px)',
            }}
          >
            <IconComponent size={18} className="shrink-0 mt-0.5" style={{ color: style.iconColor }} />
            <p className="text-sm flex-1" style={{ color: '#eef0f4' }}>{toast.message}</p>
            <button
              onClick={() => removeToast(toast.id)}
              className="shrink-0 hover:opacity-70 transition-opacity"
              style={{ color: '#6a7488', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}

      <style>{`
        @keyframes slide-down {
          from { transform: translateY(-100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-down {
          animation: slide-down 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ToastContainer;
