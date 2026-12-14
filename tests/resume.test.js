import test from 'node:test';
import assert from 'node:assert/strict';
import {
  blankResume, normalizeResume, bulletsOf, listOf, formatMonth, formatRange, compareMonths, safeUrl, displayUrl,
  isEmail, contactItems, unsupportedChars, parseImport, buildExport, fileSlug, normalizeMonth, wordCount, LIMITS,
} from '../lib/resume.js';
import { exampleResume } from '../lib/example.js';

test('blankResume has one empty entry per repeating section and valid defaults', () => {
  const r = blankResume(0);
  assert.equal(r.experience.length, 1);
  assert.equal(r.education.length, 1);
  assert.equal(r.skills.length, 1);
  assert.deepEqual(r.projects, []);
  assert.equal(r.design.template, 'classic');
  assert.equal(r.createdAt, '1970-01-01T00:00:00.000Z');
});

test('normalizeResume clips, coerces and drops unknown fields', () => {
  const r = normalizeResume({
    name: 'x'.repeat(500),
    basics: { fullName: 42, email: ['no'], hack: '<script>' },
    experience: [{ id: 'same', jobTitle: 'A', startDate: '2020-13', endDate: '2021-02', current: true }, { id: 'same', jobTitle: 'B' }, null, 'junk'],
    design: { template: 'neon', accent: 'rust', paper: 'tabloid' },
    extra: 1,
  });
  assert.equal(r.name.length, LIMITS.name);
  assert.equal(r.basics.fullName, '42');
  assert.equal(r.basics.email, '');
  assert.equal('hack' in r.basics, false);
  assert.equal('extra' in r, false);
  assert.equal(r.experience.length, 2);
  assert.notEqual(r.experience[0].id, r.experience[1].id, 'duplicate ids are made unique');
  assert.equal(r.experience[0].startDate, '', 'invalid month dropped');
  assert.equal(r.experience[0].endDate, '', 'end date cleared while current');
  assert.deepEqual(r.design, { template: 'classic', accent: 'rust', paper: 'a4', density: 'comfortable' });
});

test('normalizeResume rejects non-objects and survives hostile input', () => {
  assert.equal(normalizeResume(null), null);
  assert.equal(normalizeResume([]), null);
  assert.equal(normalizeResume('x'), null);
  const r = normalizeResume({ id: '"><img src=x onerror=alert(1)>', experience: [{ id: '<b>' }] });
  assert.match(r.id, /^res-/);
  assert.match(r.experience[0].id, /^exp-/);
});

test('normalizeResume converts the old comma-separated skills shape', () => {
  const r = normalizeResume({ skills: [{ label: 'Languages', items: ['JS', 'TS'] }] });
  assert.equal(r.skills[0].items, 'JS, TS');
});

test('bulletsOf strips markers and blanks', () => {
  assert.deepEqual(bulletsOf('- one\n• two\n\n3. three\n  *  four  \nplain'), ['one', 'two', 'three', 'four', 'plain']);
  assert.deepEqual(bulletsOf(''), []);
  assert.deepEqual(bulletsOf(null), []);
});

test('listOf splits, trims and de-duplicates case-insensitively', () => {
  assert.deepEqual(listOf('JS, ts;  React\nreact | Node'), ['JS', 'ts', 'React', 'Node']);
});

test('month helpers', () => {
  assert.equal(normalizeMonth('2024-03'), '2024-03');
  assert.equal(normalizeMonth('2024-3'), '');
  assert.equal(formatMonth('2024-03'), 'Mar 2024');
  assert.equal(formatMonth('nope'), '');
  assert.equal(formatRange('2020-01', '2021-06', false), 'Jan 2020 – Jun 2021');
  assert.equal(formatRange('2020-01', '', true), 'Jan 2020 – Present');
  assert.equal(formatRange('2020-01', '', false), 'Jan 2020');
  assert.equal(formatRange('', '', false), '');
  assert.equal(compareMonths('2020-01', '2019-12'), 1);
  assert.equal(compareMonths('2020-01', ''), 0);
});

test('safeUrl only allows web addresses', () => {
  assert.equal(safeUrl('github.com/me'), 'https://github.com/me');
  assert.equal(safeUrl('http://a.io'), 'http://a.io/');
  assert.equal(safeUrl('javascript:alert(1)'), '');
  assert.equal(safeUrl('data:text/html,<b>'), '');
  assert.equal(safeUrl('ftp://x.com'), '');
  assert.equal(safeUrl('not a url'), '');
  assert.equal(safeUrl('localhost'), '');
  assert.equal(displayUrl('https://www.example.com/me/'), 'example.com/me');
});

test('contactItems builds only safe links', () => {
  const items = contactItems({ email: 'a@b.co', phone: '+1 (555) 010-0199', location: 'Paris', linkedin: 'javascript:alert(1)', github: 'github.com/x', portfolio: '' });
  assert.deepEqual(items.map((i) => i.kind), ['email', 'phone', 'location', 'linkedin', 'github']);
  assert.equal(items[0].href, 'mailto:a@b.co');
  assert.equal(items[1].href, 'tel:+15550100199');
  assert.equal(items[3].href, '', 'unsafe link has no href');
  assert.equal(items[4].href, 'https://github.com/x');
});

test('isEmail', () => {
  assert.ok(isEmail('a@b.co'));
  assert.ok(!isEmail('a@b'));
  assert.ok(!isEmail('a b@c.com'));
});

test('unsupportedChars flags glyphs the PDF font lacks but allows accents, ₹, € and smart quotes', () => {
  assert.deepEqual(unsupportedChars('Café Łódź ₹ € “q” — – • …'), []);
  assert.deepEqual(unsupportedChars('Привет Ελληνικά'), []);
  assert.deepEqual(unsupportedChars('नमस्ते').length > 0, true);
  assert.deepEqual(unsupportedChars('日本'), ['日', '本']);
  assert.deepEqual(unsupportedChars('done ✓ →').sort(), ['→', '✓']);
});

test('wordCount and fileSlug', () => {
  assert.equal(wordCount('  a  b\nc '), 3);
  assert.equal(fileSlug('Jordan Ellis'), 'jordan-ellis');
  assert.equal(fileSlug('  ../../etc/passwd  '), 'etcpasswd');
  assert.equal(fileSlug('日本', 'resume'), 'resume');
});

test('export then import round-trips and keeps the data intact', () => {
  const a = exampleResume(1000);
  const file = JSON.stringify(buildExport([a], 2000));
  const res = parseImport(file, 3000);
  assert.equal(res.ok, true);
  assert.equal(res.resumes.length, 1);
  assert.deepEqual(res.resumes[0], a);
});

test('parseImport accepts a bare resume and rejects bad files with a message', () => {
  const single = parseImport(JSON.stringify(exampleResume()));
  assert.equal(single.ok, true);
  assert.equal(parseImport('').ok, false);
  assert.match(parseImport('{nope').error, /not valid JSON/);
  assert.match(parseImport('{"a":1}').error, /does not look like/);
  assert.match(parseImport(JSON.stringify({ version: 99, resumes: [] })).error, /newer version/);
  assert.match(parseImport(JSON.stringify({ resumes: [1, null] })).error, /No resumes/);
  assert.match(parseImport('x'.repeat(LIMITS.importBytes + 1)).error, /larger than 2 MB/);
});

test('hostile import stays inert data: prototype keys and markup are not executed or kept as structure', () => {
  const evil = '{"app":"expert-resumes","version":1,"resumes":[{"__proto__":{"polluted":true},"constructor":{"prototype":{"x":1}},"name":"<img src=x onerror=alert(1)>","basics":{"fullName":"<script>alert(1)</script>","__proto__":{"polluted2":true}}}]}';
  const res = parseImport(evil);
  assert.equal(res.ok, true);
  assert.equal(({}).polluted, undefined);
  assert.equal(({}).polluted2, undefined);
  assert.equal(Object.keys(res.resumes[0]).includes('constructor'), false);
  assert.equal(res.resumes[0].basics.fullName, '<script>alert(1)</script>', 'kept as plain text; the UI escapes it');
});

test('exampleResume is valid and deliberately has a few things for the checker to say', () => {
  const r = exampleResume();
  assert.equal(r.example, true);
  assert.equal(r.experience.length, 2);
  assert.equal(r.experience[0].current, true);
  assert.deepEqual(normalizeResume(JSON.parse(JSON.stringify(r))), r);
});

import { timeAgo } from '../lib/format.js';
test('timeAgo', () => {
  const now = Date.parse('2026-03-10T12:00:00Z');
  assert.equal(timeAgo('2026-03-10T11:59:50Z', now), 'just now');
  assert.equal(timeAgo('2026-03-10T11:55:00Z', now), '5 minutes ago');
  assert.equal(timeAgo('2026-03-10T11:00:00Z', now), '1 hour ago');
  assert.equal(timeAgo('2026-03-07T12:00:00Z', now), '3 days ago');
  assert.equal(timeAgo('garbage', now), '');
});

import { validateContact, topicFromQuery } from '../lib/contact.js';
import { serviceBySlug } from '../lib/services.js';
test('contact validation', () => {
  const bad = validateContact({ name: ' ', email: 'x', message: 'hi', topic: 'nope' });
  assert.equal(bad.valid, false);
  assert.deepEqual(Object.keys(bad.errors).sort(), ['email', 'message', 'name']);
  assert.equal(bad.value.topic, 'general');
  const ok = validateContact({ name: 'Sam', email: 'sam@x.co', message: 'Hello, I need help with my resume.', topic: 'linkedin' });
  assert.equal(ok.valid, true);
  assert.equal(ok.value.topic, 'linkedin');
  assert.equal(validateContact({ name: 'a', email: 'a@b.co', message: 'x'.repeat(5000) }).value.message.length, 2000);
  assert.equal(topicFromQuery('coaching'), 'coaching');
  assert.equal(topicFromQuery('<script>'), 'general');
  assert.equal(topicFromQuery(['linkedin', 'x']), 'linkedin');
  assert.equal(serviceBySlug('resume-creation').title, 'Custom resume creation');
});
