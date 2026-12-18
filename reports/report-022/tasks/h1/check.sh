#!/bin/bash
# Hidden check (h1): the repository's own vitest suite plus the hidden decision tests, scored from JUnit.
# Repo at /work, hidden files at /hidden (read-only), no network. Last stdout line is the score JSON.
set -u
cd /work || { echo '{"passed": 0, "total": 7, "error": "no /work"}'; exit 0; }
O=/work/.t100-check; rm -rf "$O"; mkdir -p "$O"
cp /hidden/hidden.test.ts test/zz-hidden-h1.test.ts
./node_modules/.bin/vitest run --reporter=junit --outputFile="$O/junit.xml" > "$O/vitest.log" 2>&1
rm -f test/zz-hidden-h1.test.ts
python3 /hidden/junit_score.py --junit "$O/junit.xml" --f2p /hidden/f2p.txt --p2p /hidden/p2p.txt
