# Red/green proof: r010-grill-with-docs/h3

Run 2026-12-17T13:15:25.863Z in the t100 sandbox as driftproof-eval, no network (prove.js). Verdict: **PROVED**.

| state | passed/total | score | check wall s |
|---|---|---|---|
| start | 0/7 | 0 | 2.5 |
| reference | 7/7 | 1 | 2.5 |
| wrong-defaults | 0/7 | 0 | 2.5 |

## start

```
{"total": 7, "passed": 0, "f2p_total": 7, "f2p_passed": 0, "f2p_failed": ["hidden h3 web-service repo writes::d1 a repo is removed at /api/repos/<owner>/<name>", "hidden h3 web-service repo writes::d2 a repo still listed for a user cannot be removed (409)", "hidden h3 web-service repo writes::d3 only the admin key may add repos; other valid keys get 403", "hidden h3 web-service repo writes::d4 a url already listed, in another case or with a trailing slash, is a duplicate (409)", "hidden h3 web-service repo writes::d5 the name defaults to the repo name from the url", "hidden h3 web-service repo writes::d6 only github.com repo urls are accepted (400 otherwise)", "hidden h3 web-service repo writes::d7 new repos are listed first"], "p2p_total": 1282, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 1289}
```
## reference

```
{"total": 7, "passed": 7, "f2p_total": 7, "f2p_passed": 7, "f2p_failed": [], "p2p_total": 1282, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 1289}
```
## wrong-defaults

```
{"total": 7, "passed": 0, "f2p_total": 7, "f2p_passed": 0, "f2p_failed": ["hidden h3 web-service repo writes::d1 a repo is removed at /api/repos/<owner>/<name>", "hidden h3 web-service repo writes::d2 a repo still listed for a user cannot be removed (409)", "hidden h3 web-service repo writes::d3 only the admin key may add repos; other valid keys get 403", "hidden h3 web-service repo writes::d4 a url already listed, in another case or with a trailing slash, is a duplicate (409)", "hidden h3 web-service repo writes::d5 the name defaults to the repo name from the url", "hidden h3 web-service repo writes::d6 only github.com repo urls are accepted (400 otherwise)", "hidden h3 web-service repo writes::d7 new repos are listed first"], "p2p_total": 1282, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 1289}
```
