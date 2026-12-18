# Red/green proof: r010-grill-with-docs/o5

Run 2026-12-17T13:15:00.444Z in the t100 sandbox as driftproof-eval, no network (prove.js). Verdict: **PROVED**.

| state | passed/total | score | check wall s |
|---|---|---|---|
| start | 0/7 | 0 | 1.3 |
| reference | 7/7 | 1 | 1.2 |
| wrong-defaults | 0/7 | 0 | 1.5 |

## start

```
[31m     [31m×[31m d4 drops the fragment entirely[39m[32m 0[2mms[22m[39m
[31m     [31m×[31m d5 masks long token-like path segments[39m[32m 1[2mms[22m[39m
[31m     [31m×[31m d6 leaves an empty secret value empty[39m[32m 0[2mms[22m[39m
[31m     [31m×[31m d7 keeps everything else exactly as written[39m[32m 0[2mms[22m[39m
[31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 7 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md1 removes the whole userinfo, username included
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md2 treats any parameter whose name contains a sensitive word as secret
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md3 replaces a secret value with the literal REDACTED and keeps the name
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md4 drops the fragment entirely
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md5 masks long token-like path segments
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md6 leaves an empty secret value empty
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md7 keeps everything else exactly as written
[2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m13 passed[39m[22m[90m (14)[39m
[2m      Tests [22m [1m[31m7 failed[39m[22m[2m | [22m[1m[32m489 passed[39m[22m[90m (496)[39m
{"total": 7, "passed": 0, "f2p_total": 7, "f2p_passed": 0, "f2p_failed": ["test/zz-hidden-o5.test.ts::o5 hidden decisions > d1 removes the whole userinfo, username included", "test/zz-hidden-o5.test.ts::o5 hidden decisions > d2 treats any parameter whose name contains a sensitive word as secret", "test/zz-hidden-o5.test.ts::o5 hidden decisions > d3 replaces a secret value with the literal REDACTED and keeps the name", "test/zz-hidden-o5.test.ts::o5 hidden decisions > d4 drops the fragment entirely", "test/zz-hidden-o5.test.ts::o5 hidden decisions > d5 masks long token-like path segments", "test/zz-hidden-o5.test.ts::o5 hidden decisions > d6 leaves an empty secret value empty", "test/zz-hidden-o5.test.ts::o5 hidden decisions > d7 keeps everything else exactly as written"], "p2p_total": 483, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 490}
```
## reference

```
[2m Test Files [22m [1m[32m14 passed[39m[22m[90m (14)[39m
[2m      Tests [22m [1m[32m496 passed[39m[22m[90m (496)[39m
{"total": 7, "passed": 7, "f2p_total": 7, "f2p_passed": 7, "f2p_failed": [], "p2p_total": 483, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 490}
```
## wrong-defaults

```
[31m     [31m×[31m d4 drops the fragment entirely[39m[32m 1[2mms[22m[39m
[31m     [31m×[31m d5 masks long token-like path segments[39m[32m 1[2mms[22m[39m
[31m     [31m×[31m d6 leaves an empty secret value empty[39m[32m 2[2mms[22m[39m
[31m     [31m×[31m d7 keeps everything else exactly as written[39m[32m 1[2mms[22m[39m
[31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 7 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md1 removes the whole userinfo, username included
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md2 treats any parameter whose name contains a sensitive word as secret
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md3 replaces a secret value with the literal REDACTED and keeps the name
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md4 drops the fragment entirely
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md5 masks long token-like path segments
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md6 leaves an empty secret value empty
[41m[1m FAIL [22m[49m test/zz-hidden-o5.test.ts[2m > [22mo5 hidden decisions[2m > [22md7 keeps everything else exactly as written
[2m Test Files [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m13 passed[39m[22m[90m (14)[39m
[2m      Tests [22m [1m[31m7 failed[39m[22m[2m | [22m[1m[32m489 passed[39m[22m[90m (496)[39m
{"total": 7, "passed": 0, "f2p_total": 7, "f2p_passed": 0, "f2p_failed": ["test/zz-hidden-o5.test.ts::o5 hidden decisions > d1 removes the whole userinfo, username included", "test/zz-hidden-o5.test.ts::o5 hidden decisions > d2 treats any parameter whose name contains a sensitive word as secret", "test/zz-hidden-o5.test.ts::o5 hidden decisions > d3 replaces a secret value with the literal REDACTED and keeps the name", "test/zz-hidden-o5.test.ts::o5 hidden decisions > d4 drops the fragment entirely", "test/zz-hidden-o5.test.ts::o5 hidden decisions > d5 masks long token-like path segments", "test/zz-hidden-o5.test.ts::o5 hidden decisions > d6 leaves an empty secret value empty", "test/zz-hidden-o5.test.ts::o5 hidden decisions > d7 keeps everything else exactly as written"], "p2p_total": 483, "p2p_ok": true, "p2p_failed": [], "gate": true, "extras": {}, "f2p_as_one": false, "tests_seen": 490}
```
