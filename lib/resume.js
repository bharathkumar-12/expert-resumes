/**
 * resume.js — the resume data model: creation, validation/normalisation,
 * formatting helpers and JSON import/export. Pure functions, no framework.
 *
 * A resume is plain JSON so it can be stored in localStorage today and sent
 * to an API later without a translation layer.
 */

export const SCHEMA_VERSION = 1;
export const APP_ID = 'expert-resumes';

export const LIMITS = {
  name: 100,
  short: 160,
  url: 300,
  summary: 1200,
  description: 4000,
  jobText: 12000,
  skillsText: 600,
  entries: 20,
  groups: 12,
  resumes: 30,
  importBytes: 2 * 1024 * 1024,
};

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const TEMPLATE_IDS = ['classic', 'modern'];
export const ACCENT_IDS = ['ink', 'forest', 'plum', 'rust', 'graphite'];
export const PAPER_IDS = ['a4', 'letter'];
export const DENSITY_IDS = ['comfortable', 'compact'];

export function uid(prefix = 'id') {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === 'function') return prefix + '-' + c.randomUUID().slice(0, 8);
  return prefix + '-' + Math.random().toString(36).slice(2, 10);
}

const str = (v, max) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '').slice(0, max);
const oneOf = (v, list, fallback) => (list.includes(v) ? v : fallback);
const iso = (v, fallback) => {
  const d = new Date(v);
  return typeof v === 'string' && !Number.isNaN(d.getTime()) ? d.toISOString() : fallback;
};

/** 'YYYY-MM' or ''. */
export function normalizeMonth(v) {
  return typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v.trim()) ? v.trim() : '';
}

export function blankEntry(section) {
  const id = uid(section.slice(0, 3));
  if (section === 'experience') return { id, jobTitle: '', employer: '', location: '', startDate: '', endDate: '', current: false, description: '' };
  if (section === 'education') return { id, school: '', degree: '', field: '', location: '', startDate: '', endDate: '', details: '' };
  if (section === 'projects') return { id, title: '', link: '', description: '' };
  if (section === 'skills') return { id, label: '', items: '' };
  throw new Error('Unknown section: ' + section);
}

export function blankResume(now = Date.now(), name = 'Untitled resume') {
  const t = new Date(now).toISOString();
  return {
    schema: SCHEMA_VERSION,
    id: uid('res'),
    name,
    createdAt: t,
    updatedAt: t,
    example: false,
    basics: { fullName: '', headline: '', email: '', phone: '', location: '', linkedin: '', github: '', portfolio: '' },
    summary: '',
    experience: [blankEntry('experience')],
    education: [blankEntry('education')],
    skills: [blankEntry('skills')],
    projects: [],
    design: { template: 'classic', accent: 'ink', paper: 'a4', density: 'comfortable' },
    jobText: '',
  };
}

function normalizeList(list, max, mapper) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, max).map(mapper).filter(Boolean);
}

const entryId = (raw, prefix) => (raw && typeof raw.id === 'string' && /^[\w-]{1,40}$/.test(raw.id) ? raw.id : uid(prefix));

/**
 * Coerce anything (an imported file, an older stored version) into a valid
 * resume. Unknown keys are dropped, strings are clipped, ids are made unique.
 * Returns null if the input is not an object at all.
 */
export function normalizeResume(raw, now = Date.now()) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const t = new Date(now).toISOString();
  const b = raw.basics && typeof raw.basics === 'object' ? raw.basics : {};
  const d = raw.design && typeof raw.design === 'object' ? raw.design : {};
  const seen = new Set();
  const unique = (id) => {
    let out = id;
    while (seen.has(out)) out = uid('dup');
    seen.add(out);
    return out;
  };

  const resume = {
    schema: SCHEMA_VERSION,
    id: typeof raw.id === 'string' && /^[\w-]{1,40}$/.test(raw.id) ? raw.id : uid('res'),
    name: str(raw.name, LIMITS.name).trim() || 'Untitled resume',
    createdAt: iso(raw.createdAt, t),
    updatedAt: iso(raw.updatedAt, t),
    example: raw.example === true,
    basics: {
      fullName: str(b.fullName, LIMITS.name),
      headline: str(b.headline, LIMITS.short),
      email: str(b.email, LIMITS.short),
      phone: str(b.phone, 40),
      location: str(b.location, LIMITS.short),
      linkedin: str(b.linkedin, LIMITS.url),
      github: str(b.github, LIMITS.url),
      portfolio: str(b.portfolio, LIMITS.url),
    },
    summary: str(raw.summary, LIMITS.summary),
    experience: normalizeList(raw.experience, LIMITS.entries, (e) => {
      if (!e || typeof e !== 'object') return null;
      const current = e.current === true;
      return {
        id: unique(entryId(e, 'exp')),
        jobTitle: str(e.jobTitle, LIMITS.short),
        employer: str(e.employer, LIMITS.short),
        location: str(e.location, LIMITS.short),
        startDate: normalizeMonth(e.startDate),
        endDate: current ? '' : normalizeMonth(e.endDate),
        current,
        description: str(e.description, LIMITS.description),
      };
    }),
    education: normalizeList(raw.education, LIMITS.entries, (e) => {
      if (!e || typeof e !== 'object') return null;
      return {
        id: unique(entryId(e, 'edu')),
        school: str(e.school, LIMITS.short),
        degree: str(e.degree, LIMITS.short),
        field: str(e.field, LIMITS.short),
        location: str(e.location, LIMITS.short),
        startDate: normalizeMonth(e.startDate),
        endDate: normalizeMonth(e.endDate),
        details: str(e.details, LIMITS.description),
      };
    }),
    skills: normalizeList(raw.skills, LIMITS.groups, (g) => {
      if (!g || typeof g !== 'object') return null;
      return { id: unique(entryId(g, 'ski')), label: str(g.label, 60), items: str(Array.isArray(g.items) ? g.items.join(', ') : g.items, LIMITS.skillsText) };
    }),
    projects: normalizeList(raw.projects, LIMITS.entries, (p) => {
      if (!p || typeof p !== 'object') return null;
      return { id: unique(entryId(p, 'pro')), title: str(p.title, LIMITS.short), link: str(p.link, LIMITS.url), description: str(p.description, LIMITS.description) };
    }),
    design: {
      template: oneOf(d.template, TEMPLATE_IDS, 'classic'),
      accent: oneOf(d.accent, ACCENT_IDS, 'ink'),
      paper: oneOf(d.paper, PAPER_IDS, 'a4'),
      density: oneOf(d.density, DENSITY_IDS, 'comfortable'),
    },
    jobText: str(raw.jobText, LIMITS.jobText),
  };
  if (!resume.experience.length) resume.experience.push(blankEntry('experience'));
  if (!resume.education.length) resume.education.push(blankEntry('education'));
  if (!resume.skills.length) resume.skills.push(blankEntry('skills'));
  return resume;
}

/* ---------- text helpers ---------- */

/** Split a multi-line description into bullets, dropping markers and blanks. */
export function bulletsOf(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-*•–·▪●]|\d+[.)])\s+/, '').trim())
    .filter(Boolean);
}

export function wordCount(text) {
  const m = String(text || '').trim().match(/\S+/g);
  return m ? m.length : 0;
}

/** Comma/semicolon/newline separated list, trimmed and de-duplicated (case-insensitive). */
export function listOf(text) {
  const seen = new Set();
  const out = [];
  for (const piece of String(text || '').split(/[,;\n•·|]+/)) {
    const v = piece.trim();
    const k = v.toLowerCase();
    if (v && !seen.has(k)) {
      seen.add(k);
      out.push(v);
    }
  }
  return out;
}

export function formatMonth(v) {
  const m = normalizeMonth(v);
  return m ? MONTHS[Number(m.slice(5)) - 1] + ' ' + m.slice(0, 4) : '';
}

export function formatRange(start, end, current) {
  const s = formatMonth(start);
  const e = current ? 'Present' : formatMonth(end);
  if (s && e) return s + ' – ' + e;
  return s || e || '';
}

/** Compare two 'YYYY-MM' strings: negative if a is earlier. Empty values compare as equal. */
export function compareMonths(a, b) {
  const x = normalizeMonth(a);
  const y = normalizeMonth(b);
  if (!x || !y) return 0;
  return x < y ? -1 : x > y ? 1 : 0;
}

/** Return an http(s) URL for a user-typed link, or '' if it is not one. */
export function safeUrl(input) {
  const v = String(input || '').trim();
  if (!v || /\s/.test(v)) return '';
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : 'https://' + v;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    if (!u.hostname.includes('.')) return '';
    return u.href;
  } catch {
    return '';
  }
}

export function displayUrl(input) {
  return String(input || '').trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
}

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());

export function contactItems(b) {
  const out = [];
  const email = b.email.trim();
  if (email) out.push({ kind: 'email', text: email, href: isEmail(email) ? 'mailto:' + email : '' });
  const phone = b.phone.trim();
  if (phone) out.push({ kind: 'phone', text: phone, href: /^[+\d][\d\s().-]{5,}$/.test(phone) ? 'tel:' + phone.replace(/[^\d+]/g, '') : '' });
  if (b.location.trim()) out.push({ kind: 'location', text: b.location.trim(), href: '' });
  for (const k of ['linkedin', 'github', 'portfolio']) {
    const v = b[k].trim();
    if (v) out.push({ kind: k, text: displayUrl(v), href: safeUrl(v) });
  }
  return out;
}

/** Every character that is likely to be missing from the PDF font (Roboto: Latin, Greek, Cyrillic, common punctuation and currency). */
export function unsupportedChars(text) {
  const bad = new Set();
  for (const ch of String(text || '')) {
    const cp = ch.codePointAt(0);
    const ok =
      cp === 9 || cp === 10 || cp === 13 ||
      (cp >= 0x20 && cp <= 0x24f) ||
      (cp >= 0x370 && cp <= 0x3ff) ||
      (cp >= 0x400 && cp <= 0x4ff) ||
      (cp >= 0x2010 && cp <= 0x2027) ||
      (cp >= 0x2030 && cp <= 0x205e) ||
      (cp >= 0x20a0 && cp <= 0x20bf) ||
      cp === 0x2122 || cp === 0x2013 || cp === 0x2014;
    if (!ok && !/\p{M}/u.test(ch)) bad.add(ch);
  }
  return [...bad];
}

/** All the text a person typed into a resume, joined for scanning. */
export function resumeText(r) {
  const parts = [r.basics.fullName, r.basics.headline, r.summary];
  for (const e of r.experience) parts.push(e.jobTitle, e.employer, e.location, e.description);
  for (const e of r.education) parts.push(e.school, e.degree, e.field, e.details);
  for (const g of r.skills) parts.push(g.label, g.items);
  for (const p of r.projects) parts.push(p.title, p.description);
  return parts.filter(Boolean).join('\n');
}

/* ---------- import / export ---------- */

export function buildExport(resumes, now = Date.now()) {
  return { app: APP_ID, version: SCHEMA_VERSION, exportedAt: new Date(now).toISOString(), resumes };
}

/**
 * Read an export file (or a single resume object). Never throws.
 * @returns {{ok:true, resumes:object[], skipped:number}|{ok:false, error:string}}
 */
export function parseImport(source, now = Date.now()) {
  if (typeof source !== 'string' || !source.trim()) return { ok: false, error: 'The file is empty.' };
  if (source.length > LIMITS.importBytes) return { ok: false, error: 'The file is larger than 2 MB, which is far more than a resume export. Nothing was imported.' };
  let data;
  try {
    data = JSON.parse(source);
  } catch {
    return { ok: false, error: 'This file is not valid JSON, so nothing was imported.' };
  }
  let list;
  if (Array.isArray(data)) list = data;
  else if (data && typeof data === 'object' && Array.isArray(data.resumes)) {
    if (typeof data.version === 'number' && data.version > SCHEMA_VERSION) {
      return { ok: false, error: 'This file was made by a newer version of Expert Resumes (format ' + data.version + ').' };
    }
    list = data.resumes;
  } else if (data && typeof data === 'object' && data.basics) list = [data];
  else return { ok: false, error: 'This does not look like an Expert Resumes export.' };

  const resumes = [];
  let skipped = 0;
  for (const raw of list.slice(0, LIMITS.resumes)) {
    const r = normalizeResume(raw, now);
    if (r) resumes.push(r);
    else skipped++;
  }
  skipped += Math.max(0, list.length - LIMITS.resumes);
  if (!resumes.length) return { ok: false, error: 'No resumes were found in this file.' };
  return { ok: true, resumes, skipped };
}

export function fileSlug(name, fallback = 'resume') {
  const s = String(name || '')
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .toLowerCase();
  return s || fallback;
}
