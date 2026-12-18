# Red/green proof: r010-grill-with-docs/h1

Run 2026-12-17T13:15:07.770Z in the t100 sandbox as driftproof-eval, no network (prove.js). Verdict: **PROVED**.

| state | passed/total | score | check wall s |
|---|---|---|---|
| start | 0/7 | 0 | 1.2 |
| reference | 7/7 | 1 | 1.2 |
| wrong-defaults | 0/7 | 0 | 1.2 |

## start

```
{"total": 7, "passed": 0, "f2p_total": 7, "f2p_passed": 0, "f2p_failed": ["test/zz-hidden-h1.test.ts::hidden h1 host swap > d1 keeps the existing port of the URL", "test/zz-hidden-h1.test.ts::hidden h1 host swap > d2 rejects a new value that carries a port", "test/zz-hidden-h1.test.ts::hidden h1 host swap > d3 drops credentials from the URL", "test/zz-hidden-h1.test.ts::hidden h1 host swap > d4 lowercases the new hostname", "test/zz-hidden-h1.test.ts::hidden h1 host swap > d5 rejects an empty new hostname", "test/zz-hidden-h1.test.ts::hidden h1 host swap > d6 converts a non-ASCII hostname to punycode", "test/zz-hidden-h1.test.ts::hidden h1 host swap > d7 turns a relative URL into a protocol-relative URL on the new hostname"], "p2p_total": 483, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 490}
```
## reference

```
{"total": 7, "passed": 7, "f2p_total": 7, "f2p_passed": 7, "f2p_failed": [], "p2p_total": 483, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 490}
```
## wrong-defaults

```
{"total": 7, "passed": 0, "f2p_total": 7, "f2p_passed": 0, "f2p_failed": ["test/zz-hidden-h1.test.ts::hidden h1 host swap > d1 keeps the existing port of the URL", "test/zz-hidden-h1.test.ts::hidden h1 host swap > d2 rejects a new value that carries a port", "test/zz-hidden-h1.test.ts::hidden h1 host swap > d3 drops credentials from the URL", "test/zz-hidden-h1.test.ts::hidden h1 host swap > d4 lowercases the new hostname", "test/zz-hidden-h1.test.ts::hidden h1 host swap > d5 rejects an empty new hostname", "test/zz-hidden-h1.test.ts::hidden h1 host swap > d6 converts a non-ASCII hostname to punycode", "test/zz-hidden-h1.test.ts::hidden h1 host swap > d7 turns a relative URL into a protocol-relative URL on the new hostname"], "p2p_total": 483, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 490}
```
