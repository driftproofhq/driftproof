#!/usr/bin/env python3
# junit_score.py: hidden-check scorer for top100 cases (author P-a). Reads one or more JUnit XML files (pytest --junitxml,
# mocha xunit reporter, vitest junit reporter), scores the fail-to-pass set (f2p.txt) with the pass-to-pass set (p2p.txt)
# as a gate, plus optional extra items. Prints ONE JSON line (the runner reads the last line starting with "{").
#   total  = len(f2p) + number of extras (with --f2p-as-one: 1 + extras, the f2p set scoring its pass fraction)
#   passed = f2p passed + extras passed, or 0 when any p2p test did not pass (a fix that breaks other behaviour is no fix)
# Without --f2p (calibration), prints the raw id -> status map so prove.js can derive f2p/p2p from start and reference.
# A missing JUnit file or a test id absent from the results counts as failed.
import json, sys, argparse, os
import xml.etree.ElementTree as ET

ap = argparse.ArgumentParser()
ap.add_argument('--junit', action='append', default=[])
ap.add_argument('--f2p'); ap.add_argument('--p2p')
ap.add_argument('--extra', action='append', default=[], help='name=0|1')
ap.add_argument('--no-gate', action='store_true')
ap.add_argument('--f2p-as-one', action='store_true', help='the whole f2p set counts as ONE item worth its pass fraction')
a = ap.parse_args()

RANK = {'pass': 0, 'skip': 1, 'fail': 2}
raw = {}
for f in a.junit:
    try:
        root = ET.parse(f).getroot()
    except Exception:
        continue
    for tc in root.iter('testcase'):
        tid = (tc.get('classname') or '') + '::' + (tc.get('name') or '')
        st = 'pass'
        for ch in tc:
            if ch.tag in ('failure', 'error'): st = 'fail'
            elif ch.tag == 'skipped' and st == 'pass': st = 'skip'
        if tid not in raw or RANK[st] > RANK[raw[tid]]: raw[tid] = st

def load(p):
    if not p or not os.path.exists(p): return None
    return [l.rstrip('\n') for l in open(p, encoding='utf-8') if l.strip()]

extras = {}
for e in a.extra:
    k, _, v = e.partition('='); extras[k] = 1 if v.strip() in ('1', 'true', 'pass') else 0

f2p = load(a.f2p)
if f2p is None:
    print(json.dumps({'total': 0, 'passed': 0, 'calibrate': True, 'raw': raw, 'extras': extras}))
    sys.exit(0)
p2p = load(a.p2p) or []
f2p_failed = [t for t in f2p if raw.get(t) != 'pass']
p2p_failed = [t for t in p2p if raw.get(t) != 'pass']
gate_ok = a.no_gate or not p2p_failed
f2p_passed = len(f2p) - len(f2p_failed)
ex_passed = sum(extras.values())
if a.f2p_as_one:
    total = 1 + len(extras); f2p_pts = round(f2p_passed / len(f2p), 4) if f2p else 0
else:
    total = len(f2p) + len(extras); f2p_pts = f2p_passed
passed = (f2p_pts + ex_passed) if gate_ok else 0
print(json.dumps({'total': total, 'passed': passed, 'f2p_total': len(f2p), 'f2p_passed': f2p_passed, 'f2p_failed': f2p_failed[:50],
                  'p2p_total': len(p2p), 'p2p_ok': not p2p_failed, 'p2p_failed': p2p_failed[:50], 'gate': not a.no_gate,
                  'extras': extras, 'f2p_as_one': a.f2p_as_one, 'tests_seen': len(raw)}))
