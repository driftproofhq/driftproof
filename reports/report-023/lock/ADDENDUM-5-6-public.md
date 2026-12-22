<!-- Public copy of ADDENDUM-56.md: local paths and private details replaced or removed (including a line on when to pause the runs); hashes of files that are not in this package, or are published as public copies, are withheld, as is the original's sha256. -->
# Plan addendum: the same experiment on Claude Opus 5.6 and Claude Sonnet 5.6
Written 22 Dec 2026 10:37 SGT, before the first measured 5.6 run. The spend and the CLI below were approved on 22 Dec.

**Question.** Do the Report 023 verdicts (5.5 models) hold on the 5.6 models released 21 Dec 2026? PREREG.md with Amendments 1 and 2, STAGE1B.md, STAGE2.md and SOURCES.md apply unchanged except as listed here.

**Changed on purpose.** Measured model: claude-opus-5-6, then claude-sonnet-5-6. Effort medium, checked on every measured call.

**Changed as a consequence (confound).** Claude Code for the measured sessions is 2.1.354; the 5.5 runs used 2.1.335.
2.1.335 can call the 5.6 models (probed) but does not know them: request bodies captured with a local stub (cli-requests/) show Opus 5.6 getting 19 tools instead of 12
and other Bash guidance, and both models an output cap of 32,000 instead of 128,000. On 2.1.354 both get the 12 tools and 128,000 cap the 5.5 models had on 2.1.335,
with some different system-prompt, tool-description and skill-list wording. So a 5.5 to 5.6 difference is model plus CLI version, never the model alone. Line against no rule within a 5.6 model is unaffected: every arm has the same CLI.

**Kept fixed.** Task files, fixtures, line files, arms, placebo and contrast arms (FREEZE and ARMS hashes re-verified 22 Dec, all matching the last recorded values); run counts, draws and queue order (stage files are the 5.5 files with only model, name and output folder replaced);
hidden tests and scoring; analyze_lines.py and analyze_s2.py byte-identical; verdict rule, bootstrap, seed 20261220. Simulated user claude-sonnet-5-5 (effort at the CLI default, as before) and builder claude-sonnet-5-5 medium, both still on Claude Code 2.1.335. No model grader in any stage.
Rest of the toolchain (node, python, seeds): a copy of the same toolchain with only the claude program replaced.

**Harness changes (3 lines).** ledger.js: list prices for the two models. lib.js and driver.js: helper sessions can use their own toolchain folder, so that they stay on 2.1.335. run-one.js, runner2.js, simuser.js, downstream.js unchanged.

**Order.** Opus 5.6: stage 1(a), 2, 1(b). Then Sonnet 5.6: the same. 880 runs per model, 1,760 in all. Each stage analysed once complete; models never pooled. Progress is read by counts only until a stage is complete.

**Comparing with 5.5.** Description only: the two verdicts and intervals side by side. A verdict that changes label is not by itself evidence that the models differ. No new test is added to the verdict rule.
If a difference of differences is shown, it is computed from the same bootstrap, independently per model, and labelled as added in this addendum.

**Reruns.** The runner's one automatic rerun for timeout or transport, and reruns after auth or usage-limit stops, as in the 5.5 job. Beyond that only runs that failed for a setup reason or were killed for memory, each listed.

**Limits.** At most 4 measured sessions at once. Stop and ask if list cost heads past US$500 (ctl/guard.js, priced as in the 5.5 job: cache writes 2x input, cache reads 0.1x). Published cache-read price is 0.05x for these models, so both totals are reported.
Nothing public.

## Hashes (sha256)
```
withheld  stages/s1a-opus56.json
withheld  stages/s1a-sonnet56.json
withheld  stages/s1b-opus56.json
withheld  stages/s1b-sonnet56.json
withheld  stages/s2-opus56.json
withheld  stages/s2-sonnet56.json
withheld  harness/analyze.js
withheld  harness/downstream.js
withheld  harness/driver.js
withheld  harness/freeze.js
withheld  harness/judge.js
withheld  harness/ledger.js
withheld  harness/lib.js
withheld  harness/placebo.js
withheld  harness/proxy-usage.js
withheld  harness/run-one.js
withheld  harness/runner.js
withheld  harness/runner2.js
withheld  harness/sbx.js
withheld  harness/simuser.js
withheld  harness/extras.json
withheld  env.sh
withheld  cli-choice
withheld  ctl/chain.sh
withheld  ctl/guard.js
withheld  PREREG.md
withheld  STAGE1B.md
withheld  STAGE2.md
withheld  SOURCES.md
withheld  analyze_lines.py
withheld  analyze_s2.py
ea657aec06788deac8b2975f36f390d744734fded17cc39f33e0f151a250424d  cases/b00-none/FREEZE.sha256
be67b8885997ac5d7f45d2d8199a60a5368c458df307ffcc049faf7e5681ff12  cases/b01-nomistakes/FREEZE.sha256
1cf57dd4976c5c5cd79f6a496c6f393707cf212c1afe02e924c3d17d7d9b4d3f  cases/b02-simple/FREEZE.sha256
ce30aed29d9e7b12d06cdb713c37a7176f133f6d6c08b4becb4411402f7d6d7f  cases/b03-verify/FREEZE.sha256
d0ed3f058f07ba3c572baaaf99b9658560b587be83d4b6ca3f0020862154cf3d  cases/b04-placebo/FREEZE.sha256
3174ac67da1fec22a5f30f77387c2019a1b246842688cbd0aba8e9e8cf7f1425  cases/l00-none/FREEZE.sha256
73e54269bca785c7215b5d74eb91bf4782e77c4e970f642602bb736d9965eda0  cases/l01-clarify/FREEZE.sha256
5c82ef2c85933ccec7e12c9d95db9e6438a52a2dc18b8207abead1b7a1689a26  cases/l02-waiter/FREEZE.sha256
a1bb21a777547ee11fd7efd64b37e246e7abcbf2fe574b89c0f6e4ed718b4b1b  cases/t00-none/FREEZE.sha256
75af67718c520c2c447f891b2f4bef2d37371ecde53c53368376d4f6e077d32f  cases/t01-tests/FREEZE.sha256
9d5a719d0d3ba3f2d82f81c6e347b7bdc0ed5da81d89bc83dd2c0762befcd44d  cases/t02-nomistakes/FREEZE.sha256
90b73d706e45000bf0ecb9a2cb692e534aa413c5043f817940494ab43b9c1470  cases/t03-testslong/FREEZE.sha256
withheld  cases/b00-none/ARMS.json
withheld  cases/b01-nomistakes/ARMS.json
withheld  cases/b02-simple/ARMS.json
withheld  cases/b03-verify/ARMS.json
withheld  cases/b04-placebo/ARMS.json
withheld  cases/l00-none/ARMS.json
withheld  cases/l01-clarify/ARMS.json
withheld  cases/l02-waiter/ARMS.json
withheld  cases/t00-none/ARMS.json
withheld  cases/t01-tests/ARMS.json
withheld  cases/t02-nomistakes/ARMS.json
withheld  cases/t03-testslong/ARMS.json
d18bfb91a4e8f93eeb5ff0f16df3a9f60e26d4383a317a21b66ce7d98f9f7266  lines/b01-nomistakes/project/CLAUDE.md
fa0bb702005c864a91450cd6e28cc66eaeaa3d8930b2e57c517166a9a53cfdf2  lines/b02-simple/project/CLAUDE.md
7157d02c220afe57fb7054a6a6b7b9a8bfc5994102484bdd25c646597bd1bab9  lines/b03-verify/project/CLAUDE.md
9d0c674f1ab7c1a57e5f98a84cf0fb507cb50b7d266f4d91e66d4980c6e1de0c  lines/b04-placebo/project/CLAUDE.md
1976dd3ba72bc403edddcfdfa8ef5cb3c0aa01f526f6a335704e4faffdd28da8  lines/l01-clarify/project/CLAUDE.md
472d875a9e9590178cebca34c903f974e3edac4c41e8fb3bff6e801c791816d0  lines/l02-waiter/project/CLAUDE.md
5530c4b17eda700e8b29b5e8068f55eb8f20582abfeebcaddb59a7957cba26d3  lines/t01-tests/project/CLAUDE.md
d18bfb91a4e8f93eeb5ff0f16df3a9f60e26d4383a317a21b66ce7d98f9f7266  lines/t02-nomistakes/project/CLAUDE.md
41929310498f5e37ce3549b43fd753b819e4090c926feda4a744d4f4f79e74a9  lines/t03-testslong/project/CLAUDE.md
90de4f327e39b750d9592f5c5254b398f43b5dbc6faa91dc688b7006966ed7e5  <toolchain-56>/bin/claude
bddfd8542422b9ffa26d9d21e5cad439fa825a211ec471cbe36b79ba51fbd848  <toolchain>/bin/claude
```
