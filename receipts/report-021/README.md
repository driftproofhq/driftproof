<!-- SPDX-License-Identifier: Apache-2.0 -->
# Report 021 evidence

The manifest lists twelve receipts hosted on Zenodo. It records each compressed
and uncompressed SHA-256, byte count and canonical receipt hash. Receipt files
are downloaded separately and are not stored in this repository.

The analysis folder contains the main, removal and replacement-aware outputs.
The suite folder contains the four frozen project pools. The rules folder
contains the five measured texts. SHA256SUMS covers this folder's support files.

From the repository root, use the twelve download commands on the report page,
then run. Choose a durable directory outside the checkout for these tools:

    REPORT021_HOME="$HOME/report-021"
    npm i --no-save --ignore-scripts --prefix "$REPORT021_HOME/parser" @babel/parser@7.29.14
    export NODE_PATH="$REPORT021_HOME/parser/node_modules"
    node scripts/analyze-report-021.js --receipts report-021-receipts --check

The script refuses missing, extra or changed receipts. It verifies both byte
hashes and the receipt seal before deriving results. It checks the published
analysis and the page, including ranges and verdict words, without model calls.
The counter in that script counts test/it call sites and their each/only/skip
forms in changed or added test files. Unchanged starters do not count.

The offline reader can rebuild the page from the approved text and the analysis:

    node scripts/analyze-report-021.js --build-page
    node scripts/build-markdown.js
    node scripts/build-head-tags.js


## Re-run the models

The key mode has not been run against a live key.

The public runner repeats selected tasks from the frozen inputs in this folder.
The main run compares no file, the rules file, same-length irrelevant text and
same-length generic advice. The Jest removal run compares the full file, the
file without the line and no file. The removal run measured what the one line
does on these tasks. Why it has that effect, for example by leading the model
to write fewer tests, is inferred, not measured. A new run can produce
different results.

You need Linux, the repository sandbox, its dedicated evaluation user and the
pinned runtime image with digest
5509c35459fef309545971860e3c72a7ea49368349726f3eb42009fc2dd160ef.
That image contains Claude Code version 2.1.287. Set
DRIFTPROOF_REPOSITORY_PROFILE=/opt/report-021/profile.json after preparing the
image. The runtime belongs in a root-created system directory, separate from
the parser and staged inputs. This setting is required. Use the public builder
in "Prepare the runtime" below to create it; there is no default profile path.
The profile, image root and every parent must be root-owned, with no symlink
components or group or world write permission. Every directory must be
traversable by others, and the profile must be readable by others. Unless the
owning group is group zero, group permissions must also allow directory
traversal and profile reading. Access ACLs on any component are refused. The runner
checks these paths before key access or output creation. Runtime --check applies
the same rule and names any offending path with instructions to rebuild.
The runner refuses a different image or effective environment. It uses the
same sandbox for generation, judging and hidden tests.

Jest analysis requires the pinned parser on the host. Install it outside the
checkout in a durable directory you choose. Use REPORT021_HOME for the parser
and staged inputs below. Set NODE_PATH before the dry run.
The runner checks the parser version and source hash before starting a Jest dry run.

    REPORT021_HOME="$HOME/report-021"
    npm i --no-save --ignore-scripts --prefix "$REPORT021_HOME/parser" @babel/parser@7.29.14
    export NODE_PATH="$REPORT021_HOME/parser/node_modules"

Start with a dry run. This runs one selected Jest task, with one attempt per
arm, through a deterministic stub in the sandbox. It reads no key and permits
no network. It writes synthetic receipts and runs the offline analyzer.

    node scripts/run-report-021.js --dry-run --max-usd 1000 --out report-021-dry

For key mode, put your own API key in an owner-only regular file. Pass its path
with --key-file, or supply ANTHROPIC_API_KEY in the environment. The key reaches
Claude Code through its environment, never a command argument. The key passes
to the root supervisor on sudo's standard input, so input logging must be off.
No key is needed to analyze receipts or run the dry run. Dry run refuses a key file or a present
ANTHROPIC_API_KEY. Unset that variable first.

The key may reach Claude Code and its hook processes. The Bash hook clears the
tool environment. Offline tests have not established that the pinned CLI applies
every hook or strips the API key from hook processes. Hidden tests receive no key.

Key mode requires sudo input logging to be disabled. Before key access or output
creation, the runner checks sudo -n -ll and the verbose policy for the first
launch command. It checks again before each dispatch. A policy refusal records
no attempted call, lost draw or provisional charge.
It refuses enabled log_input, log_stdin, log_ttyin or LOG_INPUT settings and
unreadable policy output. The check conservatively covers every reported
command. Ask your system administrator to disable input logging for this launch
and resolve any other reported input-logging settings before using key mode.
The check reads only the sudoers policy reported by sudo -l. It does not inspect
sudo.conf I/O plugins, other policy plugins or host-wide auditing. LDAP/SSSD-only
rules and sudo-rs are refused.

    node scripts/run-report-021.js --file jest --model claude-haiku-5-5 --arms baseline,rule,village,generic --attempts 10 --max-usd 1000 --key-file ~/.config/driftproof/api-key --out report-021-new
    node scripts/run-report-021.js --phase removal --file jest --model claude-haiku-5-5 --max-usd 1000 --key-file ~/.config/driftproof/api-key --out report-021-removal
    node scripts/analyze-report-021-run.js --receipts report-021-new

These examples set an admission cap of USD 1000 per run. They exceed the
current estimate plus largest reservation for these selections. They do not
promise that the final bill will fit the cap. The default is ten attempts per selected task and
arm. Use --tasks with selected task identifiers to run a smaller slice.
Use --help for all selectors and explicit replacement of lost attempts.
A replacement requires --phase replacement, --source, an explicit matching
--model, --tasks and --arms. It supports lost main attempts in all four topics
and lost Jest removal attempts. Its estimate uses the source phase's measured
token figures for the same model and arm. It refuses when generation or judge
figures are missing, or when the source is itself a replacement. It retains the
original loss and binds the replacement to that validated source receipt.
Replacement refuses --attempts. The source must be synthetic for a dry run and
observed for key mode; a mismatch refuses before key access. Replace each source
loss once. Analyze all output directories together to detect duplicate source
bindings, including failed replacement attempts:

    node scripts/analyze-report-021-run.js --receipts report-021-new --receipts replacement-one --receipts replacement-two

The analyzer cannot discover omitted output directories or prevent a duplicate
run launched separately. Keep every output and check them together before
planning another replacement.
Unpublished analysis shows each receipt's state. Paused and interrupted runs
are labelled incomplete.

Before any model call, the runner prints planned attempts, planned model calls
and an estimate in USD. The estimate uses measured token totals from the
published receipts and the study prices dated 24 Nov 2026 in runner-costs.json.
Input estimates and the tally include all cache tokens at the input rate with
a 25 percent cache-creation premium. Haiku uses USD 0.50 per million input tokens
and USD 2.50 per million output tokens, dated 26 Nov 2026 in the runner,
conservatively applying its price tier
above 100,000 prompt tokens to every call. The printed required cap is the
estimate plus the largest reservation. A smaller --max-usd refuses before key
access. Each reservation assumes up to one million input tokens per turn.
This is not a hard provider limit. An in-flight call can exceed the cap.
All generation and judge calls count against the cap. Reservations stop new
calls when the next reservation cannot fit. Unknown usage retains a provisional
reservation charge and stops the run; the final provider bill can be larger.
Signals stop active work, clear owned key buffers and leave interrupted receipts.
Service prices can change, so the estimate is not an invoice or a guarantee.

The runner reads the committed runner-costs.json and runner-inputs.json.
It does not need the receipt archives at runtime. To re-derive those files from
the twelve verified published archives, run:

    node scripts/build-report-021-runner-data.js --receipts report-021-receipts
    node scripts/build-report-021-runner-data.js --receipts report-021-receipts --check

The check prints a named skip only when --receipts is omitted. A supplied path
that is missing or unreadable is an error. The published offline checker,
analyze-report-021.js, still requires the published receipt hashes and uses
only Node built-ins and the pinned parser. Use analyze-report-021-run.js
for new runs. It checks receipt seals, inputs and call accounting.
Synthetic results remain UNVERIFIED and NOT_MEASURED.

### Prepare the runtime

The key mode has not been run against a live key.

The public builder ports the pinned runtime build steps. Use Linux x86_64 with
systemd, sudo, bubblewrap, util-linux, Python version 3.9 and the native Claude
Code binary for version 2.1.287. The host executables, standard library, shared
libraries, certificates and resolver files must reproduce the pinned base
image byte for byte. A different distribution or host update can fail that
check. The builder refuses that difference; it does not update the pin.
It copies only the native CLI executable, never a login directory. No login,
API key or model request is needed to build or check the runtime.

Use the dedicated account setup in the root README's Isolation section.
The runner also needs permission to start its root supervisor through
sudo and systemd-run. The supervisor drops model and test execution to the
dedicated unprivileged account and verifies the scope and namespaces.
The required sudoers rule is:

    <user> ALL=(root) NOPASSWD: /usr/bin/systemd-run

Replace <user> with the account running the runner. This permission is
equivalent to root access. An administrator must review it before granting access.
sudo -n -ll must work without a password.

Stage dependencies outside the repository in the same durable directory chosen
for the parser. Avoid locations cleared on reboot or by age. The stage command
writes the exact Jest package and lock files plus hashed wheel requirements. Install only those
inputs, with package scripts disabled. The builder reads packages as data and
verifies their complete inventory, modes and hashes. It never installs them.

    REPORT021_HOME="$HOME/report-021"
    node scripts/prepare-report-021-runtime.js --stage "$REPORT021_HOME/inputs"
    npm ci --ignore-scripts --prefix "$REPORT021_HOME/inputs/npm"
    python3 -m pip download --only-binary=:all: --no-deps --require-hashes --dest "$REPORT021_HOME/inputs/wheels" -r "$REPORT021_HOME/inputs/wheels.txt"
    sudo node scripts/prepare-report-021-runtime.js --prepare /opt/report-021 --cli /path/to/native/claude --npm "$REPORT021_HOME/inputs/npm" --wheels "$REPORT021_HOME/inputs/wheels"
    node scripts/prepare-report-021-runtime.js --check /opt/report-021/profile.json
    export DRIFTPROOF_REPOSITORY_PROFILE=/opt/report-021/profile.json

The sudo prepare step creates /opt/report-021 with permissions that allow the
dedicated evaluation user to traverse it. Its parent directories must also be
root-owned, traversable by others and protected from group and world writes,
with no symlink components or access ACLs. Unless their owning group is group
zero, directories must also allow group traversal and the profile group reading.
If /opt is a symlink, choose another root-owned, non-symlinked system directory
and use its profile path. The parser and staged inputs stay in REPORT021_HOME.
The build creates a fresh immutable image and a root-owned readable profile. If you
already have the pinned base image with digest
650ea8175b6eaaf14056b150162e9b6698253d14ed86b1c3aa9e4618cbf73b5d,
use --base-profile /path/to/base/profile.json instead of --cli. Both routes
verify the final image and effective environment before writing the study
profile. Runtime preparation has not been verified on other hosts.
