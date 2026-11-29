import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function ToastViewport() {
  const { toasts, dismiss } = useToast();
  const { colors } = useTheme();

  if (!toasts.length) return null;

  return (
    <div className="toast-viewport" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'error'
              ? AlertTriangle
              : Info;
        const iconColor =
          toast.tone === 'success'
            ? colors.ok
            : toast.tone === 'error'
              ? colors.danger
              : colors.cyan;

        return (
          <div
            key={toast.id}
            className="toast-item frame"
            style={{ background: colors.panel }}
          >
            <Icon size={16} style={{ color: iconColor, flexShrink: 0 }} />
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
