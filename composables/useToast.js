/**
 * Small toast queue. A toast may carry one action (usually "Undo").
 * Rendered by <ToastHost />, which owns the live region.
 */
let nextId = 1;

export function useToast() {
  const toasts = useState('toasts', () => []);
  const timers = new Map();

  function dismiss(id) {
    clearTimeout(timers.get(id));
    timers.delete(id);
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  /**
   * @param {string} message
   * @param {{tone?: 'info'|'success'|'error', action?: {label: string, run: () => void}, duration?: number}} [opts]
   */
  function show(message, opts = {}) {
    const id = nextId++;
    const tone = opts.tone || 'info';
    const duration = opts.duration ?? (opts.action ? 9000 : tone === 'error' ? 8000 : 4500);
    toasts.value = [...toasts.value.slice(-3), { id, message, tone, action: opts.action || null }];
    if (import.meta.client && duration > 0) timers.set(id, setTimeout(() => dismiss(id), duration));
    return id;
  }

  return { toasts, show, dismiss };
}
