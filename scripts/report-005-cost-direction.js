// SPDX-License-Identifier: Apache-2.0
'use strict';
// scripts/report-005-cost-direction.js - Report 005's v1.5 amendment: how firmly its receipts hold
// each cost direction the page prints.
//
// Every figure in the note and the entry is computed here from receipts/report-005/, at each
// receipt's own frozen rates, in whole numbers, so a sign is never a rounding. It reads each
// published figure back first and stops if one does not recompute. Two questions are asked of each
// skill and model pair:
//   1. Leave one task out. Does the direction hold when any one of the seven tasks is dropped?
//   2. Leave cached input out. Does it hold when reused input is priced at nothing, not at list?
// `EXPECTED` is a tripwire on the counts, so a changed receipt or formula cannot change the
// entry's meaning silently. The words are inserted; no byte of the page is edited. No model calls.
//
// scripts/report-corrections.js applies this to the page and takes it out again.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATE = '2026-12-23';
const VERSION = 'v1.5';
const FLOOR = 0.05;
const SUPPLEMENT = 'https://github.com/SignalIntelligenceSystems/agent-trace-examples/tree/main/examples/driftproof-005';
const DISCUSSION = 'https://github.com/driftproofhq/driftproof/discussions/3';
const EXPECTED = {
  cells: 30, omissions: 210, reversals: 8, reversing: 7, cheaper: 7, cheaperReversing: 3, saving: 4, savingReversing: 2,
  priced: 10, pricedReversing: 3, cachedReversing: 4, cheaperCachedOut: 5, holdBoth: 2, holdEachOnly: 1,
};

// Rates are USD per million tokens, so tokens x rate summed over tasks is millionths of a dollar.
// Rates are scaled by 1,000 to stay whole numbers.
const rate = (r) => { const n = Math.round(r * 1000); if (Math.abs(n / 1000 - r) > 1e-9) throw new Error(`rate ${r} has more than three decimals`); return n; };
// USD per 1,000 calls from such a sum over `calls` tasks. Ties round away from zero.
const usd = (sum, calls) => { const cents = (Math.abs(sum) * 100) / (calls * 1e6); return (Math.sign(sum) * Math.floor(cents + 0.5 + 1e-9)) / 100; };
const sum = (a) => a.reduce((x, y) => x + y, 0);

function pearson(x, y) {
  const mx = sum(x) / x.length; const my = sum(y) / y.length;
  let p = 0; let q = 0; let s = 0;
  x.forEach((v, i) => { p += (v - mx) * (y[i] - my); q += (v - mx) ** 2; s += (y[i] - my) ** 2; });
  return p / Math.sqrt(q * s);
}

function readCell(receipt, name) {
  const p = receipt.run.pricing_snapshot.models[receipt.run.model_id];
  const ri = rate(p.input_per_mtok); const ro = rate(p.output_per_mtok);
  const tasks = new Map();
  for (const c of receipt.results.cases) {
    const u = c.usage || {};
    if (![u.input_tokens, u.output_tokens, u.cached_tokens].every(Number.isInteger) || u.cached_tokens > u.input_tokens) throw new Error(`${name}: ${c.id} (${c.mode}) has no usable token counts`);
    const t = tasks.get(c.id) || {};
    if (t[c.mode]) throw new Error(`${name}: ${c.id} (${c.mode}) appears twice`);
    t[c.mode] = u; tasks.set(c.id, t);
  }
  const d = [...tasks].map(([id, t]) => {
    if (!t.with_skill || !t.baseline) throw new Error(`${name}: ${id} is missing an arm`);
    const g = (k) => t.with_skill[k] - t.baseline[k];
    const out = g('output_tokens') * ro;
    return { id, input: g('input_tokens'), output: g('output_tokens'), cached: g('cached_tokens'), full: g('input_tokens') * ri + out, noCache: (g('input_tokens') - g('cached_tokens')) * ri + out };
  });
  const n = d.length;
  const basis = (k) => {
    const all = sum(d.map((t) => t[k]));
    const left = d.map((t) => ({ id: t.id, sum: all - t[k] }));
    if (!all || left.some((l) => !l.sum)) throw new Error(`${name}: a cost difference of exactly zero has no direction`);
    return {
      raw: all, value: usd(all, n), low: usd(Math.min(...left.map((l) => l.sum)), n - 1), high: usd(Math.max(...left.map((l) => l.sum)), n - 1),
      reversals: left.filter((l) => (l.sum > 0) !== (all > 0)).map((l) => ({ task: l.id, value: usd(l.sum, n - 1) })),
      without: Object.fromEntries(left.map((l) => [l.id, usd(l.sum, n - 1)])),
    };
  };
  const full = basis('full'); const noCache = basis('noCache');
  const published = receipt.economics.skill_incremental_cost_usd_per_1k_calls;
  // The receipt rounds each arm's mean to six places before it subtracts, so the two agree to 0.002.
  if (Math.abs(full.raw / (n * 1e6) - published) > 0.002) throw new Error(`${name}: the published cost ${published} does not recompute`);
  return {
    skill: receipt.skill.name, model: receipt.run.model_id, tasks: n, lift: receipt.comparison.delta, skillTokens: receipt.skill.tokens, published, full, noCache,
    // The share of the list rate at which reused input makes the two arms cost the same.
    breakEven: (full.raw > 0) !== (noCache.raw > 0) ? -noCache.raw / (full.raw - noCache.raw) : null,
    input: sum(d.map((t) => t.input)) / n, uncached: sum(d.map((t) => t.input - t.cached)) / n, output: sum(d.map((t) => t.output)) / n,
  };
}

function compute(dir = path.join(ROOT, 'receipts', 'report-005')) {
  const cells = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => readCell(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), f));
  const reverses = (c) => c.full.reversals.length > 0;
  const cheaper = cells.filter((c) => c.full.raw < 0);
  const saving = cheaper.filter((c) => c.lift >= FLOOR);
  const priced = cells.filter((c) => c.full.raw > 0 && c.lift >= FLOOR);
  const reversing = cells.filter(reverses);
  const cachedReversing = cells.filter((c) => c.breakEven != null);
  const holdBoth = cheaper.filter((c) => !reverses(c) && c.breakEven == null && !c.noCache.reversals.length);
  // Cheaper under either change alone, dearer when one task is left out and cached input is too.
  const holdEachOnly = cheaper.filter((c) => !reverses(c) && c.breakEven == null && c.noCache.reversals.length);
  const r = (x, y, set = cells) => pearson(set.map(x), set.map(y));
  const full = (c) => c.full.raw / c.tasks; const noCache = (c) => c.noCache.raw / c.tasks;
  const sonnet = cells.filter((c) => c.model === 'claude-sonnet-5');
  const got = {
    cells: cells.length, omissions: sum(cells.map((c) => c.tasks)), reversals: sum(cells.map((c) => c.full.reversals.length)), reversing: reversing.length,
    cheaper: cheaper.length, cheaperReversing: cheaper.filter(reverses).length, saving: saving.length, savingReversing: saving.filter(reverses).length,
    priced: priced.length, pricedReversing: priced.filter(reverses).length, cachedReversing: cachedReversing.length,
    cheaperCachedOut: cells.filter((c) => c.noCache.raw < 0).length, holdBoth: holdBoth.length, holdEachOnly: holdEachOnly.length,
  };
  for (const k of Object.keys(EXPECTED)) if (got[k] !== EXPECTED[k]) throw new Error(`Report 005 cost direction: ${k} computes to ${got[k]}, and the entry was written for ${EXPECTED[k]}: stopping, nothing is written`);
  return {
    cells, got, reversing, cheaper, saving, priced, cachedReversing, holdBoth, holdEachOnly,
    driver: {
      full: { input: r((c) => c.input, full), output: r((c) => c.output, full), length: r((c) => c.skillTokens, full) },
      noCache: { input: r((c) => c.uncached, noCache), output: r((c) => c.output, noCache), length: r((c) => c.skillTokens, noCache) },
      sonnet: { input: r((c) => c.uncached, noCache, sonnet), output: r((c) => c.output, noCache, sonnet) },
    },
  };
}

// ── the words ─────────────────────────────────────────────────────────────────

const money = (v) => `${v < 0 ? '&minus;' : '+'}$${Math.abs(v).toFixed(2)}`;
const r2 = (v) => `${v < 0 ? '&minus;' : '+'}${Math.abs(v).toFixed(2)}`;
const cell = (c) => `<code>${c.skill}</code> on <code>${c.model}</code>`;
const stacked = (c) => `${c.skill}<br><span class="muted">${c.model}</span>`;
const list = (a) => (a.length < 2 ? a.join('') : a.length === 2 ? a.join(' and ') : `${a.slice(0, -1).join(', ')}, and ${a[a.length - 1]}`);
const table = (head, rows) => `    <!--driftproof:tw--><div class="table-wrap"><table>\n      <thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>\n      <tbody>\n${rows.map((r) => `        <tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('\n')}\n      </tbody>\n    </table></div><!--/driftproof:tw-->`;

function note(a) {
  const g = a.got;
  return `    <p class="muted" id="cost-direction-note"><strong>Note, ${DATE}.</strong> The cost directions on this page depend on which tasks were run and on how reused input is priced. ${g.cheaperReversing} of the ${g.cheaper} cells where the skill made the call cheaper, including ${g.savingReversing} of the ${g.saving} savings above, turn dearer when one task is left out. The ranges are in the <a href="#amendment-cost-direction">${VERSION} entry</a> under Amendments.</p>\n`;
}

function entry(a) {
  const g = a.got; const rev = (c) => c.full.reversals.length > 0; const d = a.driver;
  const names = (set) => list(set.map(cell));
  const [both] = a.holdEachOnly; const [task] = both.noCache.reversals; const plain = (v) => `$${Math.abs(v).toFixed(2)}`;
  if (both.noCache.reversals.length !== 1) throw new Error('Report 005 cost direction: the sentence on the combined check names one task');
  return `  <div class="card" id="amendment-cost-direction">
    <p><strong>${VERSION} &middot; ${DATE}</strong>. <strong>This entry says how firmly the receipts hold each cost direction on this page, and adds a dated note under the headline. No published figure, count or receipt changes. The summary at the top of the page is reworded to match; no other earlier text is edited.</strong></p>
    <p><strong>Where it came from.</strong> <a href="${SUPPLEMENT}">Signal Intelligence Systems Ltd</a> rebuilt this page byte for byte from v0.32.0, then left out one task at a time and found that some cost directions reverse. They reported it in <a href="${DISCUSSION}">discussion 3</a>. We recomputed it from the ${g.cells} receipts with our own code and got the same result: ${g.reversals} of ${g.omissions} omissions reverse the direction, in ${g.reversing} of ${g.cells} cells. The analysis is theirs; the cached-input figures further down are ours.</p>
    <p><strong>The ${g.reversing} cells that reverse.</strong> Dollars per 1,000 calls, with the skill minus without. Each cell has seven tasks; the range is the lowest and highest value with one of them left out.</p>
${table(['Skill and model', 'All seven tasks', 'Range, one left out', 'Left-out task that reverses it'], a.reversing.map((c) => [stacked(c), money(c.full.value), `${money(c.full.low)} to ${money(c.full.high)}`, c.full.reversals.map((x) => `${x.task}<br>gives ${money(x.value)}`).join('<br>')]))}
    <p><strong>What that does to this page's claims.</strong> &ldquo;In ${g.cheaper} of ${g.cells} cells the skill made the call cheaper&rdquo;: ${g.cheaperReversing} of those ${g.cheaper} turn dearer when one task is left out, ${names(a.cheaper.filter(rev))}. &ldquo;${g.saving} report a saving&rdquo;: ${g.savingReversing} of those ${g.saving} do, ${names(a.saving.filter(rev))}. &ldquo;${g.priced} carry a price&rdquo;: ${g.pricedReversing} of those ${g.priced} turn cheaper, ${names(a.priced.filter(rev))}. The other ${g.cells - g.reversing} cells keep their direction whichever single task is left out.</p>
    <p><strong>Reused input.</strong> This page prices input served from cache at the full list rate, and says so. With cached input left out, ${g.cachedReversing} of ${g.cells} cells reverse and ${g.cheaperCachedOut} are cheaper with the skill, not ${g.cheaper}. The last column is the share of the list rate at which cached input would make the two arms cost the same; below it, the direction is the reversed one.</p>
${table(['Skill and model', 'As published', 'Cached input left out', 'Reverses below'], a.cachedReversing.map((c) => [stacked(c), money(c.full.value), money(c.noCache.value), `${(c.breakEven * 100).toFixed(1)}% of list`]))}
    <p>Neither basis is a bill. Full price overstates what cached input costs and leaving it out understates it. <a href="../007/index.html#amendments">Report 007's v1.1 entry</a> records the same problem on its own three cells. ${g.holdBoth} of the ${g.cheaper} cheaper cells keep their direction on both bases, whichever single task is left out: ${names(a.holdBoth)}. One more cell, ${cell(both)}, keeps its saving under either change alone but not under both, as <a href="${DISCUSSION}">pilotghost pointed out in discussion 3</a>: per 1,000 calls it saves ${plain(both.full.value)} as published, ${plain(both.noCache.value)} with cached input left out and ${plain(both.full.without[task.task])} with <code>${task.task}</code> left out, but costs ${plain(task.value)} more with both.</p>
    <p><strong>The cost driver is qualified too.</strong> v1.1 and v1.2 say the cost-driver correlation is not qualified. It is qualified here. Input tracks cost at r = ${r2(d.full.input)} as published. With cached input left out, uncached input tracks cost at r = ${r2(d.noCache.input)}, output at ${r2(d.noCache.output)} (${r2(d.full.output)} as published) and the skill's own length at ${r2(d.noCache.length)} (${r2(d.full.length)} as published). Input is still the closest of the three over all ${g.cells} cells, by a smaller margin. On <code>claude-sonnet-5</code> alone it is not: output tracks cost at ${r2(d.sonnet.output)} and uncached input at ${r2(d.sonnet.input)}.</p>
    <p><strong>How to read the dollar figures.</strong> Read each one as the average over these seven tasks, answered once per arm, with cached input at list price. Where this page calls the token change &ldquo;the durable cost fact&rdquo;, read that as a fact about these runs, not about the skill on other tasks. A range here shows how much the choice of tasks matters. It is not a confidence interval, and it does not show how much a repeat run would differ.</p>
    <p class="muted">This entry changes the page's bytes. The size and SHA-256 in the supplement remain correct for the page at v0.32.0.</p>
  </div>
`;
}

// ── the insertions ────────────────────────────────────────────────────────────

const NOTE_LINE = / *<p class="muted" id="cost-direction-note">[^\n]*<\/p>\n/;
const CARD = / {2}<div class="card" id="amendment-cost-direction">\n[\s\S]*?\n {2}<\/div>\n\n/;
const has = (html) => ({ note: html.includes('id="cost-direction-note"'), entry: html.includes('id="amendment-cost-direction"') });

// Goes after the note and the entry of 2026-10-03, which must already be on the page.
function apply(html, opts = {}) {
  const had = has(html);
  if (had.note !== had.entry) throw new Error(`Report 005 carries part of the ${VERSION} amendment; refusing to add the rest`);
  if (had.note) return html;
  const a = compute(opts.receipts);
  const n = /<p class="muted interim-note" id="interim-note">[^\n]*<\/p>\n/.exec(html);
  if (!n) throw new Error('Report 005: the note of 2026-10-03 is not on the page');
  let out = html.slice(0, n.index + n[0].length) + note(a) + html.slice(n.index + n[0].length);
  const e = / {2}<div class="card" id="amendment-interim-note">\n[\s\S]*?\n {2}<\/div>\n\n/.exec(out);
  if (!e) throw new Error('Report 005: the entry of 2026-10-03 is not on the page');
  const at = e.index + e[0].length;
  out = `${out.slice(0, at)}${entry(a)}\n${out.slice(at)}`;
  return out;
}

const strip = (html) => html.replace(NOTE_LINE, '').replace(CARD, '');

module.exports = { DATE, VERSION, EXPECTED, SUPPLEMENT, DISCUSSION, compute, readCell, note, entry, apply, strip };
