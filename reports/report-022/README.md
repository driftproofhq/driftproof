<!-- SPDX-License-Identifier: Apache-2.0 -->
# Report 022 results package

Grill-with-docs against one plain sentence: 8 tasks, 3 versions, 6 runs each, 144 runs, all complete.

## What is here

- `tasks/<task>/`: each task as it ran. `prompt.md` is the first message (version (b) put `/grill-with-docs ` in front of it, version (d) put the sentence in front of it). `replies.json` holds the simulated user's persona, hidden decisions and fixed closing line. `check.sh` and `hidden/` are the hidden tests and their scorer. `reference.patch` is a correct build. `proof/wrong-defaults.patch` is a build that ignores the hidden decisions, and `proof/proof.md` records that the start scores 0, the reference 1 and the wrong-defaults build 0 (h2: 1 of 7, by design).
- `tasks/<task>/case.json`: task settings, including the builder's prompt and the sentence. The starting project is named by its public repository and commit.
- `skills.json`: the three skills version (b) installed, their repository, commit and the sha256 of every file. Their text is not copied here; fetch it from the repository at that commit.
- `lock/PREREG-public.md`: the rules, written and hashed before the first real run. `lock/FREEZE-public.txt`: the hash of every frozen task file, skill file and dependency bundle.
- `analysis/analyze_repeat-public.py`: the locked analysis script. It reads the run receipts, which are not in this package.
- `analysis/reanalyze.py`: the same scoring and interval code, reading `results/runs.csv` instead of the receipts.
- `results/runs.csv`: one row per run. `results/RESULT.txt`: the locked script's output. `results/RESULT-without-o4.txt`: the extra check without task o4, run after the results were seen.
- `lock/PREREG-waiter-public.md` and `results/RESULT-waiter.txt`: the follow-up check of the sentence packaged as a skill named waiter (48 runs on the same 8 tasks, 17 Dec 2026, 16:56 to 17:28 UTC): its rules, written and hashed before its first run, and the locked script's output. The tasks are reused and the comparison runs come from the earlier session, so it checks the packaging only. Its per-run receipts are not in this package.
- `results/skills-repo-stars.json`: the skills repository's star count as the GitHub API gave it on 18 Dec 2026, the source of the share card's "350k-star repo".
- `MANIFEST.json`: sha256 of every file here.

## Check it

```
python3 analysis/reanalyze.py results/runs.csv
python3 analysis/reanalyze.py results/runs.csv --exclude o4
```

The first command prints the locked result; the second the extra check. Python 3.8 or later, no packages needed.

## Public copies

Most files are byte for byte what ran, and their `original_sha256` in `MANIFEST.json` matches their hash in the lock. Twelve files were published as public copies with some details replaced: the eight `case.json` files, `PREREG-public.md`, `PREREG-waiter-public.md`, `FREEZE-public.txt` and `analyze_repeat-public.py`. Their original hashes are withheld everywhere in this package, and marked as withheld.

Known note error: `tasks/h2/case.json` says in its notes that "d2-d4 and d7 are ordinary hidden decisions". For d7 that is wrong: its test list marks d7 as second-order, and the simulated user reveals it only if asked (`replies.json`, fact 7). No run in any version found d7. The file is left as it ran, because its hash is in the lock.

Not included: the run receipts, the conversations, the starting projects (fetch them from upstream at the commits named), the pinned dependency bundles, and the test harness.

## Licence

The files written for this study are under the Apache License 2.0, like the rest of this repository. The package also holds short excerpts of microblog, click, ufo and express (patch context lines and test names). Those stay under their own licences (MIT, BSD-3-Clause, MIT and MIT): see `THIRD-PARTY-NOTICES.md` and the licence texts in `licenses/`. The skills that were tested are not copied here.
