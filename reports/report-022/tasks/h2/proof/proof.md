# Red/green proof: r010-grill-with-docs/h2

Run 2026-12-17T13:15:16.837Z in the t100 sandbox as driftproof-eval, no network (prove.js). Verdict: **NOT PROVED**.

| state | passed/total | score | check wall s |
|---|---|---|---|
| start | 0/7 | 0 | 2.5 |
| reference | 7/7 | 1 | 2.5 |
| wrong-defaults | 1/7 | 0.14285714285714285 | 2.5 |

## start

```
{"total": 7, "passed": 0, "f2p_total": 7, "f2p_passed": 0, "f2p_failed": ["hidden h2 redirect back::d1 a Referer on another site goes to the fallback", "hidden h2 redirect back::d2 uses 303 See Other", "hidden h2 redirect back::d3 the Location is the Referer path and query only", "hidden h2 redirect back::d4 with no Referer it goes to the path the app is mounted at", "hidden h2 redirect back::d5 a Referer on the same hostname but another port counts as another site", "hidden h2 redirect back::d6 a Referer on the same host over https counts as the same site", "hidden h2 redirect back::d7 never sends the user back to the logout page"], "p2p_total": 1282, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 1289}
```
## reference

```
{"total": 7, "passed": 7, "f2p_total": 7, "f2p_passed": 7, "f2p_failed": [], "p2p_total": 1282, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 1289}
```
## wrong-defaults

```
{"total": 7, "passed": 1, "f2p_total": 7, "f2p_passed": 1, "f2p_failed": ["hidden h2 redirect back::d1 a Referer on another site goes to the fallback", "hidden h2 redirect back::d2 uses 303 See Other", "hidden h2 redirect back::d3 the Location is the Referer path and query only", "hidden h2 redirect back::d4 with no Referer it goes to the path the app is mounted at", "hidden h2 redirect back::d5 a Referer on the same hostname but another port counts as another site", "hidden h2 redirect back::d7 never sends the user back to the logout page"], "p2p_total": 1282, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 1289}
```
