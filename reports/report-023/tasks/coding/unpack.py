#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Unpack the coding task bundles: python3 tasks/coding/unpack.py [OUT_DIR]

Writes each <task>.json's files under OUT_DIR/<task>/ (default: tasks/coding/unpacked) and checks
every file's sha256 against the bundle. Python 3.8 or later, no packages needed."""
import glob, hashlib, json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, 'unpacked')
n = 0
for b in sorted(glob.glob(os.path.join(here, '*.json'))):
    d = json.load(open(b, encoding='utf-8'))
    for rel, f in d['files'].items():
        data = f['text'].encode('utf-8')
        if hashlib.sha256(data).hexdigest() != f['sha256']:
            sys.exit('sha256 mismatch: %s/%s' % (d['task'], rel))
        p = os.path.join(out, d['task'], rel)
        if os.path.relpath(p, out).startswith('..'):
            sys.exit('refused path: %s' % rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, 'wb').write(data)
        n += 1
print('%d files written under %s, every sha256 matched' % (n, out))
