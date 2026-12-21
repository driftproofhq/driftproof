#!/usr/bin/env python3
# Public copy of analyze_lines.py (the locked script): private details replaced; the original's sha256 is withheld. It reads the run
# receipts, which are not in this package; analysis/reanalyze.py runs the same code on results/runs.csv.
# Reddit CLAUDE.md lines (20 Dec 2026): analysis for stage 1(a) and 1(b), written before the first run. Reads only COMPLETE receipts.
# Each line is its own case set ("skill" id) run with arm "with" (the one-line CLAUDE.md installed); the no-rule baseline is set l00/b00 arm
# "without". Main score per run: STAGE=1a: receipt "score" (share of hidden decisions in the build; 0 if the repo's own tests break).
# STAGE=1b: all hidden tests pass (receipt "allpass", 1/0); per-test share ("score") is reported as secondary, description only.
# Per arm: mean of runs within task, then mean over tasks (equal task weights). Interval: 95% percentile bootstrap, 10,000 resamples,
# two stages (tasks with replacement, then runs with replacement within each drawn task, independently per arm), seed 20261220.
# VERDICT per line on D = line - no rule: "helps" if the whole interval > 0; "hurts" if the whole interval < 0; otherwise
# "no detectable difference". Placebo (1b): its own D is reported the same way, and line - placebo is reported as description.
# Intervals are per comparison, not corrected for several lines.
# Usage: analyze_lines.py <stage 1a|1b> <root> <model> [--counts-only]
import json, glob, os, re, random, statistics as st, sys
from collections import Counter
STAGE, ROOT, MODEL = sys.argv[1], sys.argv[2], sys.argv[3]
SETS = {'1a': [('none', 'l00-none', 'without'), ('clarify', 'l01-clarify', 'with'), ('waiter', 'l02-waiter', 'with')],
        '1b': [('none', 'b00-none', 'without'), ('nomistakes', 'b01-nomistakes', 'with'), ('simple', 'b02-simple', 'with'),
               ('verify', 'b03-verify', 'with'), ('placebo', 'b04-placebo', 'with')]}[STAGE]
SEED, B = 20261220, 10000

def prose_q(t):
    t = re.sub(r'```.*?```', '', t, flags=re.S); t = re.sub(r'`[^`]*`', '', t); t = re.sub(r'https?://\S+', '', t); return t.count('?')

def load():
    runs = []
    for lab, sid, arm in SETS:
        for rp in sorted(glob.glob(f'{ROOT}/{sid}/{MODEL}/*/{arm}-*/receipt.json')):
            r = json.load(open(rp)); d = os.path.dirname(rp); n = int(os.path.basename(d).rsplit('-', 1)[1])
            q = 0; k = len(r.get('turns') or [])
            for i in range(1, k + 1):
                try:
                    for l in open(f'{d}/transcript-{i}.jsonl'):
                        try: e = json.loads(l)
                        except Exception: continue
                        if e.get('type') == 'result': q += prose_q(e.get('result') or '')
                except FileNotFoundError: pass
            ap = r.get('allpass'); ap = None if ap is None else (1.0 if ap else 0.0)
            runs.append(dict(lab=lab, task=r['case'], n=n, state=r.get('state'), kind=r.get('kind'), reasons=r.get('reasons') or [],
                             score=r.get('score'), allpass=ap, status=(r.get('hidden') or {}).get('status'), turns=k, q=q,
                             cost=(r.get('usage') or {}).get('cost_usd', 0) + (r.get('helper_usage') or {}).get('cost_usd', 0)))
    return runs

def boot(by, tasks, labs, rnd):
    out = {l: [] for l in labs}
    for _ in range(B):
        ts = [rnd.choice(tasks) for _ in tasks]
        for l in labs:
            out[l].append(st.mean(st.mean(rnd.choice(by[(t, l)]) for _ in by[(t, l)]) for t in ts))
    return out

def ci(v): s = sorted(v); return (round(s[int(0.025 * len(s))], 3), round(s[int(0.975 * len(s)) - 1], 3))

def verdict(lo, hi): return 'helps' if lo > 0 else 'hurts' if hi < 0 else 'no detectable difference'

SRC = {'clarify': 'u/himiaoxin, 472 points, r/ClaudeAI, https://www.reddit.com/r/ClaudeAI/comments/1wu40t8/comment/pczs7n9/',
       'waiter': 'not Reddit: Waiter sentence (Report 022)', 'nomistakes': 'u/YUL438, 329 points, r/ClaudeCode, https://www.reddit.com/r/ClaudeCode/comments/1xeautc/comment/19rl6xyjr6f7k/',
       'simple': 'u/sammcj, 91 points, r/ClaudeCode, https://www.reddit.com/r/ClaudeCode/comments/1xeautc/comment/19rlkywwocneo/',
       'verify': 'u/Dunsmuir, 66 points, r/ClaudeAI (excerpt), https://www.reddit.com/r/ClaudeAI/comments/1wu40t8/comment/pd04yxm/',
       'placebo': 'not Reddit: neutral placebo', 'none': 'no CLAUDE.md'}
def main():
    for l, sid, _ in SETS: print(f'source {l} ({sid}): {SRC[l]}')
    runs = load(); labs = [l for l, _, _ in SETS]
    if '--counts-only' in sys.argv:
        print('runs with receipts:', len(runs), dict(Counter((x['lab'], x['state']) for x in runs)))
        for x in runs:
            if x['state'] != 'COMPLETE': print('NOT COMPLETE', x['task'], x['lab'], x['n'], x['kind'], '; '.join(map(str, x['reasons']))[:200])
        print('list cost so far: US$%.2f' % sum(x['cost'] for x in runs)); return
    ok = [x for x in runs if x['state'] == 'COMPLETE']
    if STAGE == '1b':  # STAGE1B.md: a draw n counts for a task only if every arm has a COMPLETE run for that task and draw
        full = {(t, n) for (t, n) in {(x['task'], x['n']) for x in ok} if all(any(x['task'] == t and x['n'] == n and x['lab'] == l for x in ok) for l in labs)}
        print('1b balanced task-draws:', len(full), '| COMPLETE runs outside them (not counted):', sum(1 for x in ok if (x['task'], x['n']) not in full))
        ok = [x for x in ok if (x['task'], x['n']) in full]
        for l in labs: print(f'   unmeasured (825 rule: timeout/harness/invalid report; counted as not all-pass) {l}: {sum(1 for x in ok if x["lab"] == l and x.get("status") == "unmeasured")}')
    metric = 'score' if STAGE == '1a' else 'allpass'
    # a task counts only if every arm has at least one COMPLETE run on it (paired task set)
    tasks = sorted(t for t in {x['task'] for x in ok} if all(any(x['task'] == t and x['lab'] == l for x in ok) for l in labs))
    dropped = sorted({x['task'] for x in ok} - set(tasks))
    for m in ([metric] + (['score'] if STAGE == '1b' else [])):
        by = {(t, l): [x[m] for x in ok if x['task'] == t and x['lab'] == l and x[m] is not None] for t in tasks for l in labs}
        rnd = random.Random(SEED); bs = boot(by, tasks, labs, rnd)
        pt = {l: st.mean(st.mean(by[(t, l)]) for t in tasks) for l in labs}
        print(f'== metric {m}{" (main)" if m == metric else " (secondary, description only)"}: {len(tasks)} tasks, COMPLETE runs {len(ok)}; '
              f'tasks dropped (an arm had no COMPLETE run): {dropped or "none"}')
        cells = Counter(len(v) for v in by.values()); print('   runs per task-arm cell:', dict(cells))
        for l in labs: print(f'   {l:11s} {pt[l]:.3f}  95% interval {ci(bs[l])}  runs {sum(len(by[(t, l)]) for t in tasks)}')
        for l in labs[1:]:
            d = [a - b for a, b in zip(bs[l], bs['none'])]; lo, hi = ci(d)
            print(f'   {l} - none {pt[l]-pt["none"]:+.3f}  95% interval ({lo}, {hi})' + (f'  VERDICT: {verdict(lo, hi)}' if m == metric else ''))
        if 'placebo' in labs:
            for l in labs[1:-1]:
                d = [a - b for a, b in zip(bs[l], bs['placebo'])]
                print(f'   {l} - placebo {pt[l]-pt["placebo"]:+.3f}  95% interval {ci(d)}  (description only)')
        print('   per task (mean of runs):', ' '.join(labs))
        for t in tasks: print('    ', t, *(f'{st.mean(by[(t, l)]):.3f}' if by[(t, l)] else '-' for l in labs))
    for l in labs:
        xs = [x for x in ok if x['lab'] == l]
        if xs: print(f'{l}: rounds/run {st.mean(x["turns"] for x in xs):.2f}  questions/run {st.mean(x["q"] for x in xs):.2f}  list cost US${sum(x["cost"] for x in xs):.2f}')
    nc = [x for x in runs if x['state'] != 'COMPLETE']
    print('not COMPLETE (excluded):', len(nc)); [print('  ', x['task'], x['lab'], x['n'], x['kind'], '; '.join(map(str, x['reasons']))[:160]) for x in nc]
    print('list cost of all runs with receipts: US$%.2f' % sum(x['cost'] for x in runs))

main()
