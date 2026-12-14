/**
 * pdf.js — builds a pdfmake document definition from a resume. Pure and
 * synchronous; the heavy pdfmake runtime itself is loaded lazily by the
 * browser composable (and directly by the tests).
 *
 * Text stays real text (no images, no icons, no multi-column body), so both
 * people and applicant tracking systems can read the file.
 */
import { buildDocument } from './document.js';
import { tokens } from './design.js';
import { fileSlug } from './resume.js';

/** pdfmake multiplies lineHeight by the font's natural line height (~1.17 for Roboto). */
const PDF_LINE_FACTOR = 1.17;

export function pdfFileName(resume) {
  const slug = fileSlug(resume.basics.fullName || resume.name, '');
  return slug ? slug + '-resume.pdf' : 'resume.pdf';
}

function contactLines(lines, t, align) {
  return lines.map((contacts, row) => {
    const parts = [];
    contacts.forEach((c, i) => {
      if (i) parts.push({ text: '  ·  ', color: t.muted });
      parts.push(c.href ? { text: c.text, link: c.href } : { text: c.text });
    });
    return { text: parts, fontSize: t.small + 0.5, color: t.ink, alignment: align, margin: [0, row ? 1 : 5, 0, 0] };
  });
}

function entryBlocks(entry, t, modern) {
  const heading = entry.title || entry.org;
  const sub = [entry.title ? entry.org : '', entry.location].filter(Boolean).join('  ·  ');
  const linkNode = entry.link
    ? { text: entry.link.text, ...(entry.link.href ? { link: entry.link.href } : {}), color: t.muted, fontSize: t.small }
    : null;

  const body = [];
  if (modern) {
    body.push({ text: heading, bold: true, fontSize: t.base + 0.5 });
  } else {
    const right = entry.dates ? { text: entry.dates, color: t.muted, fontSize: t.small, alignment: 'right' } : linkNode && { ...linkNode, alignment: 'right' };
    body.push({
      columns: [{ width: '*', text: heading, bold: true, fontSize: t.base + 0.5 }, ...(right ? [{ width: 'auto', ...right }] : [])],
      columnGap: 8,
    });
  }
  if (sub) body.push({ text: sub, italics: true, color: t.muted, margin: [0, 1, 0, 0] });
  if (modern && linkNode) body.push({ ...linkNode, margin: [0, 1, 0, 0] });
  if (entry.paragraph) body.push({ text: entry.paragraph, margin: [0, 2, 0, 0] });
  if (entry.bullets.length) {
    body.push({
      ul: entry.bullets.map((b) => ({ text: b, margin: [0, 0, 0, t.bulletGap] })),
      markerColor: t.accent,
      margin: [10, 3, 0, 0],
    });
  }

  if (modern) {
    return {
      columns: [
        { width: t.dateColumn, stack: [{ text: entry.dates, color: t.muted, fontSize: t.small, margin: [0, 1.5, 0, 0] }] },
        { width: '*', stack: body },
      ],
      columnGap: 12,
      unbreakable: true,
      margin: [0, 0, 0, t.entryGap],
    };
  }
  return { stack: body, unbreakable: true, margin: [0, 0, 0, t.entryGap] };
}

function skillsBlock(section, t) {
  return {
    stack: section.groups.map((g) => ({
      text: g.label
        ? [{ text: g.label + ': ', bold: true }, g.items.join(', ')]
        : g.items.join(', '),
      margin: [0, 0, 0, 2],
    })),
  };
}

function sectionHeading(title, t, contentWidth, modern) {
  if (modern) {
    return [
      { canvas: [{ type: 'rect', x: 0, y: 0, w: 22, h: 2.2, color: t.accent }], margin: [0, t.sectionGap, 0, 4] },
      { text: title.toUpperCase(), bold: true, fontSize: t.sectionSize, color: t.ink, margin: [0, 0, 0, 5] },
    ];
  }
  return [
    { text: title.toUpperCase(), bold: true, fontSize: t.sectionSize, color: t.accent, margin: [0, t.sectionGap, 0, 2] },
    { canvas: [{ type: 'line', x1: 0, y1: 0, x2: contentWidth, y2: 0, lineWidth: 0.8, lineColor: t.accent }], margin: [0, 0, 0, 5] },
  ];
}

export function buildDocDefinition(resume) {
  const t = tokens(resume.design);
  const modern = t.template === 'modern';
  const doc = buildDocument(resume);
  const contentWidth = t.page.width - t.margin.x * 2;
  const align = modern ? 'left' : 'center';
  const content = [];

  if (doc.header.name) {
    content.push({ text: doc.header.name, bold: true, fontSize: t.nameSize, color: modern ? t.accent : t.ink, alignment: align });
  }
  if (doc.header.headline) {
    content.push({ text: doc.header.headline, fontSize: t.headlineSize, color: t.muted, alignment: align, margin: [0, 2, 0, 0] });
  }
  content.push(...contactLines(doc.header.contactLines, t, align));

  for (const section of doc.sections) {
    const head = sectionHeading(section.title, t, contentWidth, modern);
    let body;
    if (section.kind === 'text') body = [{ text: section.text }];
    else if (section.kind === 'skills') body = [skillsBlock(section, t)];
    else body = section.entries.map((e) => entryBlocks(e, t, modern));

    // Keep a heading together with the first thing under it.
    const [first, ...rest] = body;
    content.push({ stack: [...head, first], unbreakable: true });
    content.push(...rest);
  }

  if (!content.length) content.push({ text: ' ' });

  const author = doc.header.name || undefined;
  return {
    info: { title: (doc.header.name ? doc.header.name + ' — ' : '') + 'Resume', author, subject: 'Resume', creator: 'Expert Resumes' },
    pageSize: { width: t.page.width, height: t.page.height },
    pageMargins: [t.margin.x, t.margin.top, t.margin.x, t.margin.bottom],
    defaultStyle: { font: 'Roboto', fontSize: t.base, lineHeight: t.lineHeight / PDF_LINE_FACTOR, color: t.ink },
    content,
  };
}
