import test from 'node:test';
import assert from 'node:assert/strict';
import { runChecks, summarize, fieldId } from '../lib/checks.js';
import { blankResume } from '../lib/resume.js';
import { exampleResume } from '../lib/example.js';

const ids = (checks, level) => checks.filter((c) => c.level === level).map((c) => c.id);

test('a blank resume asks for the essentials', () => {
  const c = runChecks(blankResume());
  assert.ok(ids(c, 'fix').includes('name'));
  assert.ok(ids(c, 'fix').includes('email'));
  assert.ok(ids(c, 'tip').includes('summary'));
  assert.ok(ids(c, 'tip').includes('exp'));
  for (const check of c.filter((x) => x.level !== 'pass')) assert.ok(check.title, 'every item has a title');
});

test('the example resume has no blocking problems but a few suggestions', () => {
  const c = runChecks(exampleResume(), { pages: 1 });
  assert.deepEqual(ids(c, 'fix'), []);
  const tips = ids(c, 'tip');
  assert.ok(tips.includes('summary-person'), 'summary uses I');
  assert.ok(tips.includes('exp-weak'), 'weak starts are flagged');
  assert.ok(ids(c, 'pass').includes('pages'));
  const s = summarize(c);
  assert.equal(s.fix + s.tip + s.pass, c.length);
});

test('weak phrase tip points at the right job and field', () => {
  const r = exampleResume();
  const weak = runChecks(r).find((c) => c.id === 'exp-weak');
  assert.equal(weak.count, 2);
  assert.equal(weak.target.field, fieldId('experience', 'exp-example-2', 'description'));
});

test('invalid email, bad link and backwards dates are blocking', () => {
  const r = exampleResume();
  r.basics.email = 'jordan@';
  r.basics.github = 'not a url';
  r.experience[1].startDate = '2022-01';
  r.education[0].startDate = '2020-01';
  r.education[0].endDate = '2019-01';
  const fixes = ids(runChecks(r), 'fix');
  assert.ok(fixes.includes('email'));
  assert.ok(fixes.includes('links-valid'));
  assert.ok(fixes.includes('exp-dates'));
  assert.ok(fixes.includes('edu-dates'));
});

test('a current job with no end date is not a date error', () => {
  const r = exampleResume();
  r.experience[0].endDate = '';
  assert.ok(!ids(runChecks(r), 'fix').includes('exp-dates'));
});

test('unsupported characters are flagged as blocking', () => {
  const r = exampleResume();
  r.summary = 'Shipped features ✓ for 日本 users';
  const c = runChecks(r).find((x) => x.id === 'chars');
  assert.equal(c.level, 'fix');
  assert.match(c.detail, /✓/);
});

test('numbers: years do not count as metrics, real figures do', () => {
  const r = exampleResume();
  r.experience[0].description = 'Built things in 2023\nMade stuff for 2024\nShipped features';
  r.experience[1].description = 'Did work\nMore work\nEven more work';
  assert.ok(ids(runChecks(r), 'tip').includes('exp-numbers'));
  r.experience[0].description = 'Cut load time by 40%\nSaved $12,000 a year\nShipped 3 features';
  assert.ok(!ids(runChecks(r), 'tip').includes('exp-numbers'));
});

test('repeated first words, long lines, first person, page count', () => {
  const r = exampleResume();
  r.experience[0].description = ['Led a', 'Led b', 'Led c', 'I improved the thing', 'word '.repeat(40)].join('\n');
  const c = runChecks(r, { pages: 3 });
  assert.ok(ids(c, 'tip').includes('exp-repeat'));
  assert.ok(ids(c, 'tip').includes('exp-long'));
  assert.ok(ids(c, 'tip').includes('exp-person'));
  assert.ok(ids(c, 'tip').includes('pages'));
});

test('duplicate skills are noticed', () => {
  const r = exampleResume();
  r.skills[0].items = 'JavaScript, javascript, CSS, HTML, SQL, Git';
  assert.ok(ids(runChecks(r), 'tip').includes('skills-dupes'));
});
