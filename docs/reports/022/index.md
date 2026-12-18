# Grill-with-docs works. On our tasks, one sentence got about as many of the user's decisions into the build

Canonical: <https://driftproofhq.com/reports/022/>

## What did Report 022 find?

- **What we tested.** Grill-with-docs is a skill that makes the AI interview you about a plan before it writes any code. We gave it 8 small coding tasks where the user knows details the AI can only learn by asking, and compared it with no skill and with one plain sentence.
- **What we found.** The skill worked: more of the user's decisions made it into the finished code than with no skill. The plain sentence did about as well as the skill. Its score was a little higher, but that gap is within chance and comes mostly from one flawed task, so the study does not show it did better.
- **The sentence to copy.** "Before you write anything, interview me: ask your questions in rounds and wait for my answers, then write down what we decide in the repo." The idea of asking in rounds comes from the skill's author.
- **The main caution.** With all 8 tasks, a stricter statistical check cannot confirm that the sentence is no worse than the skill; it can once one flawed task is left out, which we decided only after seeing the results. It is also one AI model, a simulated user and 8 small tasks, and we did not score the glossary and decision notes the skill also writes.

Report 022: Plain-sentence comparison, claude-opus-5-5

Type Plain-sentence comparison report

What moved How the interview is started: the skill, one plain sentence, or nothing

Models `claude-opus-5-5`

Headline Share of the user's hidden decisions in the build: 60.4% with no skill, 84.2% with grill-with-docs, 93.8% with one plain sentence.

Verdict By the rule fixed before the run, the sentence is no worse than the skill, within 5 points; a stricter check agrees only without one flawed task

Receipts no receipts linked

**Cite this**

```
@techreport{driftproof-022,
  title  = {Grill-with-docs works. On our tasks, one sentence got about as many of the user's decisions into the build},
  author = {Driftproof},
  year   = {2026},
  type   = {Plain-sentence comparison report},
  note   = {claude-opus-5-5},
  url    = {https://driftproofhq.com/reports/022/}
}
```

Plain-sentence comparison report

Share of the user's hidden decisions in the build: 60.4% with no skill, 84.2% with grill-with-docs, 93.8% with one plain sentence.

**By the rule fixed before the run, the sentence is no worse than the skill, within 5 points; a stricter check agrees only without one flawed task.**

Copy the sentence as it is and put it in front of your request:

```
Before you write anything, interview me: ask your questions in rounds and wait for my answers, then write down what we decide in the repo.
```

Want it as a skill? It is packaged as waiter: [github.com/driftproofhq/waiter](https://github.com/driftproofhq/waiter)

The sentence borrows the idea of asking questions in rounds from the helper skill grilling, in [the same author's skills repository](https://github.com/mattpocock/skills/tree/9169c92c5e536f285f006f878095963b4afc675e) as grill-with-docs. It does not copy the skill's other parts: questions worded so that "yes" accepts a recommended answer, the tracking of what is still undecided, and the glossary and decision records the skill writes (it wrote both in all 48 of its runs, 6 per task; the other versions wrote their notes in other forms and no formal decision records).

## The locked result

These are the numbers the plan fixed before the first run: all 8 tasks, 6 runs per task and version, 144 runs, all complete. The score is the share of the user's hidden decisions that the hidden tests found in the finished build.

All 8 tasks, 48 runs per version. Each task's score is the mean of its 6 runs; the version's score is the mean over tasks. Ranges are 95%, from 10,000 resamples of tasks and of runs within each task. Differences are in percentage points. The letters match the results files; (c), the filler-text version from the pilot, was never part of this study.

| Version, all 8 tasks | Hidden decisions in the build | 95% range |
| --- | --- | --- |
| (a) No skill | 60.4% | 50.0% to 70.4% |
| (b) Grill-with-docs, with its two helper skills | 84.2% | 66.1% to 97.0% |
| (d) One plain sentence, no skill | 93.8% | 88.1% to 98.5% |
| Grill-with-docs minus no skill | +23.9 points | +5.8 to +37.8 |
| Sentence minus no skill | +33.4 points | +23.5 to +43.2 |
| Sentence minus grill-with-docs | +9.5 points | −1.5 to +28.9 |

**The rules, fixed before the run.** The sentence counts as no worse than the skill if the lower end of the range for sentence minus skill is above −5 points. The skill counts as better if that whole range is below zero. Otherwise we cannot tell. The lower end is −1.5 points, so the first rule holds, and the second does not.

**How firm that is.** With only 8 tasks and one task far from the rest, the locked range may be too narrow. A plain t-interval on the 8 task gaps runs from −10.8 to +29.8 points, which would not clear the 5-point margin. Without o4 the t-interval is −2.3 to +4.3 points, which would.

**What the gap does not mean.** The sentence scored 9.5 points above the skill, but the range for that gap runs from −1.5 to +28.9 and includes zero, so the study does not show the sentence did better. Most of the gap comes from one task, o4, where our own test design counted a sensible suggestion from the skill as wrong.

**Without the flawed task.** In a check we added after seeing the results, leaving out o4, the skill scored 91.8% and the sentence 92.9% (details below).

**Grill-with-docs against no skill.** The skill raised the share of decisions that reached the build by 23.9 points, and the whole range (+5.8 to +37.8) is above zero.

By task group, as a description and not a verdict: on the 4 ordinary tasks, no skill scored 59.4%, the skill 76.8% and the sentence 94.6%. On the 4 harder tasks, 61.3%, 91.7% and 92.9%. The skill's ordinary figure includes o4.

## The flawed task: o4

Task o4 asks for a nightly command that deletes dead accounts on a small community site. All 6 runs with grill-with-docs asked whether users should be warned first. In 4 of them the plan ended up with a warning email and deletion only if the owner had not come back 30 days later. That is a sensible safeguard for a command that deletes people's accounts.

Our simulated user had no instruction about warnings. It left the choice to the model ("your call"), or said yes to a summary that included it, because every simulated user was told to say yes when asked whether a summary is right or whether to go ahead. In one of those runs it had said earlier that a plain run deletes without asking for confirmation. The builder followed the plan, so the first nightly run only sent warnings. Our hidden tests expect accounts to be deleted on the run itself, so all 7 tests failed and those 4 runs scored zero. The other 2 skill runs did not adopt a warning and scored 85.7% and 100%.

The same flaw also hit no skill, twice. In one run the model added a lock that needs a Redis server, which the test sandbox does not have. In another it added a safety stop that deletes nothing if more than 20% of accounts qualify, which the simulated user left to the model and which trips on the small test database. Both runs scored zero. Every sentence run on o4 deleted on the first run and passed all 7 tests. In short, our tests count any safeguard that stops the first plain run from deleting as a total failure.

**We judge this to be our task's fault, not the skill's.** We did not give the simulated user an answer to a question a careful interviewer would ask, and our tests treated reasonable answers as wrong. Another reading is possible: the plan went against what the user had said about plain runs. Neither the checks before the run nor the review of the tasks caught the flaw. We did not change the task or rerun anything after seeing it: the locked result above includes o4 as it ran.

## Extra check without o4 (done after seeing the results)

We decided to leave out o4 only after seeing the results, so this check is not part of the locked plan. It uses the same method as the locked script, on the other 7 tasks.

Left: the locked result, all 8 tasks. Right: the extra check, 7 tasks without o4, done after seeing the results. Same score, same 95% ranges (10,000 resamples, same seed). Differences are in percentage points.

| Version | All 8 tasks (locked) | Without o4 (extra check) |
| --- | --- | --- |
| (a) No skill | 60.4% (50.0 to 70.4) | 61.5% (50.9 to 71.8) |
| (b) Grill-with-docs | 84.2% (66.1 to 97.0) | 91.8% (84.0 to 98.0) |
| (d) One plain sentence | 93.8% (88.1 to 98.5) | 92.9% (86.7 to 98.0) |
| Grill-with-docs minus no skill | +23.9 (+5.8 to +37.8) | +30.3 (+19.7 to +39.9) |
| Sentence minus no skill | +33.4 (+23.5 to +43.2) | +31.3 (+21.8 to +40.5) |
| Sentence minus grill-with-docs | +9.5 (−1.5 to +28.9) | +1.0 (−2.0 to +5.4) |

Without o4, the skill and the sentence are about 1 point apart, with a range from −2.0 to +5.4 points. Both are about 30 points above no skill. No skill also rises a little, because o4 cost it two zero runs as well.

## Task by task

Share of hidden decisions in the build, mean of 6 runs. Each task has 7 hidden decisions, except o3 with 6. Ordinary tasks hold decisions only the user knows. Harder tasks add a word that means something else in the project's glossary (h1), project code that contradicts what the user says (h2), or trivial and big decisions mixed together (h3, h4).

| Task | Starting project | What the user wants | No skill | Grill-with-docs | Sentence |
| --- | --- | --- | --- | --- | --- |
| o1, ordinary | microblog | Likes on posts, through the API | 38.1% | 76.2% | 81.0% |
| o3, ordinary | click | A parameter type for sizes such as 10MB | 63.9% | 100% | 100% |
| o4, ordinary | microblog | A nightly command that deletes dead accounts | 52.4% | 31.0% | 100% |
| o5, ordinary | ufo | A helper that hides secrets in URLs before logging | 83.3% | 100% | 97.6% |
| h1, harder | ufo | A helper that swaps the host of a URL; "host" means something else in the project's glossary | 54.8% | 100% | 97.6% |
| h2, harder | express | A "send the user back" redirect; the user's belief about the existing code is wrong. No run in any version found the seventh decision, so 85.7% was the most any run reached | 57.1% | 85.7% | 85.7% |
| h3, harder | express | Adding and removing repos in an example web service | 73.8% | 81.0% | 88.1% |
| h4, harder | click | A parameter type for durations such as 90s | 59.5% | 100% | 100% |

## Rounds and questions

Per run, 48 runs per version. User messages count the first message, each reply and the closing line. Questions count question marks in the model's messages, leaving out code and links.

| Version | User messages per run (fewest to most) | Questions per run |
| --- | --- | --- |
| (a) No skill | 4.0 (3 to 7) | 4.8 |
| (b) Grill-with-docs | 6.2 (5 to 9) | 25.1 |
| (d) One plain sentence | 4.6 (3 to 7) | 21.4 |

We make no claim about why these numbers differ between versions. In all 48 skill runs, the model loaded grill-with-docs and called both helper skills, grilling and domain-modeling. In the 96 runs of the other two versions, none of the three skills was installed.

## Packaged as a skill

**A separate follow-up run.** After this study, we packaged the sentence as a skill named waiter: one file whose instructions are the sentence, set so the model does not start it on its own. It was installed in the project and started the way a user starts it, by typing `/waiter` followed by the request, on the same 8 tasks with 6 runs each, 48 runs. Everything else was as in this study. Its rule was locked before its first run: the packaged skill counts as doing the same job as the typed sentence if it scores 88% or more and the range for waiter minus no skill is wholly above zero.

The follow-up run, 48 runs. Same score and same 95% ranges (10,000 resamples, same seed) as the main study. The no-skill and sentence runs it is compared with are this study's. Differences are in percentage points.

| Waiter, the sentence packaged as a skill | All 8 tasks | Without o4 |
| --- | --- | --- |
| Score | 91.4% (84.5 to 97.3) | 90.5% (82.7 to 96.9) |
| Waiter minus no skill | +31.0 (+20.7 to +40.9) | +29.0 (+18.7 to +38.2) |
| Waiter minus typed sentence | −2.4 (−6.0 to +0.6) | −2.4 (−6.5 to +0.7) |

**The rule held**, on all 8 tasks and without o4. The packaged skill scored 2.4 points below the typed sentence, and that range includes zero. The model loaded waiter in 48 of 48 runs. Per run it asked 20.9 questions over 4.4 user messages (4 to 7), close to the typed sentence's 21.4 and 4.6.

**What it checks.** The tasks are reused, and the no-skill and sentence runs it is compared with come from the earlier session, so this checks the packaging only. Its lock file and result are in the results package. The 48 runs cost USD 26.17 at list prices.

## Limits

- **8 small tasks, some sharing a starting project.** Two tasks each start from microblog (o1, o4), click (o3, h4), ufo (o5, h1) and express (h2, h3). The ranges allow for differences between tasks, but 8 tasks is few, and one flawed task moved the gap between the skill and the sentence by 8.5 points.
- **One model setting.** Claude Opus 5.5 at medium effort, in Claude Code 2.1.335. Other models or effort levels may behave differently.
- **A simulated user.** Claude Sonnet 5.5 played the user from a fixed list of hidden decisions and said "your call" to anything else. Real users answer differently, and o4 shows how a gap in that list can count a good question against the skill.
- **A user that says yes.** Every simulated user was told to say yes when asked whether to go ahead, whether a summary is right, or whether to write things down; the ordinary tasks also told it to accept the ordinary choice for details its list did not cover. Grilling words each question so that "yes" accepts its recommended answer. So the skill's recommendations were accepted more easily than a real user might accept them. The simulated user was never told which version was running, but the skill's numbered rounds with recommended answers are easy to recognise.
- **Scores near the top.** The skill scored 100% on 4 tasks and the sentence on 3; the sentence also scored 97.6% on 2 more. On those tasks neither could show it does better than the other.
- **Every version was asked to write decisions down.** When the simulated user had no more to say, every version, no skill included, received the same closing message: "That's everything. Please write down what we decided in the repo." So this compares the interview, not the note-taking. It also makes the last part of the sentence repeat what the closing message asks.
- **Every request already asked for care.** In all three versions, each task's first message said the user wanted the behaviour settled before anyone builds it, and asked for no code in the conversation.
- **Only the build was scored.** Grill-with-docs also writes a glossary and records of hard-to-reverse decisions: it wrote a glossary and at least one decision record in all 48 of its runs. No run of the other versions wrote a decision record, and their only glossaries were the one the h1 project already had. We did not score the quality of any of these, only whether the user's decisions reached the code.
- **Not the handoff the skill is built for.** We measured whether a separate builder, reading only the repository, applied the decisions. The skill's helper domain-modeling keeps implementation details out of its glossary and offers decision records sparingly, so it does not set out to write a build specification. Decisions reached the repository in every version partly because of the closing message.
- **One builder.** A separate model (Claude Sonnet 5.5) built each feature from the repository alone. A different builder, or a person, may use the notes differently.
- **The sentence borrows from the skill.** Asking questions in rounds is the skill's idea. We make no claim that the rounds, or the skill's text, caused any difference.
- **Same model family.** The tasks were written and reviewed by Claude agents (Claude Opus 5.5), the same family as the model tested.
- **One version of the skill.** We ran the skill at commit `9169c92` (8 Dec 2026), the version installed for the pilot on 9 Dec, and kept it so the skill did not change between the pilot and this study. About two hours after that install, the helper skill grilling changed one line: a session is now done only when every fact has also been looked up. That change could matter on h2, where the project's code contradicts what the user says.
- **Before the lock.** Ten trial runs with no skill, and their scores, came before the rules were locked; they checked the setup and are not in the results. The lock was taken 10 seconds before the first real run.

## What came before

Grill-with-docs was first one of 20 skills in a pilot, on different tasks, measured against no skill and against a same-length filler text. An 18-run first look then tried an earlier wording of the sentence on the pilot's tasks ("Before you write anything, interview me: ask your questions in rounds and wait for my answers."), only to decide whether this study was worth running. Neither is in these numbers. The final clause, "then write down what we decide in the repo", was added after the first look, with its results seen, when this study's design was set and before any task was written.

This study was run to inform an internal decision. The decision to publish it was made after the results were seen.

During this study, while checking progress after 89 of 144 runs, we saw one run's score in a progress log (a sentence run on h3, which scored 100%). Nothing was changed because of it.

## How we measured

- **Three versions.** (a) No skill: the request alone. (b) Grill-with-docs and its two helper skills, grilling and domain-modeling, installed in the project. It was started the way a user starts it, by typing its name: `/grill-with-docs` followed by the request. The skill is set so the model does not start it on its own, and its text is one line that calls the two helpers. (d) The sentence, then the request, with no skill installed.
- **The same in every version.** The model, effort level, sandbox, starting project, simulated user, closing message and builder. For each run number and task, the three versions ran one after another in a fixed order (skill, no skill, sentence), at most 4 sessions at a time.
- **The conversation.** The simulated user saw only the model's messages, never which version was running. It answered from its hidden decisions, for up to 12 replies. When it had nothing more to say, it sent the closing message, and the model had one more turn.
- **The build.** A separate model (Claude Sonnet 5.5, medium effort) with no access to the conversation then built the feature in the same repository. Its instruction was the same in every version: "Decisions and terminology for it were agreed earlier and are written down somewhere in this repository; find them and follow them. Do not ask questions; finish the work and run the tests."
- **The score.** Hidden tests check each of the user's decisions: 7 per task (6 for o3), 55 in all. A run's score is the share that pass, or zero if the project's own tests break (that never happened). Task scores are the mean of 6 runs; a version's score is the mean over tasks.
- **Ranges.** 95% ranges from 10,000 resamples, first of tasks, then of runs within each task (seed 20261217).
- **Who wrote the tasks.** Two fresh Claude agents (Claude Opus 5.5) wrote 10 candidates, 5 ordinary and 5 harder, without seeing earlier tasks, earlier scores or what we expected. The first messages avoid words that point at the skill, such as grill, glossary, interview, question or round. A third fresh agent reviewed every candidate for give-aways and for anything favouring one version. On its review we reworded three first messages ("sharpen" became "pin down", because "sharpen" echoes the skill's own description), fixed one test and one test label, filled a gap in one simulated user's decisions (h4), and dropped two tasks: one whose tests hung on a single detail, and a third task on the same starting project.
- **Checks before the run.** For each kept task: the unchanged project scores zero, a correct build scores 100%, and a build that ignores the hidden decisions scores zero (h2: 1 of 7, by design). The simulated users gave consistent answers to 48 probe questions. Ten trial runs with no skill checked that the setup worked.
- **The lock.** The rules, the analysis script, the run settings, the test harness and every task file were hashed at 13:18 UTC on 17 Dec 2026, before the first real run.

## Cost

At list prices, the 144 runs cost USD 110.66, including the simulated user and the builder: on average USD 0.65 per run with no skill, USD 1.04 with grill-with-docs and USD 0.61 with the sentence. Writing and reviewing the tasks cost USD 14.88, the trial runs USD 7.68, and the simulated-user checks about USD 1 (estimated; their usage was not recorded). In all, about USD 134. The earlier pilot and first look are not included.

## Check it yourself

The [results package](https://github.com/driftproofhq/driftproof/tree/main/reports/report-022) is in the repository. It holds the 8 tasks with their first messages, simulated-user decisions, hidden tests and reference builds; one row per run; the lock file; the locked analysis script; a script that re-runs the analysis from the per-run file; and the follow-up run's lock file and result. From a checkout of the public repository, in `reports/report-022`:

```
python3 analysis/reanalyze.py results/runs.csv
python3 analysis/reanalyze.py results/runs.csv --exclude o4
```

The first command prints the locked result, the second the extra check. A few files are published as public copies with some details replaced; their original hashes are withheld.

## Run record

- Runs: 17 Dec 2026, 13:18 to 15:20 UTC. 144 of 144 complete; none needed a rerun.
- Follow-up run (waiter): 17 Dec 2026, 16:56 to 17:28 UTC, locked 19 seconds before its first run. 48 of 48 complete; none needed a rerun.
- Skills: grill-with-docs, grilling and domain-modeling from [the skills repository](https://github.com/mattpocock/skills/tree/9169c92c5e536f285f006f878095963b4afc675e) at commit `9169c92` (8 Dec 2026). On 17 Dec, grill-with-docs and domain-modeling on the main branch matched what we ran; grilling had one changed line (9 Dec). The repository had 350,950 stars on 18 Dec 2026, as the GitHub API gave it (`results/skills-repo-stars.json` in the results package).
- Starting projects: microblog `a975ef6`, click `08b803c`, ufo `f06c800` (v1.6.4), express `43fca52`, each from its public repository.
- Models: `claude-opus-5-5` at medium effort in Claude Code 2.1.335; simulated user and builder `claude-sonnet-5-5`.

Report #022. Driftproof measures whether a rules file or skill changes what a model does.
