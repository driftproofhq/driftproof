// SPDX-License-Identifier: Apache-2.0
'use strict';

// Report 005's v1.5 amendment (scripts/report-005-cost-direction.js): the leave-one-task-out ranges,
// the cached-input result, and that the page gains the note and the entry and loses nothing.
//
//   node --test tests/report-005-cost-direction.test.js
//
// The seven rows are typed from Signal Intelligence Systems Ltd's post in discussion 3, not computed by
// the script under test. The recomputation below is this file's own, on doubles.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const m = require('../scripts/report-005-cost-direction.js');
const rc = require('../scripts/report-corrections.js');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'receipts', 'report-005');
const page = () => fs.readFileSync(path.join(ROOT, 'docs', 'reports', '005', 'index.html'), 'utf8');
const THEIRS = [
  ['commit-work', 'claude-sonnet-5', -9.36, -13.14, 6.76],
  ['crafting-effective-readmes', 'claude-sonnet-5', 38.55, -14.67, 84.97],
  ['requesting-code-review', 'claude-sonnet-5', 69.18, -2.53, 195.77],
  ['skill-creator', 'claude-sonnet-5', -27.08, -39.36, 35.25],
  ['writing-plans', 'claude-fable-5', -196.77, -405.50, 39.37],
  ['writing-plans', 'claude-sonnet-5', 25.05, -35.66, 84.52],
  ['writing-plans', 'gpt-5.6-sol', 23.53, -7.71, 45.56],
];

test('the seven reversing cells and their ranges are the ones posted in discussion 3', () => {
  assert.deepEqual(m.compute().reversing.map((c) => [c.skill, c.model, c.full.value, c.full.low, c.full.high]), THEIRS);
});

test('a second computation agrees on every reversal, on both bases', () => {
  const want = { full: 0, noCache: 0, cells: 0, basis: 0 };
  for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.json'))) {
    const j = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    const p = j.run.pricing_snapshot.models[j.run.model_id];
    const cost = (drop, cached) => j.results.cases.filter((c) => c.id !== drop).reduce((t, c) => t
      + (c.mode === 'baseline' ? -1 : 1) * ((c.usage.input_tokens - (cached ? 0 : c.usage.cached_tokens)) * p.input_per_mtok + c.usage.output_tokens * p.output_per_mtok), 0);
    const ids = [...new Set(j.results.cases.map((c) => c.id))];
    const flips = (cached) => ids.filter((id) => (cost(id, cached) > 0) !== (cost(null, cached) > 0)).length;
    want.full += flips(true); want.noCache += flips(false); want.cells += flips(true) > 0; want.basis += (cost(null, true) > 0) !== (cost(null, false) > 0);
  }
  const a = m.compute();
  assert.deepEqual([want.full, want.cells, want.basis], [8, 7, 4]);
  assert.equal(a.got.reversals, want.full);
  assert.equal(a.got.cachedReversing, want.basis);
  assert.equal(a.cells.reduce((t, c) => t + c.noCache.reversals.length, 0), want.noCache);
});

// Typed from pilotghost's post in discussion 3 of 22 Dec 2026, in dollars per 1,000 calls; the break-even is "approximately 41%".
test('requesting-code-review on gpt-5.6-sol keeps its saving under either change and loses it under both, as posted', () => {
  const only = m.compute().holdEachOnly;
  assert.deepEqual(only.map((c) => [c.skill, c.model]), [['requesting-code-review', 'gpt-5.6-sol']]);
  const [c] = only; const task = 'mandatory-vs-optional-triggers';
  assert.deepEqual([c.full.value, c.noCache.value, c.full.without[task], c.noCache.without[task]], [-75.86, -22.84, -9.85, 6.79]);
  assert.deepEqual(c.noCache.reversals.map((r) => r.task), [task]);
  assert.equal(Math.round((100 * 6.79) / (6.79 + 9.85)), 41);
  assert.match(page(), /as <a href="https:\/\/github\.com\/driftproofhq\/driftproof\/discussions\/3">pilotghost pointed out in discussion 3<\/a>: per 1,000 calls it saves \$75\.86 as published, \$22\.84 with cached input left out and \$9\.85 with <code>mandatory-vs-optional-triggers<\/code> left out, but costs \$6\.79 more with both\./);
});

test('the entry says the summary was reworded, and the page no longer says that nothing was', () => {
  const p = page();
  assert.ok(p.includes('No published figure, count or receipt changes. The summary at the top of the page is reworded to match; no other earlier text is edited.'));
  assert.ok(p.includes('or five if reused input is free. Three of those seven reverse with one task removed.'));
  assert.ok(!m.entry(m.compute()).includes('and no earlier text is edited'));
});

test('the page carries the note and the entry this script writes, and nothing else on it moved', () => {
  const p = page();
  assert.equal(rc.applyToPage(p, '005'), p);
  const bare = rc.stripInterimLines(p, '005');
  assert.ok(!/cost-direction|interim-note/.test(bare));
  assert.equal(rc.applyToPage(bare, '005'), p);
  const text = (h) => h.replace(/<[^>]*>/g, '');
  let rest = text(p);
  for (const added of [m.note(m.compute()), m.entry(m.compute())]) {
    assert.equal(rest.split(text(added)).length, 2);
    rest = rest.replace(text(added), () => '');
  }
  assert.equal(rest.replace(/\n+/g, '\n'), text(rc.applyToPage(bare, '005', { interimOnly: true })).replace(/\n+/g, '\n'));
});

test('a changed word is not taken out, and half an amendment is refused', () => {
  const p = page();
  const tweaked = p.replace('The analysis is theirs', 'The analysis is ours');
  assert.notEqual(tweaked, p);
  assert.equal(rc.stripInterimLines(tweaked, '005'), tweaked);
  assert.throws(() => m.apply(p.replace('id="cost-direction-note"', 'id="x"')), /part of the v1\.5 amendment/);
});

test('a receipt whose tokens changed stops the entry', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'r005-'));
  try {
    for (const f of fs.readdirSync(DIR)) fs.copyFileSync(path.join(DIR, f), path.join(dir, f));
    const f = path.join(dir, 'commit-work__claude-sonnet-5.json');
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    j.results.cases[0].usage.input_tokens += 5000;
    fs.writeFileSync(f, JSON.stringify(j));
    assert.throws(() => m.compute(dir), /does not recompute/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
