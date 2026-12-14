/**
 * storage.js — saving the resume library in the browser.
 *
 * Layout (all keys are prefixed `expert-resumes:v1:`):
 *   index            { order: [id…], activeId }
 *   resume:<id>      one resume each, so one bad record cannot take the rest down
 *   prefs            small UI preferences
 *
 * The browser's storage object is passed in, so this works with localStorage,
 * an in-memory fallback (private modes that block storage) or a test double.
 * Every function returns a result instead of throwing.
 */
import { normalizeResume } from './resume.js';

export const PREFIX = 'expert-resumes:v1:';

export function createMemoryArea() {
  const map = new Map();
  return {
    get length() { return map.size; },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => void map.set(k, String(v)),
    removeItem: (k) => void map.delete(k),
  };
}

/** Pick localStorage if it really works, otherwise memory. */
export function pickArea(globalObj = globalThis) {
  try {
    const area = globalObj.localStorage;
    const probe = PREFIX + 'probe';
    area.setItem(probe, '1');
    area.removeItem(probe);
    return { area, persistent: true };
  } catch {
    return { area: createMemoryArea(), persistent: false };
  }
}

export const isQuotaError = (e) => !!e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014);

function write(area, key, value) {
  try {
    area.setItem(PREFIX + key, typeof value === 'string' ? value : JSON.stringify(value));
    return { ok: true };
  } catch (e) {
    return { ok: false, quota: isQuotaError(e), error: e };
  }
}

function read(area, key) {
  try {
    return area.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

export const saveIndex = (area, index) => write(area, 'index', { order: index.order, activeId: index.activeId });
export const saveResume = (area, resume) => write(area, 'resume:' + resume.id, resume);
export const savePrefs = (area, prefs) => write(area, 'prefs', prefs);

export function removeResume(area, id) {
  try {
    area.removeItem(PREFIX + 'resume:' + id);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e };
  }
}

export function loadPrefs(area) {
  try {
    const v = JSON.parse(read(area, 'prefs') || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

function discoverIds(area) {
  const ids = [];
  try {
    for (let i = 0; i < area.length; i++) {
      const k = area.key(i);
      if (k && k.startsWith(PREFIX + 'resume:')) ids.push(k.slice((PREFIX + 'resume:').length));
    }
  } catch { /* ignore */ }
  return ids;
}

/**
 * Read everything. Unreadable records are copied to a `corrupt-…` key (so
 * nothing is destroyed) and reported in `problems`.
 * @returns {{resumes:object[], activeId:string, problems:string[]}}
 */
export function loadLibrary(area, now = Date.now()) {
  const problems = [];
  let order = [];
  let activeId = '';
  const rawIndex = read(area, 'index');
  if (rawIndex != null) {
    try {
      const idx = JSON.parse(rawIndex);
      if (Array.isArray(idx.order)) order = idx.order.filter((x) => typeof x === 'string');
      if (typeof idx.activeId === 'string') activeId = idx.activeId;
    } catch {
      problems.push('The list of resumes could not be read, so it was rebuilt from what is stored.');
      write(area, 'corrupt-index-' + now, rawIndex);
    }
  }
  for (const id of discoverIds(area)) if (!order.includes(id)) order.push(id);

  const resumes = [];
  for (const id of order) {
    const raw = read(area, 'resume:' + id);
    if (raw == null) continue;
    let resume = null;
    try {
      resume = normalizeResume(JSON.parse(raw), now);
    } catch { /* falls through to the corrupt path */ }
    if (resume) {
      resume.id = id;
      resumes.push(resume);
    } else {
      problems.push('One saved resume could not be read. A copy of the raw data was kept.');
      write(area, 'corrupt-' + now + '-' + id, raw);
      removeResume(area, id);
    }
  }
  if (!resumes.some((r) => r.id === activeId)) activeId = resumes[0]?.id || '';
  return { resumes, activeId, problems };
}
