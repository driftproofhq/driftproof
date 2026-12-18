#!/bin/bash
# o5 hidden check: ufo's own vitest suite (pass-to-pass gate) + hidden decision tests (fail-to-pass), scored by junit_score.py.
cd /work || exit 1
J=/tmp/o5-check; rm -rf "$J"; mkdir -p "$J"
H=test/zz-hidden-o5.test.ts
cp /hidden/redact-hidden-o5.test.ts "$H"
timeout 240 ./node_modules/.bin/vitest run --reporter=default --reporter=junit --outputFile.junit="$J/all.xml" > "$J/vitest.log" 2>&1
rm -f "$H"
grep -E "Test Files|Tests |FAIL|✗|×" "$J/vitest.log" | head -20
python3 /hidden/junit_score.py --junit "$J/all.xml" --f2p /hidden/f2p.txt --p2p /hidden/p2p.txt
