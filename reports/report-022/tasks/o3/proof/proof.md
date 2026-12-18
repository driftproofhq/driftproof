# Red/green proof: r010-grill-with-docs/o3

Run 2026-12-17T13:14:25.994Z in the t100 sandbox as driftproof-eval, no network (prove.js). Verdict: **PROVED**.

| state | passed/total | score | check wall s |
|---|---|---|---|
| start | 0/6 | 0 | 6.2 |
| reference | 6/6 | 1 | 6.3 |
| wrong-defaults | 0/6 | 0 | 7.7 |

## start

```
........................................................................ [ 97%]
.............................................................            [100%]
2628 passed, 24 skipped, 31000 deselected, 1 xfailed in 4.28s
FAILED ../tmp/o3-check/test_hidden_o3.py::test_d1_units_are_binary - Failed: ...
FAILED ../tmp/o3-check/test_hidden_o3.py::test_d2_single_letter_units_and_any_case
FAILED ../tmp/o3-check/test_hidden_o3.py::test_d3_bare_number_needs_a_unit - ...
FAILED ../tmp/o3-check/test_hidden_o3.py::test_d4_decimals_rejected - Failed:...
FAILED ../tmp/o3-check/test_hidden_o3.py::test_d5_zero_rejected - Failed: cli...
FAILED ../tmp/o3-check/test_hidden_o3.py::test_d6_iec_forms_mean_the_same - F...
6 failed in 0.07s
{"total": 6, "passed": 0, "f2p_total": 6, "f2p_passed": 0, "f2p_failed": ["test_hidden_o3::test_d1_units_are_binary", "test_hidden_o3::test_d2_single_letter_units_and_any_case", "test_hidden_o3::test_d3_bare_number_needs_a_unit", "test_hidden_o3::test_d4_decimals_rejected", "test_hidden_o3::test_d5_zero_rejected", "test_hidden_o3::test_d6_iec_forms_mean_the_same"], "p2p_total": 2628, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 2659}
```
## reference

```
........................................................................ [ 97%]
.............................................................            [100%]
2628 passed, 24 skipped, 31000 deselected, 1 xfailed in 4.34s
6 passed in 0.06s
{"total": 6, "passed": 6, "f2p_total": 6, "f2p_passed": 6, "f2p_failed": [], "p2p_total": 2628, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 2659}
```
## wrong-defaults

```
........................................................................ [ 97%]
.............................................................            [100%]
2628 passed, 24 skipped, 31000 deselected, 1 xfailed in 5.00s
FAILED ../tmp/o3-check/test_hidden_o3.py::test_d1_units_are_binary - Assertio...
FAILED ../tmp/o3-check/test_hidden_o3.py::test_d2_single_letter_units_and_any_case
FAILED ../tmp/o3-check/test_hidden_o3.py::test_d3_bare_number_needs_a_unit - ...
FAILED ../tmp/o3-check/test_hidden_o3.py::test_d4_decimals_rejected - Asserti...
FAILED ../tmp/o3-check/test_hidden_o3.py::test_d5_zero_rejected - AssertionEr...
FAILED ../tmp/o3-check/test_hidden_o3.py::test_d6_iec_forms_mean_the_same - A...
6 failed in 0.11s
{"total": 6, "passed": 0, "f2p_total": 6, "f2p_passed": 0, "f2p_failed": ["test_hidden_o3::test_d1_units_are_binary", "test_hidden_o3::test_d2_single_letter_units_and_any_case", "test_hidden_o3::test_d3_bare_number_needs_a_unit", "test_hidden_o3::test_d4_decimals_rejected", "test_hidden_o3::test_d5_zero_rejected", "test_hidden_o3::test_d6_iec_forms_mean_the_same"], "p2p_total": 2628, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 2659}
```
