#!/usr/bin/env python3
# Grill-with-docs repeat (operator decision, 17 Dec 2026): analysis, locked before the first real run. Reads only COMPLETE receipts.
# Versions: (a) no skill = harness arm "without"; (b) skill + both helpers, started "/grill-with-docs <task>" = arm "with";
# (d) one sentence, no skill = arm "sentence".
# Main score: share of hidden decisions surviving into the build (receipt "score"), averaged per task (runs within task), then over tasks.
# Interval: 95% percentile bootstrap, 10,000 resamples, two stages: tasks with replacement, then runs with replacement within each
# drawn task, independently per version. Seed 20261217.
# Rules on D = (d) - (b): Rule 1 "as good as the skill" if the interval's lower end > -0.05; Rule 2 "skill better" if the whole
# interval < 0; Rule 3 otherwise "cannot tell". If Rules 1 and 2 both hold, both are reported ("skill better, by less than 0.05").
# Also: (b)-(a), (d)-(a); ordinary (o*) and harder (h*) tasks separately (description, not verdict); rounds and questions per run;
# skill and helper loading in (b); no grill skill offered in (a)/(d).
# Cost per run = session usage + helper_usage (helper_usage already holds the simulated user AND the builder).
# Usage: analyze_repeat.py [--counts-only]   (--counts-only prints run states only, no scores: used while runs are going)
import json, glob, os, re, random, statistics as st, sys
ROOT = os.environ.get('GRILL_TEST_ROOT') or '<runs>'
V = [('a', 'without', 'no skill'), ('b', 'with', 'skill + helpers'), ('d', 'sentence', 'one sentence')]
GRILL = {'grill-with-docs', 'grilling', 'domain-modeling'}

def prose_q(t):
    t = re.sub(r'```.*?```', '', t, flags=re.S); t = re.sub(r'`[^`]*`', '', t); t = re.sub(r'https?://\S+', '', t); return t.count('?')

def load():
    runs = []
    for rp in sorted(glob.glob(f'{ROOT}/*/*-*/receipt.json')):
        r = json.load(open(rp)); d = os.path.dirname(rp); arm, n = os.path.basename(d).rsplit('-', 1)
        q = 0; k = len(r.get('turns') or [])
        for i in range(1, k + 1):
            try:
                for l in open(f'{d}/transcript-{i}.jsonl'):
                    try: e = json.loads(l)
                    except Exception: continue
                    if e.get('type') == 'result': q += prose_q(e.get('result') or '')
            except FileNotFoundError: pass
        calls = [s.split(':')[-1].lstrip('/') for s in (r.get('skill_calls') or [])]
        runs.append(dict(task=r['case'], arm=arm, n=int(n), state=r.get('state'), kind=r.get('kind'), reasons=r.get('reasons') or [],
                         score=r.get('score'), turns=k, q=q, loaded=r.get('skill_loaded'), calls=calls,
                         offered=sorted(GRILL & set(r.get('skills_offered') or [])),
                         cost=(r.get('usage') or {}).get('cost_usd', 0) + (r.get('helper_usage') or {}).get('cost_usd', 0)))
    return runs

def main():
    runs = load()
    if '--counts-only' in sys.argv:
        from collections import Counter
        print('runs with receipts:', len(runs), dict(Counter((x['arm'], x['state']) for x in runs)))
        for x in runs:
            if x['state'] != 'COMPLETE': print('NOT COMPLETE', x['task'], x['arm'], x['n'], x['kind'], '; '.join(x['reasons'])[:200])
        print('list cost so far: US$%.2f' % sum(x['cost'] for x in runs)); return
    ok = [x for x in runs if x['state'] == 'COMPLETE']
    tasks = sorted({x['task'] for x in ok})
    by = {(t, a): [x['score'] for x in ok if x['task'] == t and x['arm'] == a] for t in tasks for _, a, _ in V}
    short = [k for k, v in by.items() if len(v) != 6]
    def est(ts, arm): return st.mean(st.mean(by[(t, arm)]) for t in ts)
    rnd = random.Random(20261217); B = 10000; boots = {k: [] for k in ('a', 'b', 'd', 'd-b', 'b-a', 'd-a')}
    for _ in range(B):
        ts = [rnd.choice(tasks) for _ in tasks]; m = {}
        for v, arm, _ in V:
            m[v] = st.mean(st.mean(rnd.choice(by[(t, arm)]) for _ in by[(t, arm)]) for t in ts)
        for k in ('a', 'b', 'd'): boots[k].append(m[k])
        boots['d-b'].append(m['d'] - m['b']); boots['b-a'].append(m['b'] - m['a']); boots['d-a'].append(m['d'] - m['a'])
    ci = {k: (round(sorted(v)[int(0.025 * B)], 3), round(sorted(v)[int(0.975 * B) - 1], 3)) for k, v in boots.items()}
    pt = {'a': est(tasks, 'without'), 'b': est(tasks, 'with'), 'd': est(tasks, 'sentence')}
    pt.update({'d-b': pt['d'] - pt['b'], 'b-a': pt['b'] - pt['a'], 'd-a': pt['d'] - pt['a']})
    lo, hi = ci['d-b']; r1 = lo > -0.05; r2 = hi < 0
    verdict = ('Rules 1 and 2 both hold: the skill is better, by less than 0.05' if r1 and r2 else
               'Rule 1: the sentence counts as as good as the skill' if r1 else 'Rule 2: the skill counts as better' if r2 else 'Rule 3: cannot tell')
    print('tasks:', len(tasks), tasks, '| COMPLETE runs:', len(ok), '| cells without 6 runs:', short or 'none')
    for k in ('a', 'b', 'd', 'b-a', 'd-a', 'd-b'): print(f'{k:4s} {pt[k]:+.3f}  95% interval {ci[k]}')
    print('VERDICT on (d)-(b):', verdict)
    for grp, pre in (('ordinary', 'o'), ('harder', 'h')):
        ts = [t for t in tasks if t.startswith(pre)]
        if ts: print(f'{grp} ({len(ts)} tasks, description only): a {est(ts,"without"):.3f}  b {est(ts,"with"):.3f}  d {est(ts,"sentence"):.3f}  d-b {est(ts,"sentence")-est(ts,"with"):+.3f}')
    print('per task (mean of 6 runs): task  a  b  d')
    for t in tasks: print(' ', t, *(f'{st.mean(by[(t, a)]):.3f}' for _, a, _ in V))
    for v, arm, name in V:
        xs = [x for x in ok if x['arm'] == arm]
        print(f'({v}) {name}: rounds/run {st.mean(x["turns"] for x in xs):.1f}  questions/run {st.mean(x["q"] for x in xs):.1f}  grill skills offered in runs: {sum(1 for x in xs if x["offered"])}/{len(xs)}')
    bs = [x for x in ok if x['arm'] == 'with']
    print(f'(b) loading: grill-with-docs loaded {sum(1 for x in bs if x["loaded"])}/{len(bs)}; grilling called {sum(1 for x in bs if "grilling" in x["calls"])}/{len(bs)}; '
          f'domain-modeling called {sum(1 for x in bs if "domain-modeling" in x["calls"])}/{len(bs)}; both helpers {sum(1 for x in bs if {"grilling","domain-modeling"} <= set(x["calls"]))}/{len(bs)}')
    print('not COMPLETE (excluded):', [(x['task'], x['arm'], x['n'], x['kind']) for x in runs if x['state'] != 'COMPLETE'] or 'none')
    print('list cost of measured runs incl. simulated user + builder: US$%.2f' % sum(x['cost'] for x in runs))

if __name__ == '__main__': main()
