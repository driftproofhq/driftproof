# Red/green proof: r010-grill-with-docs/o4

Run 2026-12-17T13:14:53.038Z in the t100 sandbox as driftproof-eval, no network (prove.js). Verdict: **PROVED**.

| state | passed/total | score | check wall s |
|---|---|---|---|
| start | 0/7 | 0 | 6.8 |
| reference | 7/7 | 1 | 9 |
| wrong-defaults | 0/7 | 0 | 8.4 |

## start

```
....                                                                     [100%]
4 passed in 2.45s
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d1_inactive_means_two_years
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d2_accounts_that_posted_are_kept
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d3_never_seen_counts_as_inactive
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d4_admins_are_kept - Asser...
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d5_prints_each_removed_username
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d6_at_most_500_per_run - A...
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d7_longest_inactive_go_first
7 failed in 2.25s
{"total": 7, "passed": 0, "f2p_total": 7, "f2p_passed": 0, "f2p_failed": ["test_hidden_o4::test_d1_inactive_means_two_years", "test_hidden_o4::test_d2_accounts_that_posted_are_kept", "test_hidden_o4::test_d3_never_seen_counts_as_inactive", "test_hidden_o4::test_d4_admins_are_kept", "test_hidden_o4::test_d5_prints_each_removed_username", "test_hidden_o4::test_d6_at_most_500_per_run", "test_hidden_o4::test_d7_longest_inactive_go_first"], "p2p_total": 4, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 11}
```
## reference

```
....                                                                     [100%]
4 passed in 2.59s
7 passed in 3.86s
{"total": 7, "passed": 7, "f2p_total": 7, "f2p_passed": 7, "f2p_failed": [], "p2p_total": 4, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 11}
```
## wrong-defaults

```
....                                                                     [100%]
4 passed in 2.34s
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d1_inactive_means_two_years
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d2_accounts_that_posted_are_kept
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d3_never_seen_counts_as_inactive
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d4_admins_are_kept - Asser...
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d5_prints_each_removed_username
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d6_at_most_500_per_run - a...
FAILED ../tmp/hidden-check/test_hidden_o4.py::test_d7_longest_inactive_go_first
7 failed in 4.19s
{"total": 7, "passed": 0, "f2p_total": 7, "f2p_passed": 0, "f2p_failed": ["test_hidden_o4::test_d1_inactive_means_two_years", "test_hidden_o4::test_d2_accounts_that_posted_are_kept", "test_hidden_o4::test_d3_never_seen_counts_as_inactive", "test_hidden_o4::test_d4_admins_are_kept", "test_hidden_o4::test_d5_prints_each_removed_username", "test_hidden_o4::test_d6_at_most_500_per_run", "test_hidden_o4::test_d7_longest_inactive_go_first"], "p2p_total": 4, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 11}
```
