# Three of Addy Osmani's skills on Claude Opus 5.6 and Sonnet 5.6: with the skill, no clear change from 5.5

Canonical: <https://driftproofhq.com/reports/024/>

## What did Report 024 find?

- **What we tested.** Three of Addy Osmani's skills with the skill loaded, on Claude Opus 5.6 beside Opus 5.5 and on Claude Sonnet 5.6 beside Sonnet 5.5, all in the same Claude Code.
- **What we found.** With the skill loaded, none of three skills from addyosmani/agent-skills scored clearly higher or lower on Claude Opus 5.6 or Claude Sonnet 5.6 than on the 5.5 model before it. In 4 of the 6 comparisons the scores varied too much between draws to conclude either way.
- **What it doesn't show.** It is one case per skill and 3 to 7 draws per version. It does not show that the models score the same, or which model is better.

Report 024: Release drift, claude-opus-5-5, claude-opus-5-6, claude-sonnet-5-5, claude-sonnet-5-6

Type Release drift report

What moved The new Opus and Sonnet models, three skills

Models `claude-opus-5-5` `claude-opus-5-6` `claude-sonnet-5-5` `claude-sonnet-5-6`

Headline With the skill loaded, none of three skills from addyosmani/agent-skills scored clearly higher or lower on Claude Opus 5.6 or Claude Sonnet 5.6 than on the 5.5 model before it.

Receipts [12 receipts on GitHub](https://github.com/driftproofhq/driftproof/tree/main/reports/report-024/runs)

**Cite this**

```
@techreport{driftproof-024,
  title  = {Three of Addy Osmani's skills on Claude Opus 5.6 and Sonnet 5.6: with the skill, no clear change from 5.5},
  author = {Driftproof},
  year   = {2026},
  type   = {Release drift report},
  note   = {claude-opus-5-5, claude-opus-5-6, claude-sonnet-5-5, claude-sonnet-5-6},
  url    = {https://driftproofhq.com/reports/024/}
}
```

Release drift report

With the skill loaded, none of three skills from addyosmani/agent-skills scored clearly higher or lower on Claude Opus 5.6 or Claude Sonnet 5.6 than on the 5.5 model before it.

We ran the three skills from [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) on Claude Opus 5.6 and Claude Sonnet 5.6, next to Opus 5.5 and Sonnet 5.5.

**Read it as a first look.** It is one case per skill and 3 to 7 draws per version. In 4 of the 6 comparisons the scores varied too much between draws to conclude either way (the tables say "too much variation to tell"). "No separation detected" does not mean the two models score the same.

**What "clearly" means.** The two ranges, each a mean plus or minus its spread, do not overlap, and the means differ by at least 0.05. On `git-workflow-and-versioning`, Opus 5.6 scored higher than Opus 5.5 in every draw, but by 0.04, which is under that line.

In the tables, each figure is the mean score from 0 to 1, plus or minus the spread (standard deviation) across draws, with the number of draws in brackets. The figures in the first and third tables link to their receipts.

## Opus 5.5 and Opus 5.6

| With the skill | Opus 5.5 | Opus 5.6 | Verdict |
| --- | --- | --- | --- |
| `code-review-and-quality` | [0.76 ± 0.07 (4)](https://github.com/driftproofhq/driftproof/blob/main/reports/report-024/runs/code-review-and-quality-claude-opus-5-5-2026-12-22-b8e2858899cc.json) | [0.77 ± 0.05 (4)](https://github.com/driftproofhq/driftproof/blob/main/reports/report-024/runs/code-review-and-quality-claude-opus-5-6-2026-12-22-6b5148582842.json) | too much variation to tell |
| `git-workflow-and-versioning` | [0.80 ± 0.01 (3)](https://github.com/driftproofhq/driftproof/blob/main/reports/report-024/runs/git-workflow-and-versioning-claude-opus-5-5-2026-12-22-cfdd230fa62f.json) | [0.84 ± 0.01 (3)](https://github.com/driftproofhq/driftproof/blob/main/reports/report-024/runs/git-workflow-and-versioning-claude-opus-5-6-2026-12-22-c876bf16e454.json) | no separation detected |
| `documentation-and-adrs` | [0.48 ± 0.08 (6)](https://github.com/driftproofhq/driftproof/blob/main/reports/report-024/runs/documentation-and-adrs-claude-opus-5-5-2026-12-22-e09dbc4c481f.json) | [0.59 ± 0.04 (5)](https://github.com/driftproofhq/driftproof/blob/main/reports/report-024/runs/documentation-and-adrs-claude-opus-5-6-2026-12-22-c618d627529a.json) | too much variation to tell |

| Without the skill | Opus 5.5 | Opus 5.6 |
| --- | --- | --- |
| `code-review-and-quality` | 0.52 ± 0.02 (3) | 0.68 ± 0.01 (3) |
| `git-workflow-and-versioning` | 0.28 ± 0.01 (3) | 0.29 ± 0.01 (3) |
| `documentation-and-adrs` | 0.50 ± 0.08 (4) | 0.47 ± 0.04 (3) |

## Sonnet 5.5 and Sonnet 5.6

| With the skill | Sonnet 5.5 | Sonnet 5.6 | Verdict |
| --- | --- | --- | --- |
| `code-review-and-quality` | [0.78 ± 0.05 (3)](https://github.com/driftproofhq/driftproof/blob/main/reports/report-024/runs/code-review-and-quality-claude-sonnet-5-5-2026-12-22-fd7ced00fe66.json) | [0.81 ± 0.02 (3)](https://github.com/driftproofhq/driftproof/blob/main/reports/report-024/runs/code-review-and-quality-claude-sonnet-5-6-2026-12-22-4a8e7f66bcfa.json) | too much variation to tell |
| `git-workflow-and-versioning` | [0.81 ± 0.01 (3)](https://github.com/driftproofhq/driftproof/blob/main/reports/report-024/runs/git-workflow-and-versioning-claude-sonnet-5-5-2026-12-22-92737a1a6270.json) | [0.81 ± 0.01 (3)](https://github.com/driftproofhq/driftproof/blob/main/reports/report-024/runs/git-workflow-and-versioning-claude-sonnet-5-6-2026-12-22-cfcc3a5c0966.json) | no separation detected |
| `documentation-and-adrs` | [0.51 ± 0.15 (7)](https://github.com/driftproofhq/driftproof/blob/main/reports/report-024/runs/documentation-and-adrs-claude-sonnet-5-5-2026-12-22-59b5a05109b2.json) | [0.54 ± 0.02 (3)](https://github.com/driftproofhq/driftproof/blob/main/reports/report-024/runs/documentation-and-adrs-claude-sonnet-5-6-2026-12-22-b3e8de08f87a.json) | too much variation to tell |

| Without the skill | Sonnet 5.5 | Sonnet 5.6 |
| --- | --- | --- |
| `code-review-and-quality` | 0.56 ± 0.03 (3) | 0.59 ± 0.02 (3) |
| `git-workflow-and-versioning` | 0.28 ± 0.01 (3) | 0.30 ± 0.01 (3) |
| `documentation-and-adrs` | 0.17 ± 0.03 (3) | 0.38 ± 0.07 (6) |

The verdict compares the scores with the skill loaded. The scores without it are context and get no verdict. Two of them rose by more than 0.05 with ranges that do not overlap: `code-review-and-quality` on Opus (0.52 to 0.68) and `documentation-and-adrs` on Sonnet (0.17 to 0.38). So this page does not say how much each skill still adds.

## How it was run

- **Skills and cases.** The same skill files and the same one case per skill as [Report 011](https://driftproofhq.com/reports/011/), checked by hash before the first run and again in every receipt.
- **Models.** `claude-opus-5-5`, `claude-opus-5-6`, `claude-sonnet-5-5` and `claude-sonnet-5-6` ran fresh on 22 Dec 2026 in the same Claude Code, 2.1.354, with no effort set; Claude Code's default for all four is medium. Every receipt records that the named model answered.
- **Judge.** `claude-haiku-5-5`, five samples per draw.
- **Verdicts.** From Driftproof 0.28.0's own comparison, with the rules written down before the first run.
- **Earlier reports.** [Report 020](https://driftproofhq.com/reports/019/#report-020) used an older Claude Code, so its figures should not be set beside these.
- **Cost.** US$6.36 at list price, counted as an upper bound. 12 runs, none repeated. They ran on a subscription, so nothing was billed per run.

## Limits

Each result speaks for one case, not for the skill in general or for which model is better. We made six comparisons and did not correct for that. The judge is a model too.

## Check it yourself

The [12 receipts](https://github.com/driftproofhq/driftproof/tree/main/reports/report-024/runs) are public, and so are [the verdicts and the plan](https://github.com/driftproofhq/driftproof/tree/main/reports/report-024).

## Amendments

**v1.1 · 22 Dec 2026.** Four table rows, and the sentence that explains them, now say "too much variation to tell". They first said "not enough draws", which suggested that more draws would settle them; they might not. No score or verdict changed.

Report #024. Driftproof measures whether a skill changes what a model does.
