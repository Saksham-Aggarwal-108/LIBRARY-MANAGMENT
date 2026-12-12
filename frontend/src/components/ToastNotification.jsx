import { useToast } from '../hooks/useToast';

const ICONS = {
  info: 'ℹ️',
  success: '✅',
  error: '❌',
  warning: '⚠️'
};

export function ToastNotification() {
  const { toast, dismissToast } = useToast();

  if (!toast) return null;

  return (
    <div
      className={`custom-alert ${toast.type} active`}
      role={toast.type === 'error' ? 'alert' : 'status'}
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
      onClick={dismissToast}
    >
      <span className="custom-alert-icon" aria-hidden="true">
        {ICONS[toast.type] || ICONS.info}
      </span>
      <span className="custom-alert-message">{toast.message}</span>
    </div>
  );
}
