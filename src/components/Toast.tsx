import { CheckCircle2, X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onClose: () => void;
}

export function Toast({ message, onClose }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 sm:max-w-sm p-4 rounded-xl bg-surface-container-high border border-accent text-on-surface shadow-xl flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <CheckCircle2 className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
        <span className="font-body text-sm text-on-surface leading-snug">{message}</span>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar notificación"
        className="text-on-surface-variant hover:text-on-surface transition-colors p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
