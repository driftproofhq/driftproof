# Waiter packaging check: rules locked BEFORE the first run (approved 18 Dec 2026)

Question: does the one sentence, packaged as an installed skill named waiter, do the same job as the typed sentence did in Report 022?

## The skill (private, not published)
<skill-source>/SKILL.md (the source; the only file in the skill folder), installed at <skills>/r900-waiter/project/.claude/skills/waiter/SKILL.md:
```
---
name: waiter
description: Takes your order before it cooks. Claude asks its questions first, waits for your answers, then writes down what you decided.
disable-model-invocation: true
---

Before you write anything, interview me: ask your questions in rounds and wait for my answers, then write down what we decide in the repo.
```

## One new version only
(w): waiter installed in the project, first message "/waiter " + the task's prompt.md (harness arm "with", case skill r900-waiter, no called skills).
Same 8 tasks as Report 022 (o1 o3 o4 o5 h1 h2 h3 h4), 6 runs each, 48 runs. Everything else identical to that study: Claude Opus 5.5 at
medium effort, Claude Code 2.1.335 (same binary, sha256 bddfd854...), simulated user Sonnet 5.5 with the same personas, hidden facts and
closing line, the same builder and builder prompt, the same hidden tests. Task files are byte-identical copies; case.json differs only in
"skill" and "called". Order: for each run number, o1 h1 o3 h2 o4 h3 o5 h4; at most 4 sessions at once. No other versions are run.

## Comparison and rule (fixed now)
Compared with the Report 022 runs of (a) no skill and (d) the typed sentence, which came from an earlier session (17 Dec 2026). The tasks
are reused, so this checks the packaging only, not the method.
Main score: share of hidden decisions in the build, mean of 6 runs per task, then mean over tasks. Interval: 95%, two-stage bootstrap
(tasks, then runs within task), 10,000 resamples, seed 20261217 (analyze_waiter.py, hashed below).
RULE: the packaged skill counts as doing the same job as the typed sentence if its mean score is 0.88 or higher AND the 95% interval for
(w) - (a) is wholly above zero. Otherwise: "packaged version not confirmed".
The rule is reported on all 8 tasks and on the 7 tasks without o4, both fixed now; neither is chosen after seeing scores. If they
disagree, both are reported as they are.
Also reported, as description: (w) - (d) with its interval; how many of the 48 runs loaded waiter; questions and rounds per run; list cost.

## Conduct
No scores looked at until all 48 are in (progress via --counts-only). Rerun only setup failures, and list them. No extra runs after
seeing scores. Stop and ask if list cost heads past US$45 (expected about US$30). At most 4 sessions. Pause at 75% weekly usage; no
resume without the operator's yes. Nothing public: no repo, push, post or message.

## Hashes (sha256), taken before the first run
```
39372a31f82034cf12a0fd2e2caed039b9d1dbee36225146c153ad71d8661038  <skill-source>/SKILL.md
39372a31f82034cf12a0fd2e2caed039b9d1dbee36225146c153ad71d8661038  <skills>/r900-waiter/project/.claude/skills/waiter/SKILL.md
1345c74ee71bd6699e49fcd6aae0c5f87122f22ac4aa19df2279d5423c65088c  cases/r900-waiter/FREEZE.sha256
7d574e3d880799e29f0aae98d15bd9d38cd3ee94a2579fcf82b6a637fed38739  cases/r900-waiter/ARMS.json
5a177c6b01fb834dc9aad09911f88a7e9da01a3b28b0cec222b1b6c17ed3cbf3  analyze_waiter.py
f9f5835c8e04d75d98708c4adb76eaad34dfa37563f746268aa8b8c84e61cb0f  <stage>/waiter-check.json
124f550d6aec22a9d0175ce75415f289ad05ce42fb249846d4938b71c3940669  <harness>/run-one.js
f54b7b20e121ab1d1ee9d86ba70d8215972c78d4acf41102d5f7387b27f83c0a  <harness>/driver.js
e87ab2f3e7edaeebb839b531e6c782d7e78da2446af8463644f828a20ed5bb92  <harness>/simuser.js
9caf338959492d0f81d4a85417ecf1628215efbb36e48368b43de6e4564f49f0  <harness>/downstream.js
c1da8e134cbaa7d9e7054beefa12d21de1cd8a69e03ae85c70c9f1ff67f7db80  <harness>/runner.js
c0fc29e53756b0ce4fb60d8d4db28199e06867caf1a6cdf38510404b75a40faa  <harness>/lib.js
134dba8abf30658baeed1d9c12c9bc76c68d48bd239f4f3a92bbe59c431fc8ee  <harness>/freeze.js
```
Harness files are unchanged from the Report 022 lock: run-one, driver, simuser, downstream, runner, lib and freeze hashes match it.
