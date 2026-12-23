'use strict';
// A Windows checkout refuses a path over 259 characters, checkout folder included, and the GitHub runner's
// folder (D:\a\driftproof\driftproof\) takes 27 of them. Report 020's transcript plots had paths of 233 to
// 241 characters, so from the day they were added both Windows workflows stopped at checkout.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const LIMIT = 230;
const tooLong = (paths) => paths.filter((p) => p.length > LIMIT);
function walk(rel = '', out = []) {
  for (const e of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

test('no file in the tree has a path too long for a Windows checkout', () => {
  assert.deepEqual(tooLong(walk()), []);
  assert.equal(tooLong([`docs/plots/${'x'.repeat(222)}`]).length, 1, 'plant: a 233-character path reads RED');
});

test('a run\'s raw transcripts are not receipts: they get no plot, and a receipt beside them keeps its own', async () => {
  const { receiptFiles } = await import('../scripts/band-plot.mjs');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'windows-paths-'));
  try {
    for (const rel of ['receipts/r/one.json', 'receipts/r/work/transcripts/abc/case-baseline.json', 'receipts/r/transcripts-note.json']) {
      fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
      fs.writeFileSync(path.join(root, rel), '{}');
    }
    assert.deepEqual(receiptFiles(root).map((f) => path.relative(root, f).split(path.sep).join('/')).sort(), ['receipts/r/one.json', 'receipts/r/transcripts-note.json']);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
  assert.deepEqual(fs.readdirSync(path.join(ROOT, 'docs/plots')).filter((n) => n.includes('--transcripts--')), []);
});
