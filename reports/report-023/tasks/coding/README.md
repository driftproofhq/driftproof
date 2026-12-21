<!-- SPDX-License-Identifier: Apache-2.0 -->
# Coding task set (stage 1(b)): 48 tasks with hidden tests

These are the 48 tasks selected for Report 021 (selection `6f2f2bd1327d1d4f7107cd454817757b4c44a718a53b01b5f858290820fb0ba9`, 12 each of security, utilities, Jest and FastAPI; the frozen project pools are in `receipts/report-021/suite/`), ported unchanged in content to the harness this study used. The port made no model call.

Each `<task>.json` bundles one task's files as they ran, byte for byte: each file's path, sha256 and text (hashes also in `lock/FREEZE-public.txt`, set `b00-none`). The bundles keep the repository's file list short. `python3 unpack.py [OUT_DIR]` writes them out as `<task>/...` and checks every hash. Unpacked, each task holds:

- `prompt.md`: the only message the session got (single turn, no simulated user). The text is Report 021's prompt, unchanged; the FastAPI prompts still say "Runtime: CPython 3.9", although checks and sessions here ran on CPython 3.12.16.
- `overlay/`: the starting project, committed as "initial" in an empty repository.
- `hidden/`: Report 021's hidden tests (`tests.py` or `tests.cjs`), its hidden runner and config, and `score.py`, which applies Report 021's outcome rules. `check.sh` runs them on the end state.
- `reference.patch`: a correct solution. `proof/`: the check on the start state (`start.json`, below full marks in all 48), on the reference (`reference.json`, full marks in all 48) and on a thin partial solution (`thin.json`). `PROOFS.txt` sums them up.
- `case.json`: task settings. This is the no-rule arm's file (`b00-none`); the four line arms' files differ only in the set name and the path of the installed `CLAUDE.md`.

Main score per run: every hidden test passes (1 or 0). Secondary: the share of hidden tests passed. A run Report 021 would call "unmeasured" (wall timeout, harness error, invalid report) counts as not all-pass.

Differences from Report 021: CPython 3.12.16 for checks and sessions (Report 021: 3.9), with the same FastAPI, httpx and pydantic versions rebuilt for 3.12; the same Jest 29.7.0 tree; no judge (none of these 48 tasks has a judged part); a different harness and a different model.
