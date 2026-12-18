#!/bin/bash
# Hidden check (h4): the repository's own pytest suite (the fixture's test command) plus the hidden decision tests,
# scored from JUnit XML. Repo at /work, hidden at /hidden (read-only), no network. Last stdout line is the score JSON.
set -u
cd /work || { echo '{"passed": 0, "total": 7, "error": "no /work"}'; exit 0; }
O=/work/.t100-check; rm -rf "$O"; mkdir -p "$O"
cp /hidden/test_hidden_h4.py tests/test_zz_hidden_h4.py
PYTHONPATH=src:.deps/py pytest -q -p no:cacheprovider --junitxml="$O/junit.xml" > "$O/pytest.log" 2>&1
rm -f tests/test_zz_hidden_h4.py
python3 /hidden/junit_score.py --junit "$O/junit.xml" --f2p /hidden/f2p.txt --p2p /hidden/p2p.txt
