#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
'use strict';
const fs = require('node:fs'), path = require('node:path');
const RC = require('./report-count'), {esc} = require('./site-chrome');
const ROOT = path.resolve(__dirname, '..');
const REL = 'docs/writing/three-releases/index.html';
const OPEN = '<!--driftproof:report-021-essay-->', CLOSE = '<!--/driftproof:report-021-essay-->';
const OPEN22 = '<!--driftproof:report-022-essay-->', CLOSE22 = '<!--/driftproof:report-022-essay-->';
const OPEN23 = '<!--driftproof:report-023-essay-->', CLOSE23 = '<!--/driftproof:report-023-essay-->';
const OPEN24 = '<!--driftproof:report-024-essay-->', CLOSE24 = '<!--/driftproof:report-024-essay-->';
function renderEssay(html, root = ROOT) {
  const rows = JSON.parse(fs.readFileSync(path.join(root, 'docs/data/reports.json'), 'utf8')).reports;
  const sentence = rows.find(r => r.number.value === '021').verdict_line.value;
  const page = fs.readFileSync(path.join(root, 'docs/reports/021/index.html'), 'utf8');
  if (!require('./html-text').htmlToText(page, {collapse: true}).includes(sentence)) throw new Error('Report 021 essay sentence is absent from the approved page');
  const block = OPEN + '<p><a href="/reports/021/">Report #021</a>: ' + esc(sentence) + '</p>' + CLOSE;
  const anchor = '<!--/driftproof:campaign-essay-->';
  let out = String(html);
  if (out.includes(OPEN)) out = out.replace(new RegExp(OPEN + '[\\s\\S]*?' + CLOSE), block);
  else {
    if (!out.includes(anchor)) throw new Error('campaign essay insertion point missing');
    out = out.replace(anchor, anchor + '\n' + block);
  }
  // Issue 865: Report 022 follows, with its headline sentence, read from its row and held to its page.
  const r22 = rows.find(r => r.number.value === '022');
  if (r22) {
    const s22 = r22.headline_counts.value;
    const p22 = fs.readFileSync(path.join(root, 'docs/reports/022/index.html'), 'utf8');
    if (!require('./html-text').htmlToText(p22, {collapse: true}).includes(s22)) throw new Error('Report 022 essay sentence is absent from the page');
    const block22 = OPEN22 + '<p><a href="/reports/022/">Report #022</a>: ' + esc(s22) + '</p>' + CLOSE22;
    if (out.includes(OPEN22)) out = out.replace(new RegExp(OPEN22 + '[\\s\\S]*?' + CLOSE22), block22);
    else out = out.replace(CLOSE, CLOSE + '\n' + block22);
  }
  // Issue 867: Report 023 follows Report 022, with its headline sentence and, per model, how many of
  // its five lines hurt by its rule, counted from the page's table of lines at a glance.
  const r23 = rows.find(r => r.number.value === '023');
  if (r23) {
    const s23 = r23.headline_counts.value;
    const p23 = fs.readFileSync(path.join(root, 'docs/reports/023/index.html'), 'utf8');
    if (!require('./html-text').htmlToText(p23, {collapse: true}).includes(s23)) throw new Error('Report 023 essay sentence is absent from the page');
    const glance = (/<table\b[^>]*>(?:(?!<\/table>)[\s\S])*?<th>Line<\/th><th>Reddit<\/th><th>Task set<\/th><th>Opus 5\.5<\/th><th>Sonnet 5\.5<\/th><th>Opus 5\.6<\/th><th>Sonnet 5\.6<\/th>([\s\S]*?)<\/table>/.exec(p23) || [])[1];
    if (!glance) throw new Error('Report 023 table of lines at a glance is missing');
    const cells = [...glance.matchAll(/<tr>((?:<td>[\s\S]*?<\/td>){7})<\/tr>/g)].map(m => [...m[1].matchAll(/<td>([\s\S]*?)<\/td>/g)].map(c => c[1]));
    if (cells.length !== 5) throw new Error('Report 023 table of lines at a glance does not hold five lines');
    const hurt = (i) => cells.filter(c => c[i].startsWith('Hurts')).length;
    const block23 = OPEN23 + '<p><a href="/reports/023/">Report #023</a>: ' + esc(s23) + ' Of its five lines, by the rule fixed before the runs, ' + hurt(3) + ' hurt on Opus 5.5, ' + hurt(4) + ' hurt on Sonnet 5.5, ' + hurt(5) + ' hurt on Opus 5.6 and ' + hurt(6) + ' hurt on Sonnet 5.6; on each model one of them is the tests line, which held back fixes of outdated tests, mostly to ask first. The 5.6 models ran on a newer Claude Code (2.1.354, against 2.1.335), so a 5.5 to 5.6 difference is not the model alone.</p>' + CLOSE23;
    if (out.includes(OPEN23)) out = out.replace(new RegExp(OPEN23 + '[\\s\\S]*?' + CLOSE23), block23);
    else if (out.includes(CLOSE22)) out = out.replace(CLOSE22, CLOSE22 + '\n' + block23);
    else throw new Error('Report 023 essay insertion point missing');
  }
  // Issue 871: Report 024 follows Report 023, with its headline sentence and its verdicts counted from the page's tables.
  const r24 = rows.find(r => r.number.value === '024');
  if (r24) {
    const s24 = r24.headline_counts.value;
    const p24 = fs.readFileSync(path.join(root, 'docs/reports/024/index.html'), 'utf8');
    if (!require('./html-text').htmlToText(p24, {collapse: true}).includes(s24)) throw new Error('Report 024 essay sentence is absent from the page');
    const read = [...p24.matchAll(/<span class="v v-none">([^<]+)<\/span>/g)].map(m => m[1]);
    const none = read.filter(x => x === 'no separation detected').length, few = read.filter(x => x === 'too much variation to tell').length;
    if (read.length !== 6 || none + few !== 6) throw new Error('Report 024 does not hold six verdicts of the two known kinds');
    const block24 = OPEN24 + '<p><a href="/reports/024/">Report #024</a>: ' + esc(s24) + ' Its six comparisons read ' + none + ' no separation detected and ' + few + ' too much variation to tell, on one case per skill, which is not evidence that nothing changed.</p>' + CLOSE24;
    if (out.includes(OPEN24)) out = out.replace(new RegExp(OPEN24 + '[\\s\\S]*?' + CLOSE24), block24);
    else if (out.includes(CLOSE23)) out = out.replace(CLOSE23, CLOSE23 + '\n' + block24);
    else throw new Error('Report 024 essay insertion point missing');
  }
  const reports = RC.numberWord(RC.reportCount(root));
  const kinds = RC.numberWord(new Set(rows.map(r => r.type.value)).size);
  return out.replace(new RegExp('\\b(?:' + RC.NUMBER_WORD + ') reports in', 'gi'), reports[0].toUpperCase() + reports.slice(1) + ' reports in')
    .replace(new RegExp('What I take from (?:' + RC.NUMBER_WORD + ') reports'), 'What I take from ' + reports + ' reports')
    .replace(new RegExp('\\b(?:' + RC.NUMBER_WORD + ') report types\\b', 'g'), kinds + ' report types');
}
// A focused update keeps prior campaign entries intact when an older reader is unavailable.
function renderReadme(text, root = ROOT) {
  const rows = JSON.parse(fs.readFileSync(path.join(root, 'docs/data/reports.json'), 'utf8')).reports;
  const newest = rows.slice().sort((a,b) => Number(b.number.value) - Number(a.number.value))[0];
  const sentence = JSON.parse(fs.readFileSync(path.join(root, 'docs/data/report-summaries.json'), 'utf8')).reports['021'].points.find(p=>p.lead==='What we found.').text;
  const page = fs.readFileSync(path.join(root, 'docs/reports/021/index.html'), 'utf8');
  if (!require('./html-text').htmlToText(page, {collapse:true}).includes(sentence)) throw new Error('Report 021 README sentence is absent from the approved page');
  const counts = {reports:RC.numberWord(RC.reportCount(root)),kinds:RC.numberWord(new Set(rows.map(r=>r.type.value)).size),essay:RC.essayCount(fs.readFileSync(path.join(root, REL),'utf8'))};
  let out = RC.writeReadmeCounts(text, counts);
  out = out.replace(/the newest being [^.]+\./, 'the newest being ' + newest.type.value.replace(/ report$/, '').toLowerCase() + '.');
  const open='<!--driftproof:campaign-readme-->',close='<!--/driftproof:campaign-readme-->';
  const a=out.indexOf(open),b=out.indexOf(close);
  if(a<0||b<a)throw new Error('campaign README block missing');
  const entry='- **[Report #021](https://driftproofhq.com/reports/021/)**: *rules-file quality*. '+sentence;
  let block=out.slice(a+open.length,b);
  const existing=/^- \*\*\[Report #021\][^\n]*$/m;
  block=existing.test(block)?block.replace(existing,entry):block.replace(/\n?$/, '\n'+entry+'\n');
  return out.slice(0,a+open.length)+block+out.slice(b);
}
module.exports = {renderEssay, renderReadme, REL};
if (require.main === module) {
  const file = path.join(ROOT, REL), before = fs.readFileSync(file, 'utf8');
  const after = require('./build-head-tags').render(renderEssay(before), REL.slice(5));
  if (process.argv.includes('--check')) {
    if (before !== after) { console.error('Report 021 essay: stale'); process.exitCode = 1; }
    else console.log('Report 021 essay: approved sentence and report counts current');
  } else { fs.writeFileSync(file, after); console.log('Report 021 essay: built from the approved page and report catalogue'); }
}
