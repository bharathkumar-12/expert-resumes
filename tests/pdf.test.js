import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildDocDefinition, pdfFileName } from '../lib/pdf.js';
import { exampleResume } from '../lib/example.js';
import { blankResume } from '../lib/resume.js';

const require = createRequire(import.meta.url);
const pdfMake = require('pdfmake/build/pdfmake.js');
pdfMake.vfs = require('pdfmake/build/vfs_fonts.js');

const render = (def) => new Promise((resolve) => pdfMake.createPdf(def).getBuffer(resolve));
const hasPdftotext = spawnSync('pdftotext', ['-v']).error == null;

function toText(buffer) {
  const dir = mkdtempSync(join(tmpdir(), 'er-'));
  try {
    const file = join(dir, 'r.pdf');
    writeFileSync(file, buffer);
    return execFileSync('pdftotext', ['-layout', file, '-']).toString();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('doc definition has the right page size, metadata and text content', () => {
  const def = buildDocDefinition(exampleResume());
  assert.equal(def.pageSize.width, 595.28);
  assert.equal(def.info.title, 'Jordan Ellis — Resume');
  assert.equal(def.info.author, 'Jordan Ellis');
  const dump = JSON.stringify(def);
  assert.match(dump, /Senior Frontend Engineer/);
  assert.match(dump, /mailto:jordan\.ellis@example\.com/);
  assert.doesNotMatch(dump, /javascript:/);
});

test('letter size and accent colour reach the definition', () => {
  const r = exampleResume();
  r.design = { template: 'modern', accent: 'plum', paper: 'letter', density: 'compact' };
  const def = buildDocDefinition(r);
  assert.equal(def.pageSize.height, 792);
  assert.match(JSON.stringify(def), /#5a3a6e/);
});

test('file name comes from the person, never from raw input', () => {
  assert.equal(pdfFileName(exampleResume()), 'jordan-ellis-resume.pdf');
  const r = blankResume();
  r.name = '../../Evil Name';
  assert.equal(pdfFileName(r), 'evil-name-resume.pdf');
  assert.equal(pdfFileName(blankResume(0, '')), 'resume.pdf');
});

test('an empty resume still produces a valid PDF', async () => {
  const buf = await render(buildDocDefinition(blankResume()));
  assert.equal(Buffer.from(buf).subarray(0, 5).toString(), '%PDF-');
});

for (const template of ['classic', 'modern']) {
  test(`${template}: real PDF is readable text in reading order`, { skip: !hasPdftotext && 'pdftotext not installed' }, async () => {
    const r = exampleResume();
    r.design.template = template;
    const text = toText(await render(buildDocDefinition(r)));
    const order = ['Jordan Ellis', 'Senior Frontend Engineer', 'SUMMARY', 'EXPERIENCE', 'Northwind Freight', 'Brightside Analytics', 'PROJECTS', 'EDUCATION', 'SKILLS'];
    let at = -1;
    for (const needle of order) {
      const i = text.indexOf(needle, at + 1);
      assert.ok(i > at, `"${needle}" appears after the previous item`);
      at = i;
    }
    const flat = text.replace(/\s+/g, ' ');
    assert.match(flat, /Mar 2021 – Present/);
    assert.match(flat, /cutting time to interactive from 6\.1s to 2\.4s/);
    assert.match(flat, /Languages: JavaScript, TypeScript/);
    assert.match(flat, /jordan\.ellis@example\.com/);
    assert.doesNotMatch(flat, /S U M M|E X P E/, 'headings are not letter-spaced, which would break text extraction');
  });
}

test('long resume paginates and keeps going without crashing', { skip: !hasPdftotext && 'pdftotext not installed' }, async () => {
  const r = exampleResume();
  r.experience = Array.from({ length: 12 }, (_, i) => ({ ...r.experience[0], id: 'e' + i, jobTitle: 'Role ' + i, current: false, endDate: '2020-01' }));
  const text = toText(await render(buildDocDefinition(r)));
  assert.ok(text.split('\f').length > 2, 'more than one page');
  assert.match(text, /Role 11/);
});
