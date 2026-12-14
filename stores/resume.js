import { defineStore } from 'pinia';
import { blankEntry, blankResume, buildExport, normalizeResume, parseImport, uid, LIMITS } from '~/lib/resume.js';
import { exampleResume } from '~/lib/example.js';
import {
  PREFIX, loadLibrary, loadPrefs, pickArea, removeResume, saveIndex, savePrefs, saveResume,
} from '~/lib/storage.js';

const REPEATING = ['experience', 'education', 'skills', 'projects'];
/** Everything except the timestamp, so saving does not retrigger itself. */
const signature = (r) => JSON.stringify({ ...r, updatedAt: 0 });

/**
 * The resume library: all resumes, which one is open, and saving.
 * Everything lives in the browser (see lib/storage.js). To move to a backend,
 * replace the `persist*` functions below; components only talk to this store.
 */
export const useResumeStore = defineStore('resume', () => {
  const resumes = ref([]);
  const activeId = ref('');
  const ready = ref(false);
  const persistent = ref(true);
  const saveState = ref('idle'); // idle | saving | saved | error
  const saveError = ref('');
  const problems = ref([]);
  const staleElsewhere = ref(false);
  const pages = ref(1);
  const prefs = ref({});

  let area = null;
  let timer = null;
  let savedSig = new Map();

  const active = computed(() => resumes.value.find((r) => r.id === activeId.value) || null);

  /* ---------- persistence ---------- */

  function setSaveResult(res) {
    if (res.ok) {
      saveState.value = 'saved';
      saveError.value = '';
    } else {
      saveState.value = 'error';
      saveError.value = res.quota
        ? 'This browser has no storage left. Download your resume as JSON so you do not lose it.'
        : 'Your changes could not be saved in this browser. Download your resume as JSON to keep a copy.';
    }
  }

  function persistIndex() {
    const res = saveIndex(area, { order: resumes.value.map((r) => r.id), activeId: activeId.value });
    if (!res.ok) setSaveResult(res);
    return res;
  }

  function persistResume(resume) {
    const res = saveResume(area, resume);
    if (res.ok) savedSig.set(resume.id, signature(resume));
    setSaveResult(res);
    return res;
  }

  function flush() {
    clearTimeout(timer);
    timer = null;
    const r = active.value;
    if (r && savedSig.get(r.id) !== signature(r)) {
      r.updatedAt = new Date().toISOString();
      persistResume(r);
    } else if (saveState.value === 'saving') {
      saveState.value = 'saved';
    }
  }

  function scheduleSave() {
    saveState.value = 'saving';
    clearTimeout(timer);
    timer = setTimeout(flush, 450);
  }

  /* ---------- lifecycle ---------- */

  function init() {
    if (ready.value) return;
    const picked = pickArea();
    area = picked.area;
    persistent.value = picked.persistent;
    const lib = loadLibrary(area);
    problems.value = lib.problems;
    prefs.value = loadPrefs(area);
    resumes.value = lib.resumes;
    activeId.value = lib.activeId;
    if (!resumes.value.length) {
      const first = exampleResume();
      resumes.value = [first];
      activeId.value = first.id;
      persistResume(first);
    }
    resumes.value.forEach((r) => savedSig.set(r.id, signature(r)));
    persistIndex();
    ready.value = true;

    watch(() => (active.value ? signature(active.value) : ''), (sig) => {
      const r = active.value;
      if (!r || !sig || savedSig.get(r.id) === sig) return;
      scheduleSave();
    });
    window.addEventListener('pagehide', flush);
    window.addEventListener('storage', onStorage);
  }

  function onStorage(e) {
    if (!e.key || !e.key.startsWith(PREFIX + 'resume:')) return;
    if (e.key === PREFIX + 'resume:' + activeId.value && e.newValue) staleElsewhere.value = true;
  }

  function reloadActive() {
    const raw = area.getItem(PREFIX + 'resume:' + activeId.value);
    try {
      const fresh = normalizeResume(JSON.parse(raw));
      if (fresh) {
        fresh.id = activeId.value;
        const i = resumes.value.findIndex((r) => r.id === fresh.id);
        resumes.value.splice(i, 1, fresh);
        savedSig.set(fresh.id, signature(fresh));
      }
    } catch { /* keep what we have */ }
    staleElsewhere.value = false;
  }

  function setPref(key, value) {
    prefs.value = { ...prefs.value, [key]: value };
    if (area) savePrefs(area, prefs.value);
  }

  /* ---------- resumes ---------- */

  function setActive(id) {
    if (!resumes.value.some((r) => r.id === id)) return;
    flush();
    activeId.value = id;
    staleElsewhere.value = false;
    persistIndex();
  }

  function add(resume) {
    flush();
    resumes.value.push(resume);
    activeId.value = resume.id;
    persistResume(resume);
    persistIndex();
    return resume;
  }

  function create(kind = 'blank') {
    if (resumes.value.length >= LIMITS.resumes) return null;
    const n = resumes.value.length + 1;
    return add(kind === 'example' ? exampleResume() : blankResume(Date.now(), 'Untitled resume ' + n));
  }

  function duplicate(id = activeId.value) {
    const src = resumes.value.find((r) => r.id === id);
    if (!src || resumes.value.length >= LIMITS.resumes) return null;
    const copy = normalizeResume({ ...JSON.parse(JSON.stringify(src)), id: uid('res'), name: (src.name + ' (copy)').slice(0, LIMITS.name), example: false });
    return add(copy);
  }

  function rename(id, name) {
    const r = resumes.value.find((x) => x.id === id);
    if (r) r.name = String(name).slice(0, LIMITS.name) || 'Untitled resume';
  }

  /** Remove a resume. Returns a token for `restore`. A blank one is created if it was the last. */
  function remove(id) {
    const index = resumes.value.findIndex((r) => r.id === id);
    if (index < 0) return null;
    flush();
    const [resume] = resumes.value.splice(index, 1);
    removeResume(area, id);
    savedSig.delete(id);
    let created = null;
    if (!resumes.value.length) {
      created = blankResume(Date.now(), 'Untitled resume');
      resumes.value.push(created);
      persistResume(created);
    }
    if (activeId.value === id) activeId.value = resumes.value[Math.min(index, resumes.value.length - 1)].id;
    persistIndex();
    return { resume, index, created: created?.id || '' };
  }

  function restore(token) {
    if (!token) return;
    if (token.created) {
      const i = resumes.value.findIndex((r) => r.id === token.created);
      if (i >= 0) {
        resumes.value.splice(i, 1);
        removeResume(area, token.created);
        savedSig.delete(token.created);
      }
    }
    resumes.value.splice(Math.min(token.index, resumes.value.length), 0, token.resume);
    activeId.value = token.resume.id;
    persistResume(token.resume);
    persistIndex();
  }

  /** Swap the example for an empty resume (the example can always be recreated). */
  function startBlank() {
    const old = active.value;
    const fresh = blankResume(Date.now(), 'My resume');
    resumes.value.push(fresh);
    activeId.value = fresh.id;
    persistResume(fresh);
    if (old && old.example) {
      resumes.value = resumes.value.filter((r) => r.id !== old.id);
      removeResume(area, old.id);
      savedSig.delete(old.id);
    }
    persistIndex();
    return fresh;
  }

  function keepExample() {
    if (active.value) active.value.example = false;
  }

  /* ---------- entries ---------- */

  function addEntry(section) {
    const list = active.value?.[section];
    if (!list || list.length >= LIMITS.entries) return null;
    list.push(blankEntry(section));
    return list[list.length - 1]; // the reactive proxy, so callers can edit it
  }

  function removeEntry(section, id) {
    const list = active.value?.[section];
    const index = list ? list.findIndex((e) => e.id === id) : -1;
    if (index < 0) return null;
    const [entry] = list.splice(index, 1);
    return { section, entry, index };
  }

  function restoreEntry(token) {
    const list = active.value?.[token.section];
    if (list) list.splice(Math.min(token.index, list.length), 0, token.entry);
  }

  function moveEntry(section, id, delta) {
    const list = active.value?.[section];
    const i = list ? list.findIndex((e) => e.id === id) : -1;
    const j = i + delta;
    if (i < 0 || j < 0 || j >= list.length) return false;
    [list[i], list[j]] = [list[j], list[i]];
    return true;
  }

  /* ---------- import / export ---------- */

  const exportOne = (id = activeId.value) => JSON.stringify(buildExport(resumes.value.filter((r) => r.id === id)), null, 2);
  const exportAll = () => JSON.stringify(buildExport(resumes.value), null, 2);

  function importText(text) {
    const res = parseImport(text);
    if (!res.ok) return res;
    flush();
    let added = 0;
    for (const r of res.resumes) {
      if (resumes.value.length >= LIMITS.resumes) break;
      const copy = { ...r, id: uid('res'), example: false };
      resumes.value.push(copy);
      persistResume(copy);
      activeId.value = copy.id;
      added++;
    }
    persistIndex();
    return { ok: true, added, skipped: res.skipped + (res.resumes.length - added) };
  }

  return {
    resumes, activeId, active, ready, persistent, saveState, saveError, problems, staleElsewhere, pages, prefs,
    init, flush, setPref, setActive, create, duplicate, rename, remove, restore, startBlank, keepExample, reloadActive,
    addEntry, removeEntry, restoreEntry, moveEntry, exportOne, exportAll, importText,
    REPEATING,
  };
});
