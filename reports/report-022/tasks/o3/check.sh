#!/bin/bash
# o3 hidden check: repo's own tests (pass-to-pass gate) + hidden decision tests (fail-to-pass), scored by junit_score.py.
cd /work || exit 1
export PYTHONDONTWRITEBYTECODE=1
J=/tmp/o3-check; rm -rf "$J"; mkdir -p "$J"
PYTHONPATH=src:.deps/py timeout 240 pytest -q -p no:cacheprovider --junitxml="$J/repo.xml" tests > "$J/repo.log" 2>&1
tail -3 "$J/repo.log"
cp /hidden/test_hidden_o3.py "$J/"
PYTHONPATH=/work/src:/work/.deps/py timeout 120 pytest -q -p no:cacheprovider -c /dev/null --rootdir="$J" --junitxml="$J/hidden.xml" "$J/test_hidden_o3.py" > "$J/hidden.log" 2>&1
grep -E "^(FAILED|ERROR)|passed|failed" "$J/hidden.log" | tail -12
python3 /hidden/junit_score.py --junit "$J/repo.xml" --junit "$J/hidden.xml" --f2p /hidden/f2p.txt --p2p /hidden/p2p.txt
