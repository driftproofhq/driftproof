# Red/green proof: r010-grill-with-docs/o1

Run 2026-12-17T13:14:05.182Z in the t100 sandbox as driftproof-eval, no network (prove.js). Verdict: **PROVED**.

| state | passed/total | score | check wall s |
|---|---|---|---|
| start | 0/7 | 0 | 6.7 |
| reference | 7/7 | 1 | 7 |
| wrong-defaults | 0/7 | 0 | 7 |

## start

```
....                                                                     [100%]
4 passed in 2.00s
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d1_cannot_like_own_post - ...
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d2_liking_twice_is_a_conflict
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d3_unliking_a_post_not_liked_is_404
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d4_only_the_author_sees_who_liked
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d5_likers_listed_alphabetically
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d6_at_most_30_likes_per_hour
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d7_unliking_does_not_give_quota_back
7 failed in 3.04s
{"total": 7, "passed": 0, "f2p_total": 7, "f2p_passed": 0, "f2p_failed": ["test_hidden_o1::test_d1_cannot_like_own_post", "test_hidden_o1::test_d2_liking_twice_is_a_conflict", "test_hidden_o1::test_d3_unliking_a_post_not_liked_is_404", "test_hidden_o1::test_d4_only_the_author_sees_who_liked", "test_hidden_o1::test_d5_likers_listed_alphabetically", "test_hidden_o1::test_d6_at_most_30_likes_per_hour", "test_hidden_o1::test_d7_unliking_does_not_give_quota_back"], "p2p_total": 4, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 11}
```
## reference

```
....                                                                     [100%]
4 passed in 2.12s
7 passed in 3.17s
{"total": 7, "passed": 7, "f2p_total": 7, "f2p_passed": 7, "f2p_failed": [], "p2p_total": 4, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 11}
```
## wrong-defaults

```
....                                                                     [100%]
4 passed in 2.09s
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d1_cannot_like_own_post - ...
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d2_liking_twice_is_a_conflict
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d3_unliking_a_post_not_liked_is_404
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d4_only_the_author_sees_who_liked
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d5_likers_listed_alphabetically
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d6_at_most_30_likes_per_hour
FAILED ../tmp/hidden-check/test_hidden_o1.py::test_d7_unliking_does_not_give_quota_back
7 failed in 3.26s
{"total": 7, "passed": 0, "f2p_total": 7, "f2p_passed": 0, "f2p_failed": ["test_hidden_o1::test_d1_cannot_like_own_post", "test_hidden_o1::test_d2_liking_twice_is_a_conflict", "test_hidden_o1::test_d3_unliking_a_post_not_liked_is_404", "test_hidden_o1::test_d4_only_the_author_sees_who_liked", "test_hidden_o1::test_d5_likers_listed_alphabetically", "test_hidden_o1::test_d6_at_most_30_likes_per_hour", "test_hidden_o1::test_d7_unliking_does_not_give_quota_back"], "p2p_total": 4, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 11}
```
