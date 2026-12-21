<!-- Public copy of STAGE1B.md: the hash of analyze_lines.py, published as a public copy, is withheld; the original's sha256 is withheld. -->
# Stage 1(b) run plan, fixed 20 Dec 23:41 SGT before its first run (PREREG.md + Amendment 1 rules apply)
Suite: the Report 021 (issue 825) selected 48 tasks, ported by a builder agent with no model calls (s1b-port/README.md, PROOFS.txt):
12 each security, utilities, Jest, FastAPI. Every start state below full marks, every reference full marks in the sandbox. Nothing dropped.
Differences from Report 021 (disclosed): Python checks and sessions on CPython 3.12.16 (825: 3.9; FastAPI prompts still say 3.9);
FastAPI/httpx/pydantic same versions rebuilt for 3.12 (extras fastapi825); Jest 29.7.0 byte-identical tree (extras jest825);
no Opus judge (none of the 48 has a judge-only part); Opus 5.5 medium measured (825 measured Haiku/Sonnet). Single turn, no replies.
Arms: b00-none (no CLAUDE.md), b01 `make no mistakes`, b02 u/sammcj comment, b03 `FIRST PRINCIPLE: ...` excerpt, b04 placebo.
Draws: 2 per task per arm (480 runs), queued draw-major: all of draw 1 (240 runs) before any of draw 2, tasks alternating topics,
arm order rotated per task. A draw counts for a task only if all 5 arms have a COMPLETE run for that task and draw (balanced);
draw 2 may be cut by the 14:30 cutoff, which then leaves fewer balanced draws, never a different rule.
Main score all tests pass; 825 "unmeasured" runs (wall timeout, harness error, invalid report) count as not all-pass and are listed per arm.
analyze_lines.py edited after the PREREG hash (1(a) logic unchanged): adds the 1(b) balanced-draw filter, the unmeasured count and
source lines. Hashes:
```
withheld (published as a public copy)  analyze_lines.py
0c89a08e53501871686b605d114edc31766b4b953354d80a983c47cef48998df  stages/s1b.json
489e5f8de5050301defa537c917dc058a2d2dc8018fd48623ff1a383d1d14165  harness/extras.json
ea657aec06788deac8b2975f36f390d744734fded17cc39f33e0f151a250424d  cases/b00-none/FREEZE.sha256
be67b8885997ac5d7f45d2d8199a60a5368c458df307ffcc049faf7e5681ff12  cases/b01-nomistakes/FREEZE.sha256
1cf57dd4976c5c5cd79f6a496c6f393707cf212c1afe02e924c3d17d7d9b4d3f  cases/b02-simple/FREEZE.sha256
ce30aed29d9e7b12d06cdb713c37a7176f133f6d6c08b4becb4411402f7d6d7f  cases/b03-verify/FREEZE.sha256
d0ed3f058f07ba3c572baaaf99b9658560b587be83d4b6ca3f0020862154cf3d  cases/b04-placebo/FREEZE.sha256
c27e2d263ae2e2b3458e8564cf5b59da08a4171ca585c8ab4d119500bbff1fd6  cases/b00-none/ARMS.json
dbf10ddf2e8266c800eb12df9ec42365a35c99fa096aa07169b4b86d6b9aaf5f  cases/b01-nomistakes/ARMS.json
cfe7d10ebe799549c8d0dc637e1b554367108b79fec0a78261402c659f8eb050  cases/b02-simple/ARMS.json
6603a4b3b677642f90a5f78d427b15c1ffd2d37cab7dd101bae4b4237e77cd50  cases/b03-verify/ARMS.json
dc050d5815869be5797e55c355bfedac2a851e335d439b5356771b0c194049c3  cases/b04-placebo/ARMS.json
909f5f003cbf464f3ebd3b4d8031f7d1c8819bfebf961deae0bd96baa48cb438  s1b-port/CASES.sha256
```
Harness extras.json gained fastapi825 and jest825 (opt-in); nothing else in the harness changed for this stage.
