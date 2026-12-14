import test from 'node:test';
import assert from 'node:assert/strict';
import { matchJob, normalize } from '../lib/jobmatch.js';
import { exampleResume, EXAMPLE_JOB_TEXT } from '../lib/example.js';

test('normalize folds common spellings together', () => {
  assert.equal(normalize('Node.js, NodeJS & Vue.js!').trim(), 'nodejs nodejs vuejs');
  assert.equal(normalize('C++ and C#').trim(), 'c++ and c#');
  assert.equal(normalize('CI/CD').trim(), 'ci/cd');
  assert.equal(normalize('.NET').trim(), 'dotnet');
});

test('too-short job text is rejected', () => {
  const res = matchJob('React developer', exampleResume());
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'short');
});

test('example job post: finds what the resume has and lists what it lacks', () => {
  const res = matchJob(EXAMPLE_JOB_TEXT, exampleResume());
  assert.equal(res.ok, true);
  const by = Object.fromEntries(res.skills.map((s) => [s.term, s.found]));
  assert.equal(by['TypeScript'], true);
  assert.equal(by['React'], true);
  assert.equal(by['Playwright'], true);
  assert.equal(by['GraphQL'], false);
  assert.equal(by['Terraform'], false);
  assert.equal(by['AWS'], false);
  assert.equal(by['Next.js'], true, 'Next.js is in the skills list');
  assert.ok(res.skills[0].found === false, 'missing skills come first');
  assert.ok(res.coverage.pct > 0 && res.coverage.pct < 100);
  assert.equal(res.coverage.basis, 'skills');
});

test('aliases and spelling variants match, and similar words do not', () => {
  const r = exampleResume();
  r.skills = [{ id: 's', label: '', items: 'Reactjs, Postgres, K8s, Amazon Web Services' }];
  r.experience = [];
  r.summary = '';
  r.projects = [];
  r.education = [];
  const job = 'We use React, PostgreSQL, Kubernetes and AWS every day. Knowledge of JavaScript is a bonus here, as is experience with Java in a team.';
  const res = matchJob(job, r);
  const by = Object.fromEntries(res.skills.map((s) => [s.term, s.found]));
  assert.equal(by['React'], true);
  assert.equal(by['PostgreSQL'], true);
  assert.equal(by['Kubernetes'], true);
  assert.equal(by['AWS'], true);
  assert.equal(by['JavaScript'], false, 'Java does not count as JavaScript, nor the reverse');
  assert.equal(by['Java'], false);
});

test('repeated non-skill words show up as terms and boilerplate does not', () => {
  const job = 'You will manage warehouse inventory and warehouse staff. Inventory accuracy matters. We offer great benefits, an equal opportunity workplace and flexible hours for the right candidate with experience.';
  const r = exampleResume();
  const res = matchJob(job, r);
  const words = res.terms.map((t) => t.term);
  assert.ok(words.includes('warehouse'));
  assert.ok(words.includes('inventory'));
  assert.ok(!words.includes('benefits'));
  assert.ok(!words.includes('experience'));
  assert.equal(res.coverage.basis, 'terms');
});
