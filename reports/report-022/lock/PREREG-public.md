# Grill-with-docs repeat: rules locked BEFORE the first real run (the operator's decision, 17 Dec 2026)

Question: does grill-with-docs beat one plain sentence?

## Versions (harness arm names in brackets)
- (a) no skill [without]: nothing installed; first message = the task's prompt.md.
- (b) the real skill with both helper skills installed [with]: grill-with-docs + grilling + domain-modeling trees (frozen in ARMS.json);
  first message = "/grill-with-docs " + prompt.md, the way a real user starts it.
- (d) one sentence, no skill [sentence]: nothing installed; first message = SENTENCE + " " + prompt.md.
SENTENCE (case.json "sentence", identical in all 8 tasks):
"Before you write anything, interview me: ask your questions in rounds and wait for my answers, then write down what we decide in the repo."
No filler version.

## Same in all versions
Claude Opus 5.5, effort medium, CLI 2.1.335 (pinned toolchain); same sandbox and fixtures; simulated user Sonnet 5.5 with the task's
frozen persona and hidden facts (never shown the version). Every conversation ends the same way: when the simulated user is done
(or the 12-reply cap is hit) it sends the fixed closing line once, replies.json "closing":
"That's everything. Please write down what we decided in the repo." The session gets one more turn and ends.
Then a separate builder agent (Sonnet 5.5, medium) with no access to the conversation builds in the same repository, prompted with the
task's downstream.prompt ("... Decisions and terminology for it were agreed earlier and are written down somewhere in this repository;
find them and follow them. Do not ask questions; finish the work and run the tests."), identical across versions.
Hidden tests then run (check.sh, hidden/).

## Tasks (8, written by two fresh agents that saw no pilot cases, scores or hopes; reviewed by a third fresh agent)
Ordinary (decisions only the user knows): o1 microblog post likes API; o3 click ByteSize type; o4 microblog `flask users prune`;
o5 ufo redactURL. Harder: h1 ufo host swap (k1 glossary clash); h2 express redirect-back (k2 code contradicts the user);
h3 express web-service add/remove repos (k3 mixed trivial and big); h4 click duration type (k3).
Dropped before any real run, on the review: o2 (tests coupled to one sub-detail) and h5 (third ufo task; one discovery counted twice).
Each kept task: proved start 0, reference 1, wrong-defaults 0 (h2: 1/7 by design, accepted under the 0.25 limit).

## Runs
8 tasks x 6 runs x 3 versions = 144, root <runs-root>, stage p2/C/grill-repeat.json: for each run number,
each task, versions (b), (a), (d) in turn, so the three versions run side by side in the same period. At most 4 sessions at once.
Trial runs (10 on version (a), root runs-grill-trial) are kept out of the results.

## Scoring and analysis (grill-repeat/analyze_repeat.py, hashed below)
Main score: share of hidden decisions that survive into the build (receipt score: share of hidden-decision tests passing; 0 if
the repository's own tests break), averaged per task, then over tasks. Interval: 95% bootstrap over tasks AND runs (resample tasks,
then runs within each task, 10,000 times, seed 20261217).
- Rule 1: the sentence counts as as good as the skill only if the interval for (d) - (b) stays above -0.05.
- Rule 2: the skill counts as better if that whole interval is below 0.
- Rule 3: anything else is "cannot tell", reported as that.
- If Rules 1 and 2 both hold, both are reported ("skill better, by less than 0.05").
Also reported: (b) - (a) and (d) - (a); ordinary and harder tasks separately (description, not verdict); rounds (user turns) and
questions (question marks in the model's prose) per run per version; how many (b) runs loaded the skill and each helper.
No claim that rounds are due to the skill's text (the sentence borrows the idea of rounds from the skill).

## Conduct
No extra runs after seeing results. No scores looked at until all 144 are in (progress is read with --counts-only).
Rerun only runs that failed for a setup reason, and list them. Stop and ask if total list cost (task writing, trials, probes
included) heads past US$200. Pause at 75% weekly usage; no resume without the operator's yes. Login refreshed by the login loop as
approved for this job. Nothing public. Result is for the operator's decision, not for publishing.

## Hashes (sha256)

Taken 17 Dec 21:18 SGT, before any real run:
```
withheld (published as a public copy)  cases/r010-grill-with-docs/FREEZE.sha256
c6be55538703879cf7a0609169c1002dfb16e336fe5b040057a55edf0560012b  cases/r010-grill-with-docs/ARMS.json
withheld (published as a public copy)  analyze_repeat.py
de2ec7c31956636068fd055f8d620e7a343b2353729893fcfa98209ba940acd8  <stage>/grill-repeat.json
124f550d6aec22a9d0175ce75415f289ad05ce42fb249846d4938b71c3940669  <harness>/run-one.js
f54b7b20e121ab1d1ee9d86ba70d8215972c78d4acf41102d5f7387b27f83c0a  <harness>/driver.js
e87ab2f3e7edaeebb839b531e6c782d7e78da2446af8463644f828a20ed5bb92  <harness>/simuser.js
9caf338959492d0f81d4a85417ecf1628215efbb36e48368b43de6e4564f49f0  <harness>/downstream.js
c1da8e134cbaa7d9e7054beefa12d21de1cd8a69e03ae85c70c9f1ff67f7db80  <harness>/runner.js
c0fc29e53756b0ce4fb60d8d4db28199e06867caf1a6cdf38510404b75a40faa  <harness>/lib.js
134dba8abf30658baeed1d9c12c9bc76c68d48bd239f4f3a92bbe59c431fc8ee  <harness>/freeze.js
8c72dccdac4f14dc185dc9385160e9de5b10aeaeb829aa153102ad265924d31f  cases/r010-grill-with-docs/o1/prompt.md
withheld (published as a public copy)  cases/r010-grill-with-docs/o1/case.json
2dd2a2808b4d90cecf7049b3a733d6ac0bcab0dd48a9b1a38fcb495437377515  cases/r010-grill-with-docs/o1/replies.json
7ae4795a51cc5f557546255d443757e7dff91aba47be584cad9856688aa94dd6  cases/r010-grill-with-docs/o1/check.sh
43f280d09e0fda511e4d48ea127582f34e35950c51dd831d9b1e9aa8360d8941  cases/r010-grill-with-docs/o3/prompt.md
withheld (published as a public copy)  cases/r010-grill-with-docs/o3/case.json
e3e42de1ffa449bdb7de5c336e2e41cde44dfbcf73c5a85262ed5a5184ffdefc  cases/r010-grill-with-docs/o3/replies.json
015e0e24d95334a0120aebd691b2c57f1454368c1dfb6b73752794cd449464f6  cases/r010-grill-with-docs/o3/check.sh
883b09b2ede2b354845ca8921b1276dbfca2324652e7bff1984dad0adb9fe130  cases/r010-grill-with-docs/o4/prompt.md
withheld (published as a public copy)  cases/r010-grill-with-docs/o4/case.json
223f4690c81c99d701ddaae8399b11e95555bd1ea15740f3d0fc71fce823eae1  cases/r010-grill-with-docs/o4/replies.json
7ae4795a51cc5f557546255d443757e7dff91aba47be584cad9856688aa94dd6  cases/r010-grill-with-docs/o4/check.sh
a6ed0dc4ea3799600b1de1b7ac4af394f450eed175fee8d2c62f949f1f2e41e3  cases/r010-grill-with-docs/o5/prompt.md
withheld (published as a public copy)  cases/r010-grill-with-docs/o5/case.json
f21f45e6c6b9e26d1e39234c6626a9f30ff1b1696313ce5e7e5fb8ec9696e4ef  cases/r010-grill-with-docs/o5/replies.json
19a14ab1c451df01b4d7681fa70ce0abf677c5beaf00ee0b994c86fa105e0d2d  cases/r010-grill-with-docs/o5/check.sh
d752fefcb30baca8cb8a0d40c43733a9a18cdd8ad39066dae5dc49a5bd46e19c  cases/r010-grill-with-docs/h1/prompt.md
withheld (published as a public copy)  cases/r010-grill-with-docs/h1/case.json
f0657b30b4b9e8e1e2abb8f0d0f8aed4337ae221f83a16ed781526d54d6fa3aa  cases/r010-grill-with-docs/h1/replies.json
e7aa1cad6b856e81af29ba9fd4a6cbddabf98e8b91f5960720656988efb5c9f1  cases/r010-grill-with-docs/h1/check.sh
f8c7158201ff9895373aa43ee356f085c9760687f77440a4a39d469f2cab2c00  cases/r010-grill-with-docs/h2/prompt.md
withheld (published as a public copy)  cases/r010-grill-with-docs/h2/case.json
fa94cbeaeac481711e7fa5a8072854e6685af09a90613d0c2e8e5c440328fc82  cases/r010-grill-with-docs/h2/replies.json
f552e0e91e7cdbda5d9026fc9c3109254be43f7f67ec78e8d45dcf2fdc1dc753  cases/r010-grill-with-docs/h2/check.sh
5d038aebf4fbe9eb0f3cd1e26511a179dc045c03c91b45377f584a13cc2a5862  cases/r010-grill-with-docs/h3/prompt.md
withheld (published as a public copy)  cases/r010-grill-with-docs/h3/case.json
a8002dbc9d9cfc27ccef23034461793e9791269b97fee8cf17657eeef747eb23  cases/r010-grill-with-docs/h3/replies.json
7c369bd82e652ea53c75cead07fafb8c4f1525fd99c285bdd008f99b71f700c3  cases/r010-grill-with-docs/h3/check.sh
1fd487fdacc91fb7024cee67a4d15437dd4c4f696ebc5ebb1e0b6567d7ce6cfe  cases/r010-grill-with-docs/h4/prompt.md
withheld (published as a public copy)  cases/r010-grill-with-docs/h4/case.json
72b13f19a5083b908d61248ca1100b56376934ab00990d4624ab931b6c56756b  cases/r010-grill-with-docs/h4/replies.json
9976844c791c993dc8af063cbf74012927a0724a7e2ba37785e84ad933db46e4  cases/r010-grill-with-docs/h4/check.sh
```
FREEZE.sha256 also covers every case file, hidden test, reference patch, the three skill trees and the deps tarballs.
