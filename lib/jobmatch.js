/**
 * jobmatch.js — compare a resume with a job post by keyword overlap.
 *
 * Two lists come out: known skills and tools mentioned in the post (from the
 * dictionary in keywords.js), and other words the post repeats. Each is marked
 * as found or missing in the resume. This is plain text matching, the kind a
 * keyword filter or a quick human skim does. It is not a score from any real
 * applicant tracking system.
 */
import { SKILL_DICTIONARY, STOP_WORDS } from './keywords.js';
import { resumeText } from './resume.js';

/** Lowercase and flatten punctuation so "Node.js", "node js" and "NodeJS" compare equal. */
export function normalize(text) {
  const t = String(text || '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/\bc\+\+/g, 'c++')
    .replace(/\.net\b/g, 'dotnet')
    .replace(/\basp\.net\b/g, 'dotnet')
    .replace(/\b([a-z0-9]+)\.js\b/g, '$1js')
    .replace(/[^a-z0-9+#/]+/g, ' ')
    .replace(/(^|\s)[/+#]+(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return ' ' + t + ' ';
}

const DICTIONARY = SKILL_DICTIONARY.map((entry) => ({
  name: entry.name,
  forms: [...new Set([entry.name, ...entry.aliases].map((f) => normalize(f)))],
}));

function countOccurrences(haystack, needle) {
  let n = 0;
  let i = haystack.indexOf(needle);
  while (i !== -1) {
    n++;
    i = haystack.indexOf(needle, i + needle.length - 1);
  }
  return n;
}

const stem = (w) => (w.length > 5 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

/**
 * @param {string} jobText the pasted job description
 * @param {object} resume a normalised resume
 */
export function matchJob(jobText, resume) {
  const job = normalize(jobText);
  const mine = normalize(resumeText(resume));
  const jobWords = job.trim().split(' ').filter(Boolean);
  if (jobWords.length < 12) return { ok: false, reason: 'short', words: jobWords.length };

  const covered = new Set();
  const skills = [];
  for (const entry of DICTIONARY) {
    const count = entry.forms.reduce((n, f) => n + countOccurrences(job, f), 0);
    if (!count) continue;
    entry.forms.forEach((f) => f.trim().split(' ').forEach((w) => covered.add(stem(w))));
    const found = entry.forms.some((f) => mine.includes(f));
    skills.push({ term: entry.name, count, found });
  }
  skills.sort((a, b) => Number(a.found) - Number(b.found) || b.count - a.count || a.term.localeCompare(b.term));

  const freq = new Map();
  for (const w of jobWords) {
    if (w.length < 4 || STOP_WORDS.has(w) || /^\d+$/.test(w) || covered.has(stem(w))) continue;
    const s = stem(w);
    freq.set(s, { word: freq.get(s)?.word || w, count: (freq.get(s)?.count || 0) + 1 });
  }
  const mineStems = new Set(mine.trim().split(' ').map(stem));
  const terms = [...freq.entries()]
    .filter(([, v]) => v.count >= 2)
    .map(([s, v]) => ({ term: v.word, count: v.count, found: mineStems.has(s) }))
    .sort((a, b) => Number(a.found) - Number(b.found) || b.count - a.count || a.term.localeCompare(b.term))
    .slice(0, 14);

  const foundSkills = skills.filter((s) => s.found).length;
  const pool = skills.length >= 3 ? skills : [...skills, ...terms];
  const found = pool.filter((s) => s.found).length;
  return {
    ok: true,
    skills,
    terms,
    foundSkills,
    coverage: { found, total: pool.length, pct: pool.length ? Math.round((found / pool.length) * 100) : 0, basis: skills.length >= 3 ? 'skills' : 'terms' },
  };
}
