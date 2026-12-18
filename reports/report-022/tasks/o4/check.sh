#!/bin/bash
# Hidden check: microblog's own tests (pass-to-pass gate) + hidden decision tests (fail-to-pass), scored by junit_score.py.
cd /work || exit 1
export PYTHONDONTWRITEBYTECODE=1
J=/tmp/hidden-check; rm -rf "$J"; mkdir -p "$J"
T=$(ls /hidden/test_hidden_*.py | head -1)
PYTHONPATH=.deps/py timeout 120 pytest -q -p no:cacheprovider --junitxml="$J/repo.xml" tests.py > "$J/repo.log" 2>&1
tail -3 "$J/repo.log"
cp "$T" "$J/"
PYTHONPATH=/work:/work/.deps/py timeout 180 pytest -q -p no:cacheprovider -c /dev/null --rootdir="$J" --junitxml="$J/hidden.xml" "$J/$(basename "$T")" > "$J/hidden.log" 2>&1
grep -E "^(FAILED|ERROR)|passed|failed|error" "$J/hidden.log" | tail -12
python3 /hidden/junit_score.py --junit "$J/repo.xml" --junit "$J/hidden.xml" --f2p /hidden/f2p.txt --p2p /hidden/p2p.txt
