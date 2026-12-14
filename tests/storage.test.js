import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryArea, loadLibrary, saveIndex, saveResume, removeResume, PREFIX, pickArea, isQuotaError, savePrefs, loadPrefs } from '../lib/storage.js';
import { exampleResume } from '../lib/example.js';
import { blankResume } from '../lib/resume.js';

test('save then load restores resumes and the active one', () => {
  const area = createMemoryArea();
  const a = exampleResume(1);
  const b = blankResume(2);
  assert.equal(saveResume(area, a).ok, true);
  assert.equal(saveResume(area, b).ok, true);
  saveIndex(area, { order: [a.id, b.id], activeId: b.id });
  const lib = loadLibrary(area);
  assert.deepEqual(lib.resumes.map((r) => r.id), [a.id, b.id]);
  assert.equal(lib.activeId, b.id);
  assert.deepEqual(lib.problems, []);
});

test('a corrupt resume is set aside, not deleted, and the others still load', () => {
  const area = createMemoryArea();
  const a = exampleResume(1);
  saveResume(area, a);
  area.setItem(PREFIX + 'resume:bad', '{not json');
  saveIndex(area, { order: [a.id, 'bad'], activeId: 'bad' });
  const lib = loadLibrary(area, 99);
  assert.equal(lib.resumes.length, 1);
  assert.equal(lib.activeId, a.id);
  assert.equal(lib.problems.length, 1);
  assert.equal(area.getItem(PREFIX + 'corrupt-99-bad'), '{not json');
  assert.equal(area.getItem(PREFIX + 'resume:bad'), null);
});

test('a missing or corrupt index is rebuilt from the stored resumes', () => {
  const area = createMemoryArea();
  const a = exampleResume(1);
  saveResume(area, a);
  area.setItem(PREFIX + 'index', 'oops');
  const lib = loadLibrary(area, 5);
  assert.equal(lib.resumes.length, 1);
  assert.equal(lib.problems.length, 1);
  assert.ok(area.getItem(PREFIX + 'corrupt-index-5'));
});

test('removeResume deletes only that record', () => {
  const area = createMemoryArea();
  const a = exampleResume(1);
  const b = blankResume(2);
  saveResume(area, a);
  saveResume(area, b);
  removeResume(area, a.id);
  saveIndex(area, { order: [b.id], activeId: b.id });
  assert.deepEqual(loadLibrary(area).resumes.map((r) => r.id), [b.id]);
});

test('quota errors are reported, not thrown', () => {
  const area = createMemoryArea();
  area.setItem = () => { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; };
  const res = saveResume(area, exampleResume());
  assert.equal(res.ok, false);
  assert.equal(res.quota, true);
  assert.equal(isQuotaError({ code: 22 }), true);
  assert.equal(isQuotaError(new Error('x')), false);
});

test('pickArea falls back to memory when storage is blocked', () => {
  const blocked = { get localStorage() { throw new Error('SecurityError'); } };
  const { area, persistent } = pickArea(blocked);
  assert.equal(persistent, false);
  area.setItem('a', '1');
  assert.equal(area.getItem('a'), '1');
  const ok = pickArea({ localStorage: createMemoryArea() });
  assert.equal(ok.persistent, true);
});

test('prefs round-trip and tolerate garbage', () => {
  const area = createMemoryArea();
  assert.deepEqual(loadPrefs(area), {});
  savePrefs(area, { zoom: 'fit' });
  assert.deepEqual(loadPrefs(area), { zoom: 'fit' });
  area.setItem(PREFIX + 'prefs', '[[[');
  assert.deepEqual(loadPrefs(area), {});
});
