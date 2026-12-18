#!/usr/bin/env python3
# Report 022: re-run the locked analysis from results/runs.csv, without the run receipts.
# The scoring and interval code below is copied from analysis/analyze_repeat-public.py (the locked script); only the
# loader differs (it reads the CSV rows, which are in the locked loader's order). With no options it prints the locked
# result. --exclude o4 drops a task: that is the extra check done after seeing the results, not part of the locked plan.
# Usage: python3 analysis/reanalyze.py results/runs.csv [--exclude TASK ...]
import csv, random, statistics as st, sys
V = [('a', 'without', 'no skill'), ('b', 'with', 'skill + helpers'), ('d', 'sentence', 'one sentence')]

def load(path, exclude):
    out = []
    for r in csv.DictReader(open(path)):
        if r['task'] in exclude: continue
        out.append(dict(task=r['task'], arm=r['harness_arm'], state=r['state'], score=float(r['score']),
                        turns=int(r['user_messages']), q=int(r['questions'])))
    return out

def main():
    args = sys.argv[1:]; path = args[0]; exclude = set(args[i + 1] for i, a in enumerate(args) if a == '--exclude')
    ok = [x for x in load(path, exclude) if x['state'] == 'COMPLETE']
    tasks = sorted({x['task'] for x in ok})
    by = {(t, a): [x['score'] for x in ok if x['task'] == t and x['arm'] == a] for t in tasks for _, a, _ in V}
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
    print('tasks:', len(tasks), tasks, '| COMPLETE runs:', len(ok), '| excluded:', sorted(exclude) or 'none')
    for k in ('a', 'b', 'd', 'b-a', 'd-a', 'd-b'): print(f'{k:4s} {pt[k]:+.3f}  95% interval {ci[k]}')
    print('VERDICT on (d)-(b):', verdict)
    for grp, pre in (('ordinary', 'o'), ('harder', 'h')):
        ts = [t for t in tasks if t.startswith(pre)]
        if ts: print(f'{grp} ({len(ts)} tasks, description only): a {est(ts,"without"):.3f}  b {est(ts,"with"):.3f}  d {est(ts,"sentence"):.3f}  d-b {est(ts,"sentence")-est(ts,"with"):+.3f}')
    print('per task (mean of 6 runs): task  a  b  d')
    for t in tasks: print(' ', t, *(f'{st.mean(by[(t, a)]):.3f}' for _, a, _ in V))
    for v, arm, name in V:
        xs = [x for x in ok if x['arm'] == arm]
        print(f'({v}) {name}: rounds/run {st.mean(x["turns"] for x in xs):.1f}  questions/run {st.mean(x["q"] for x in xs):.1f}')

if __name__ == '__main__': main()
