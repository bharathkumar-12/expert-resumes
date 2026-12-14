/**
 * checks.js — rule-based review of a resume.
 *
 * These are writing and structure checks drawn from common recruiter advice:
 * clear contact details, bullets that start with a verb and carry a number,
 * dates that make sense. They are deliberately simple and explainable. They do
 * not predict how any particular applicant tracking system will rank you.
 */
import {
  bulletsOf, compareMonths, isEmail, listOf, resumeText, safeUrl, unsupportedChars, wordCount,
} from './resume.js';

/** Stable DOM ids so a check can send you to the exact field. */
export const fieldId = (section, entryId, field) => ['f', section, entryId, field].filter(Boolean).join('-');

const WEAK_START = /^(responsible for|duties (?:included|include)|worked on|worked with|helped(?: to)?|assisted (?:with|in)|tasked with|in charge of|involved in|participated in|handled|various)\b/i;
const FIRST_PERSON = /\b(I|I'm|I’ve|I've|my|me)\b/;

const fix = (id, title, detail, target, extra) => ({ id, level: 'fix', title, detail, target, ...extra });
const tip = (id, title, detail, target, extra) => ({ id, level: 'tip', title, detail, target, ...extra });
const pass = (id, title) => ({ id, level: 'pass', title });

export function hasNumber(text) {
  return (String(text).match(/\d[\d,.]*/g) || []).some((t) => !/^(19|20)\d{2}$/.test(t));
}

const firstWord = (s) => (s.match(/^[A-Za-z][A-Za-z'’-]*/) || [''])[0].toLowerCase();

/**
 * @param {object} r a normalised resume
 * @param {{pages?: number}} [opts] measured page count from the preview, when known
 * @returns {{id:string, level:'fix'|'tip'|'pass', title:string, detail?:string, target?:object}[]}
 */
export function runChecks(r, opts = {}) {
  const out = [];
  const b = r.basics;

  /* Contact details */
  if (!b.fullName.trim()) out.push(fix('name', 'Add your name', 'The header is empty, so the PDF has no name at the top.', { section: 'basics', field: fieldId('basics', '', 'fullName') }));
  else out.push(pass('name', 'Name is in the header'));

  if (!b.email.trim()) out.push(fix('email', 'Add an email address', 'Recruiters need a way to reply.', { section: 'basics', field: fieldId('basics', '', 'email') }));
  else if (!isEmail(b.email)) out.push(fix('email', 'The email address looks incomplete', `"${b.email.trim()}" is missing an @ or a domain.`, { section: 'basics', field: fieldId('basics', '', 'email') }));
  else out.push(pass('email', 'Email address looks valid'));

  if (!b.phone.trim()) out.push(tip('phone', 'Consider adding a phone number', 'Not required, but many recruiters expect one.', { section: 'basics', field: fieldId('basics', '', 'phone') }));

  const badLinks = ['linkedin', 'github', 'portfolio'].filter((k) => b[k].trim() && !safeUrl(b[k]));
  if (badLinks.length) {
    out.push(fix('links-valid', 'A link does not look like a web address', `Check ${badLinks.join(', ')}. It should look like example.com/you.`, { section: 'basics', field: fieldId('basics', '', badLinks[0]) }));
  } else if (!['linkedin', 'github', 'portfolio'].some((k) => b[k].trim())) {
    out.push(tip('links', 'Add a link to your work', 'A LinkedIn profile, GitHub or portfolio gives readers somewhere to learn more.', { section: 'basics', field: fieldId('basics', '', 'linkedin') }));
  } else out.push(pass('links', 'Links are well formed'));

  /* Summary */
  const summaryWords = wordCount(r.summary);
  if (!summaryWords) out.push(tip('summary', 'Add a short summary', 'Two or three sentences at the top say who you are and what you are good at.', { section: 'summary', field: fieldId('summary', '', 'text') }));
  else {
    if (summaryWords < 20) out.push(tip('summary-len', 'The summary is very short', `It is ${summaryWords} words. Around 30 to 60 usually reads well.`, { section: 'summary', field: fieldId('summary', '', 'text') }));
    else if (summaryWords > 90) out.push(tip('summary-len', 'The summary is long', `It is ${summaryWords} words. Trim it to the strongest 2 or 3 sentences.`, { section: 'summary', field: fieldId('summary', '', 'text') }));
    else out.push(pass('summary-len', 'Summary is a good length'));
    if (FIRST_PERSON.test(r.summary)) out.push(tip('summary-person', 'The summary uses “I” or “my”', 'Resumes usually drop the first person: “Led a team of 5…” rather than “I led a team of 5…”.', { section: 'summary', field: fieldId('summary', '', 'text') }));
  }

  /* Experience */
  const jobs = r.experience.filter((e) => e.jobTitle.trim() || e.employer.trim() || e.description.trim());
  if (!jobs.length) {
    out.push(tip('exp', 'Add your work experience', 'Even internships, volunteering or freelance work counts.', { section: 'experience', field: fieldId('experience', r.experience[0]?.id, 'jobTitle') }));
  } else {
    const incomplete = jobs.filter((e) => !e.jobTitle.trim() || !e.employer.trim() || !e.startDate);
    if (incomplete.length) {
      const e = incomplete[0];
      const missing = !e.jobTitle.trim() ? 'jobTitle' : !e.employer.trim() ? 'employer' : 'startDate';
      out.push(fix('exp-complete', 'A job is missing a title, employer or start date', `${incomplete.length} of ${jobs.length} jobs need more detail so the timeline is clear.`, { section: 'experience', field: fieldId('experience', e.id, missing) }));
    } else out.push(pass('exp-complete', 'Every job has a title, employer and start date'));

    const backwards = jobs.find((e) => !e.current && compareMonths(e.startDate, e.endDate) > 0);
    if (backwards) out.push(fix('exp-dates', 'A job ends before it starts', `Check the dates for ${backwards.jobTitle.trim() || backwards.employer.trim() || 'that job'}.`, { section: 'experience', field: fieldId('experience', backwards.id, 'endDate') }));

    const allBullets = [];
    for (const e of jobs) for (const text of bulletsOf(e.description)) allBullets.push({ text, job: e });

    for (const e of jobs) {
      const n = bulletsOf(e.description).length;
      const name = e.jobTitle.trim() || e.employer.trim() || 'a job';
      if (n === 0) out.push(tip('exp-bullets-' + e.id, `No achievements listed for ${name}`, 'Add 3 to 5 lines about what you did and what changed because of it.', { section: 'experience', field: fieldId('experience', e.id, 'description') }));
      else if (n < 2) out.push(tip('exp-bullets-' + e.id, `Only one achievement for ${name}`, 'Two to five short lines per role is a good range.', { section: 'experience', field: fieldId('experience', e.id, 'description') }));
      else if (n > 7) out.push(tip('exp-bullets-' + e.id, `${n} lines for ${name}`, 'Keep the strongest five or six; long lists get skimmed.', { section: 'experience', field: fieldId('experience', e.id, 'description') }));
    }

    if (allBullets.length) {
      const weak = allBullets.filter((x) => WEAK_START.test(x.text));
      if (weak.length) {
        out.push(tip('exp-weak', `${weak.length} line${weak.length > 1 ? 's start' : ' starts'} with a weak phrase`, `“${weak[0].text.slice(0, 60)}${weak[0].text.length > 60 ? '…' : ''}”. Start with what you did and the result instead: Led, Built, Reduced, Launched, Designed.`, { section: 'experience', field: fieldId('experience', weak[0].job.id, 'description') }, { count: weak.length }));
      } else out.push(pass('exp-weak', 'Lines start with what you did'));

      const quantified = allBullets.filter((x) => hasNumber(x.text)).length;
      const share = quantified / allBullets.length;
      if (allBullets.length >= 3 && share < 0.4) {
        const job = allBullets.find((x) => !hasNumber(x.text)).job;
        out.push(tip('exp-numbers', 'Few achievements include a number', `${quantified} of ${allBullets.length} lines have a figure. Sizes, percentages, time saved or money make results concrete.`, { section: 'experience', field: fieldId('experience', job.id, 'description') }));
      } else if (allBullets.length >= 3) out.push(pass('exp-numbers', 'Many achievements include a number'));

      const long = allBullets.filter((x) => wordCount(x.text) > 32);
      if (long.length) out.push(tip('exp-long', `${long.length} line${long.length > 1 ? 's are' : ' is'} very long`, `One starts “${long[0].text.slice(0, 50)}…”. Aim for under about 30 words, or split it in two.`, { section: 'experience', field: fieldId('experience', long[0].job.id, 'description') }));

      const counts = new Map();
      for (const x of allBullets) {
        const w = firstWord(x.text);
        if (w.length > 2) counts.set(w, (counts.get(w) || 0) + 1);
      }
      const [topWord, topCount] = [...counts.entries()].sort((a, b2) => b2[1] - a[1])[0] || ['', 0];
      if (topCount >= 3) out.push(tip('exp-repeat', `“${topWord}” starts ${topCount} lines`, 'Varying the first word keeps the list readable.', { section: 'experience', field: fieldId('experience', allBullets.find((x) => firstWord(x.text) === topWord).job.id, 'description') }));

      if (allBullets.some((x) => FIRST_PERSON.test(x.text))) out.push(tip('exp-person', 'Some lines use “I” or “my”', 'Drop it: “Built the importer” reads cleaner than “I built the importer”.', { section: 'experience', field: fieldId('experience', allBullets.find((x) => FIRST_PERSON.test(x.text)).job.id, 'description') }));
    }
  }

  /* Education */
  const schools = r.education.filter((e) => e.school.trim() || e.degree.trim());
  if (!schools.length) out.push(tip('edu', 'No education listed', 'Skip this if it is not relevant, but most readers look for it.', { section: 'education', field: fieldId('education', r.education[0]?.id, 'school') }));
  else {
    const backwardsEdu = schools.find((e) => compareMonths(e.startDate, e.endDate) > 0);
    if (backwardsEdu) out.push(fix('edu-dates', 'A degree ends before it starts', `Check the dates for ${backwardsEdu.school.trim() || 'that entry'}.`, { section: 'education', field: fieldId('education', backwardsEdu.id, 'endDate') }));
    else out.push(pass('edu', 'Education is listed'));
  }

  /* Skills */
  const skills = r.skills.flatMap((g) => listOf(g.items));
  const rawCount = r.skills.reduce((n, g) => n + String(g.items).split(/[,;\n•·|]+/).filter((s) => s.trim()).length, 0);
  if (!skills.length) out.push(tip('skills', 'Add your key skills', 'A short list helps both people and keyword filters.', { section: 'skills', field: fieldId('skills', r.skills[0]?.id, 'items') }));
  else {
    if (skills.length < 5) out.push(tip('skills-count', 'Only a few skills listed', `${skills.length} listed. Aim for the 8 to 20 you would be happy to be asked about.`, { section: 'skills', field: fieldId('skills', r.skills[0]?.id, 'items') }));
    else if (skills.length > 30) out.push(tip('skills-count', 'A very long skills list', `${skills.length} skills dilutes the ones that matter. Keep the ones that fit the job.`, { section: 'skills', field: fieldId('skills', r.skills[0]?.id, 'items') }));
    else out.push(pass('skills-count', 'Skills list is a sensible size'));
    if (rawCount > skills.length) out.push(tip('skills-dupes', 'A skill is listed twice', 'Remove the duplicate; the PDF will show it only once.', { section: 'skills', field: fieldId('skills', r.skills[0]?.id, 'items') }));
  }

  /* Export readiness */
  const odd = unsupportedChars(resumeText(r) + Object.values(b).join(' '));
  if (odd.length) out.push(fix('chars', 'Some characters will not appear in the PDF', `The PDF font has no glyph for ${odd.slice(0, 6).join(' ')}${odd.length > 6 ? ' …' : ''}. Replace them with plain letters or punctuation.`, { section: 'basics' }));
  else out.push(pass('chars', 'All characters can be printed in the PDF'));

  if (opts.pages && opts.pages > 2) out.push(tip('pages', `The resume runs to about ${opts.pages} pages`, 'One page suits most early and mid-career roles, two for longer careers. Try the compact spacing or trim older roles.', { section: 'design' }));
  else if (opts.pages) out.push(pass('pages', opts.pages === 1 ? 'Fits on one page' : 'Fits on two pages'));

  return out;
}

export function summarize(checks) {
  return {
    fix: checks.filter((c) => c.level === 'fix').length,
    tip: checks.filter((c) => c.level === 'tip').length,
    pass: checks.filter((c) => c.level === 'pass').length,
  };
}
