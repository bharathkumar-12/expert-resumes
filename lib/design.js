/**
 * design.js — the single source of truth for how a resume looks.
 *
 * Both the on-screen preview (CSS, in `pt`) and the PDF (pdfmake, in pt) read
 * these numbers, so what you see is what you download.
 */

export const ACCENTS = {
  ink: { name: 'Ink', hex: '#1f3a5f' },
  forest: { name: 'Forest', hex: '#2c5a4a' },
  plum: { name: 'Plum', hex: '#5a3a6e' },
  rust: { name: 'Rust', hex: '#97441f' },
  graphite: { name: 'Graphite', hex: '#2b2f36' },
};

export const PAPERS = {
  a4: { name: 'A4', width: 595.28, height: 841.89 },
  letter: { name: 'Letter', width: 612, height: 792 },
};

export const TEMPLATES = {
  classic: {
    name: 'Classic',
    blurb: 'Centered header, one column, rules between sections. The safest choice for applicant tracking systems.',
  },
  modern: {
    name: 'Modern',
    blurb: 'Left-aligned header with dates in a side column. Still a single reading order, so it parses cleanly.',
  },
};

export const INK = '#1a1d23';
export const MUTED = '#4f5561';

export function tokens(design) {
  const compact = design.density === 'compact';
  const page = PAPERS[design.paper] || PAPERS.a4;
  const accent = (ACCENTS[design.accent] || ACCENTS.ink).hex;
  const base = compact ? 9.5 : 10;
  return {
    template: design.template === 'modern' ? 'modern' : 'classic',
    page,
    margin: { x: compact ? 40 : 48, top: compact ? 34 : 42, bottom: compact ? 34 : 42 },
    base,
    small: base - 1,
    nameSize: compact ? 22 : 25,
    headlineSize: base + 1.5,
    sectionSize: base - 0.5,
    sectionGap: compact ? 9 : 14,
    entryGap: compact ? 5 : 8,
    bulletGap: compact ? 1 : 2,
    dateColumn: 92,
    lineHeight: 1.3,
    accent,
    ink: INK,
    muted: MUTED,
  };
}
