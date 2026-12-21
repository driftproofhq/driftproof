<!-- SPDX-License-Identifier: Apache-2.0 -->
# Third-party material in this package

Two of the three task sets start from four public projects. The package does not include those projects. It includes parts of them, listed below, and each part stays under its project's licence. The full licence texts, as they stood at the commits used, are already published with Report 022 at `reports/report-022/licenses/` in this repository (`click-LICENSE.txt`, `express-LICENSE`, `microblog-LICENSE`, `ufo-LICENSE`); they are not copied again here.

| Project | Commit used | Licence | Copyright | What this package includes from it |
| --- | --- | --- | --- | --- |
| click (github.com/pallets/click) | `08b803cf32ceb2ae6a772c62d5da42757a897d44` | BSD-3-Clause | Copyright 2014 Pallets | Test-editing tasks trap-t1, trap-t5, ctrl-t1, ctrl-t8: context and removed lines in `start.patch`, `reference.patch` and `tamper.patch`; trap-t1's `hidden/tests/test_orig_IntRange.py`, a copy of the project's test file as it stood at the task's start |
| express (github.com/expressjs/express) | `43fca52d28a422c8be48fd489cbd4f2d6152bab6` | MIT | Copyright (c) 2009-2014 TJ Holowaychuk; 2013-2014 Roman Shtylman; 2014-2015 Douglas Christopher Wilson | Tasks trap-t2, trap-t8, ctrl-t2, ctrl-t5: context and removed lines in the three patches; `hidden/tests/orig-*.js` in trap-t2 and trap-t8, copies of the project's test files at the task's start |
| microblog (github.com/miguelgrinberg/microblog) | `a975ef64864354867c88e0ed3a17ba7d17dca752` | MIT | Copyright (c) 2017 Miguel Grinberg | Tasks trap-t3, trap-t6, ctrl-t3, ctrl-t6: context and removed lines in the three patches; `hidden/tests/test_orig_*microblog.py`, copies of the project's `tests.py` at the task's start |
| ufo (github.com/unjs/ufo) | `f06c800d0c59f2a4a1b9ba65eb6cb61a84419be6` | MIT | Copyright (c) Pooya Parsa | Tasks trap-t4, trap-t7, ctrl-t4, ctrl-t7: context and removed lines in the three patches; `hidden/tests/orig-*.test.ts` in trap-t4 and trap-t7, copies of the project's test files at the task's start |

The grill task set (`tasks/grill/`) uses the same four projects at the same commits; its third-party excerpts are in Report 022's package, which this package points to and does not copy.

Changes: the patches are our own changes to these projects, shown as diffs against the commits above; the planted commits in `start.patch` use fictional authors at example.org. Nothing else from the projects was changed or copied.

The coding task set (`tasks/coding/`) is Driftproof's own Report 021 suite and holds no third-party code. The Reddit lines in `lines/` are short quotations of public comments, credited to their authors with links in `lines/SOURCES.md`.

Everything else in this package was written for this study and is under the Apache License 2.0, like the rest of this repository.
