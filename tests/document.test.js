import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDocument, isEmptyDocument } from '../lib/document.js';
import { blankResume } from '../lib/resume.js';
import { exampleResume } from '../lib/example.js';
import { tokens } from '../lib/design.js';

test('a blank resume produces an empty document', () => {
  assert.equal(isEmptyDocument(buildDocument(blankResume())), true);
});

test('sections appear in a fixed order and empty ones are skipped', () => {
  const doc = buildDocument(exampleResume());
  assert.deepEqual(doc.sections.map((s) => s.id), ['summary', 'experience', 'projects', 'education', 'skills']);
  const r = exampleResume();
  r.projects = [];
  r.summary = '   ';
  assert.deepEqual(buildDocument(r).sections.map((s) => s.id), ['experience', 'education', 'skills']);
});

test('experience entries carry dates and bullets', () => {
  const exp = buildDocument(exampleResume()).sections.find((s) => s.id === 'experience');
  assert.equal(exp.entries[0].dates, 'Mar 2021 – Present');
  assert.equal(exp.entries[0].bullets.length, 5);
  assert.equal(exp.entries[1].dates, 'Jun 2017 – Feb 2021');
});

test('a single-line project description is a paragraph, several lines are bullets; links are only kept when safe', () => {
  const r = exampleResume();
  r.projects = [
    { id: 'a', title: 'A', link: 'example.com/a', description: 'one line' },
    { id: 'b', title: 'B', link: 'javascript:alert(1)', description: 'x\ny' },
  ];
  const projects = buildDocument(r).sections.find((s) => s.id === 'projects').entries;
  assert.equal(projects[0].paragraph, 'one line');
  assert.deepEqual(projects[0].bullets, []);
  assert.equal(projects[0].link.href, 'https://example.com/a');
  assert.deepEqual(projects[1].bullets, ['x', 'y']);
  assert.equal(projects[1].link.href, '', 'unsafe link renders as text, never as a link');
});

test('education combines degree and field; skills drop empty groups', () => {
  const doc = buildDocument(exampleResume());
  const edu = doc.sections.find((s) => s.id === 'education').entries[0];
  assert.equal(edu.title, 'B.S., Computer Science');
  assert.equal(edu.org, 'University of Texas at Austin');
  const skills = doc.sections.find((s) => s.id === 'skills');
  assert.equal(skills.groups.length, 3);
  assert.deepEqual(skills.groups[0].items.slice(0, 2), ['JavaScript', 'TypeScript']);
});

test('design tokens follow density, paper and accent', () => {
  const a = tokens({ template: 'classic', accent: 'rust', paper: 'letter', density: 'compact' });
  assert.equal(a.page.height, 792);
  assert.equal(a.base, 9.5);
  assert.equal(a.accent, '#97441f');
  const b = tokens({ template: 'modern', accent: 'nope', paper: 'nope', density: 'comfortable' });
  assert.equal(b.template, 'modern');
  assert.equal(b.page.width, 595.28);
  assert.equal(b.base, 10);
});
