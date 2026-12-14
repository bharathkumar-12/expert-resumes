import { PREFIX, pickArea } from '~/lib/storage.js';

/**
 * Sends the contact form.
 *
 * With NUXT_PUBLIC_CONTACT_ENDPOINT set, the message is POSTed there as JSON.
 * Without it, this copy of the site has no mail service, so the message is only
 * kept in this browser and the UI says so. Either way the page code is the same,
 * which is the seam for a real backend later.
 */
export function useContact() {
  const endpoint = useRuntimeConfig().public.contactEndpoint;
  const mode = endpoint ? 'remote' : 'local';

  async function send(message) {
    if (mode === 'remote') {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(message),
          signal: ctrl.signal,
        });
        if (!res.ok) return { ok: false, error: 'The message service replied with an error. Please try again in a moment.' };
        return { ok: true, mode };
      } catch (e) {
        return { ok: false, error: e?.name === 'AbortError' ? 'That took too long. Check your connection and try again.' : 'Could not reach the message service. Check your connection and try again.' };
      } finally {
        clearTimeout(timer);
      }
    }
    try {
      const { area } = pickArea();
      const key = PREFIX + 'outbox';
      const outbox = JSON.parse(area.getItem(key) || '[]');
      outbox.push({ ...message, savedAt: new Date().toISOString() });
      area.setItem(key, JSON.stringify(outbox.slice(-20)));
      return { ok: true, mode };
    } catch {
      return { ok: false, error: 'Your browser would not let this message be saved. Please email us instead.' };
    }
  }

  return { mode, send };
}
