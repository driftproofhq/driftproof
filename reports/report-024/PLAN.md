<!-- SPDX-License-Identifier: Apache-2.0 -->
# Plan addendum: Addy Osmani's three skills, 5.5 against 5.6
Written 22 Dec 2026, before the first run. Method: Report 020 (specs/783-fable-5-2-scope/boundary/outcomes.md), which applies unchanged except as listed. The operator agreed these changes on 22 Dec.

**Question.** With the skill loaded, does each skill's case score differently on Opus 5.6 than on Opus 5.5, and on Sonnet 5.6 than on Sonnet 5.5?

**Unchanged.** Report 011's SKILL.md bytes and its one case per skill, hashes checked before every run; runner Driftproof 0.28.0; judge claude-haiku-5-5 at 5 samples; 3 to 10 draws per arm by the runner's own rule; two arms, with the skill and without;
text capture, isolated eval account, subscription CLI; no effort setting; verdicts from the runner's own comparison of the two with-skill arms, in the same four labels. Baselines are context and get no verdict. A verified run is never repeated; a failed one may be, at most three starts, all kept.

**Changed.**
1. Two model pairs, twelve runs, all fresh, one at a time, the newer model of each pair first: Opus 5.6, Opus 5.5, Sonnet 5.6, Sonnet 5.5.
2. Claude Code 2.1.354 for every call, both sides of each pair and the judge; Report 020 used 2.1.311. Both sides share it, so the CLI does not differ inside a pair. Figures are not set beside Report 020's or any earlier report's as if comparable.
3. The run's own registry copy adds the two 5.6 models at Anthropic's published prices. Cost is counted as in Report 020, twice all input at the list rate plus output, an upper bound.
4. A new driver, campaign.cjs, which imports Report 020's input pins, receipt checks and verdict reader unchanged. Report 020's files are not edited.

**Effort.** None is passed. evidence/model-catalog.json records what the CLI's catalog says of each model's default.

**Limits.** One case per skill, few draws. A verdict speaks for that case only, not for the skill in general or for which model is better. Six comparisons, no correction for reading several. No separation does not mean the models score alike.

**Money.** Expected about US$4 at list price; the driver refuses to start a run that could pass US$45; stop and ask if it heads past US$150. Nothing is posted or published without the operator's yes.
