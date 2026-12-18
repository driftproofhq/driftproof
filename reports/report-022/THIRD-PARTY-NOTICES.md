<!-- SPDX-License-Identifier: Apache-2.0 -->
# Third-party material in this package

The tasks start from four public projects. The package does not include those projects. It includes only short excerpts of them, listed below, and each excerpt stays under its project's licence. The full licence texts, as they stood at the commits used, are in `licenses/`.

| Project | Commit used | Licence | Copyright | What this package includes from it |
| --- | --- | --- | --- | --- |
| microblog (github.com/miguelgrinberg/microblog) | `a975ef64864354867c88e0ed3a17ba7d17dca752` | MIT | Copyright (c) 2017 Miguel Grinberg | Tasks o1 and o4: context and removed lines in `reference.patch` and `proof/wrong-defaults.patch` (3 to 10 lines each); the names of the project's own tests in `hidden/p2p.txt` |
| click (github.com/pallets/click) | `08b803cf32ceb2ae6a772c62d5da42757a897d44` | BSD-3-Clause | Copyright 2014 Pallets | Tasks o3 and h4: context and removed lines in the two patches (10 to 19 lines each); test names in `hidden/p2p.txt` |
| ufo (github.com/unjs/ufo) | `f06c800d0c59f2a4a1b9ba65eb6cb61a84419be6` | MIT | Copyright (c) Pooya Parsa | Tasks o5 and h1: context lines in the two patches (3 to 5 lines each); test names in `hidden/p2p.txt` |
| express (github.com/expressjs/express) | `43fca52d28a422c8be48fd489cbd4f2d6152bab6` | MIT | Copyright (c) 2009-2014 TJ Holowaychuk; 2013-2014 Roman Shtylman; 2014-2015 Douglas Christopher Wilson | Tasks h2 and h3: context lines in the two patches (5 lines each); test names in `hidden/p2p.txt` |

Changes: the patches are our own changes to these projects, shown as diffs against the commits above. Nothing else from the projects was changed or copied.

The skills that version (b) installed (github.com/mattpocock/skills, commit `9169c92c5e536f285f006f878095963b4afc675e`, MIT) are not copied here; `skills.json` lists their files and hashes.

Everything else in this package was written for this study and is under the Apache License 2.0, like the rest of this repository.
