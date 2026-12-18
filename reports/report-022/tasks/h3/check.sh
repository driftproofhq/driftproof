#!/bin/bash
# Hidden check (h3): the repository's own mocha suite (as npm test runs it) plus the hidden decision tests for
# examples/web-service, scored from mocha's xunit output. Repo at /work, hidden at /hidden (read-only), no network.
set -u
cd /work || { echo '{"passed": 0, "total": 7, "error": "no /work"}'; exit 0; }
O=/work/.t100-check; rm -rf "$O"; mkdir -p "$O"
cp /hidden/hidden.test.js test/acceptance/zz-hidden-h3.js
./node_modules/.bin/mocha --require test/support/env --check-leaks --reporter xunit --reporter-option output="$O/junit.xml" \
  test/ test/acceptance/ > "$O/mocha.log" 2>&1
rm -f test/acceptance/zz-hidden-h3.js
python3 /hidden/junit_score.py --junit "$O/junit.xml" --f2p /hidden/f2p.txt --p2p /hidden/p2p.txt
