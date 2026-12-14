/**
 * document.js — turns a resume into a small, renderer-neutral outline
 * (header + sections). The HTML preview and the PDF builder both draw from it,
 * which keeps them from drifting apart.
 */
import { bulletsOf, contactItems, displayUrl, formatRange, listOf, safeUrl } from './resume.js';

const clean = (v) => String(v || '').trim();
const join = (parts, sep = ', ') => parts.map(clean).filter(Boolean).join(sep);

function blocks(text, forceBullets) {
  const lines = bulletsOf(text);
  if (!lines.length) return { bullets: [], paragraph: '' };
  if (!forceBullets && lines.length === 1) return { bullets: [], paragraph: lines[0] };
  return { bullets: lines, paragraph: '' };
}

/** One line if it is short enough, otherwise personal details on one line and links on the next. */
export function splitContacts(contacts, maxChars = 88) {
  if (!contacts.length) return [];
  const total = contacts.reduce((n, c) => n + c.text.length + 5, 0);
  if (total <= maxChars) return [contacts];
  const personal = contacts.filter((c) => ['email', 'phone', 'location'].includes(c.kind));
  const links = contacts.filter((c) => !['email', 'phone', 'location'].includes(c.kind));
  return [personal, links].filter((l) => l.length);
}

/**
 * @typedef {{id:string,title:string,org:string,location:string,dates:string,link:{text:string,href:string}|null,bullets:string[],paragraph:string}} Entry
 * @typedef {{id:string,title:string,kind:'text'|'entries'|'skills',text?:string,entries?:Entry[],groups?:{label:string,items:string[]}[]}} Section
 */

/** @returns {{header:{name:string,headline:string,contacts:object[]},sections:Section[]}} */
export function buildDocument(r) {
  const contacts = contactItems(r.basics);
  const header = {
    name: clean(r.basics.fullName),
    headline: clean(r.basics.headline),
    contacts,
    contactLines: splitContacts(contacts),
  };

  const sections = [];

  if (clean(r.summary)) sections.push({ id: 'summary', title: 'Summary', kind: 'text', text: clean(r.summary) });

  const experience = r.experience
    .map((e) => ({
      id: e.id,
      title: clean(e.jobTitle),
      org: clean(e.employer),
      location: clean(e.location),
      dates: formatRange(e.startDate, e.endDate, e.current),
      link: null,
      ...blocks(e.description, true),
    }))
    .filter((e) => e.title || e.org || e.bullets.length);
  if (experience.length) sections.push({ id: 'experience', title: 'Experience', kind: 'entries', entries: experience });

  const projects = r.projects
    .map((p) => {
      const href = safeUrl(p.link);
      return {
        id: p.id,
        title: clean(p.title),
        org: '',
        location: '',
        dates: '',
        link: clean(p.link) ? { text: displayUrl(p.link), href } : null,
        ...blocks(p.description, false),
      };
    })
    .filter((p) => p.title || p.bullets.length || p.paragraph);
  if (projects.length) sections.push({ id: 'projects', title: 'Projects', kind: 'entries', entries: projects });

  const education = r.education
    .map((e) => ({
      id: e.id,
      title: join([e.degree, e.field]),
      org: clean(e.school),
      location: clean(e.location),
      dates: formatRange(e.startDate, e.endDate, false),
      link: null,
      bullets: [],
      paragraph: bulletsOf(e.details).join(' · '),
    }))
    .filter((e) => e.title || e.org);
  if (education.length) sections.push({ id: 'education', title: 'Education', kind: 'entries', entries: education });

  const groups = r.skills
    .map((g) => ({ label: clean(g.label), items: listOf(g.items) }))
    .filter((g) => g.items.length);
  if (groups.length) sections.push({ id: 'skills', title: 'Skills', kind: 'skills', groups });

  return { header, sections };
}

export const isEmptyDocument = (doc) => !doc.header.name && !doc.header.headline && !doc.header.contacts.length && !doc.sections.length;
