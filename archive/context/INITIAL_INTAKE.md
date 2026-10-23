# 3D Print Cost & Pricing Calculator — provisional audit intake

Audit date: 2026-10-23 (America/La_Paz).

**Status: repository unavailable; source audit incomplete.** This is a staging document outside the requested repository. It is not a replacement for its AGENTS.md or PROJECT_BRIEF.md. No implementation, repository document, archive, or user data was changed. No Git checkpoint could be made because the requested folder is absent and this workspace is not a Git repository.

## Evidence and limits

Sources: the user's current task and the retrieved conversation [3D print cost calculator](chatgpt-conversation://6980ea70-d83c-8326-a03a-9b8b4a22291d). Historical messages describe prior work; they are not evidence that files or behavior exist today. The retrieved older brief was truncated, so this is not a claim to have recovered every historical requirement.

Verified locally today:

| Check | Result |
| --- | --- |
| Requested repository | `C:\Users\Carlos\Documents\3d-print-cost-calculator` does not exist |
| Current workspace | `C:\Users\Carlos\Documents\ChatGPT\Additive Craftsman` was empty |
| Git repository in workspace | `git rev-parse --show-toplevel` failed: not a Git repository |
| Node | `node --version` succeeded: v24.20.0 |
| npm | `npm.cmd --version` succeeded: 11.19.0 |
| Git | `git --version` succeeded: 2.56.0.windows.2 |
| Search | Documents search for AGENTS.md, PROJECT_BRIEF.md, prototype filenames, core.test.mjs, and netlify.toml found no calculator candidate; some unrelated directories denied access |
| App project inventory | Only local project listed was this Additive Craftsman workspace |

Not run: repository tests, build, browser checks, Netlify deploy, archive extraction, source/document reconciliation. Node/npm availability alone establishes none of these. The npm.ps1 policy was not changed or retested; npm.cmd works without that wrapper.

## Recovered history

1. The early calculator used single-file HTML and incremental patches. Historical symptoms included missing defaults and broken mode switching.
2. A recovery report described an index.html truncated mid-expression near line 1052, without closing script/body/html. It also described instructions stored as DOCX, including a binary payload misleadingly named PROJECT_BRIEF.md. These diagnoses require confirmation against the archive.
3. Recovery reportedly preserved `index.prototype-corrupt.html` and split the application into `src/core.js`, `src/app.js`, and `src/styles.css`, with `tests/core.test.mjs` and `scripts/build.mjs`.
4. A later report described real Markdown AGENTS.md and PROJECT_BRIEF.md, plus archived original documents. The binary `archive/source-documents/PROJECT_BRIEF.original-docx-payload.md` was reportedly still misnamed.
5. Reports claim 12 core assertions passed in a Node-backed kernel and later 8 browser smokes passed. An earlier report claimed 5 smokes. These are successive historical reports, not current runs or a documented automated test inventory.
6. Native Node/npm were unavailable during recovery. A subsequent user message showed PowerShell rejecting npm.ps1. Today native Node and npm.cmd succeed; project validation remains outstanding.
7. The current task authorizes an audit and knowledge cleanup only, before feature development.

Historic single-file structure, ad hoc patches, and the recovered modular implementation are evidence to evaluate. None is mandatory architecture.

## Proposed repository knowledge system

Install and reconcile this structure only after locating and checkpointing the actual repository. Preserve superseded documents under an archive with an index explaining why they ceased to be authoritative.

| Document | Sole responsibility |
| --- | --- |
| `PROJECT_BRIEF.md` | Authoritative product charter: mission, scope, constraints, release acceptance, deferred directions |
| `AGENTS.md` | Concise contributor operating rules, evidence requirements, data protection, links to canonical documents |
| `README.md` | Entry point: project identity, quick start, documentation navigation; link to rules instead of duplicating them |
| `docs/CURRENT_STATE.md` | Dated source audit, actual test/build/browser results, risks, history, evidence and limitations |
| `docs/architecture/README.md` | Current module/storage/build map and index of architecture decisions |
| `docs/architecture/ADR-001-static-local-first.md` | Evidence-backed rationale, alternatives, consequences, and triggers for reconsideration |
| `docs/BUSINESS_RULES.md` | Intended calculation contract, units, sequencing, edge cases, numeric examples; discrepancies explicitly recorded |
| `docs/INTERCHANGE.md` | Actual backup and Job Packet shapes, version policy, migration support and validation behavior |
| `docs/FEATURE_STATUS.md` | Requirement-to-source-to-test matrix with implemented/partial/missing/deferred status |
| `docs/RUNBOOK.md` | Exact local commands, test/build/deploy/restore procedures and last verified environment |
| `docs/ROADMAP.md` | Prioritized work with acceptance criteria, dependencies, and next-action checklist |
| `archive/README.md` | Historical provenance, archived documents/prototypes, supersession notes, no runtime authority |

Authority: the charter owns scope; business rules own intended economics; interchange owns external contracts; source establishes actual behavior; test results establish only what was exercised. A mismatch is a finding to resolve, never a reason to silently redefine requirements. Historic documents never override current approved scope.

## Charter content to preserve

Build a reliable tool for actual production costs and customer pricing from slicer estimates. Immediate constraints: local-first, static, Netlify-compatible, simple deployment, editable defaults, desktop/mobile usability, business correctness, portable user data, and clipboard-first JSON. Backend, accounts, and cloud services require demonstrated need.

Maker, Seller, and Operator are visibility/complexity modes over one calculation. Changing modes must not change the quote. Hidden values affecting a quote must be discoverable. The Calculator owns economics; the separate Scheduler owns timing, printer assignment, and production sequencing. Their boundary is versioned Job Packet interchange, not shared internal state.

Implementation and tooling remain open to evidence. Retain or change the recovered modular JavaScript approach according to correctness, maintainability, deployment simplicity, and migration risk. A framework rewrite is not a default roadmap item.

Release acceptance requires reproducible native tests and build, verified browser initialization and mode invariance, correct single/batch quotes, safe backup round trips, Job Packet semantics, reload persistence, and verification of deployment behavior. Passing a small assertion set alone is insufficient.

## Business-rules specification intake

The following are intended rules recovered from the task/history, **not audited descriptions of current code**.

| Topic | Intended contract | Audit questions |
| --- | --- | --- |
| Quantity | Per-part grams/time scale by quantity; whole-batch values are already totals | Quantity normalization, batch-disabled behavior, zero/fractional quantities |
| Material | `grams × (1 + wastePct/100) / 1000 × pricePerKg`, with quantity scaling only for per-part inputs | Unit consistency, rounding and validation |
| Electricity | `watts / 1000 × totalPrintHours × pricePerKWh` | Avoid double scaling in whole-batch mode |
| Machine | `totalPrintHours × machineRatePerHour` | What machine rate includes; avoid double-counting electricity |
| Internal design labor | Charged once per order | Whether complexity applies and whether setup is separately modeled |
| Post labor | Charged per part | Any overrides must be explicit |
| Labor price | Minutes divided by 60, multiplied by hourly rate | Shared versus distinct rates; complexity behavior |
| Overhead | Explicit scope; historic recommendation is fixed per order | Actual implementation and labels |
| Fulfillment | Historic recommendation: packaging, label and delivery per order | Presets, mileage, delivery time, tolls, parking; actual fields versus intentions |
| External design/file cost | Separate from internal design labor; include as its own breakdown item | Allocation modes and whether they change total versus presentation |
| Markup | Explicit base: production/acquisition alone or also fulfillment | Actual policy, percentage interpretation, order of operations |
| Minimum | Applies to order total | Interaction with rounding and fees |
| Rounding | Rounded order total authoritative; per-unit value derived unless an explicit policy exists | Increment/direction, fee/rounding sequence, displayed unit × quantity differences |
| Payment fee | Gross up target: `(netTarget + fixedFee) / (1 - feeFraction)` | Fee range, final rounding, verify net after transaction fees reaches target |
| Time | Decimal hours, H:MM, `15h6m`, `15h 6m`, `2h`, `45m` | Invalid input must show an error rather than silently become zero |
| Defaults | Editable; historical suggestions: 0.26/kWh, 200 W, 1/hour machine, 25/hour labor, 5 design minutes, 10 post minutes | Actual defaults and handling of blank/invalid stored values |
| Breakdown | Order cost/price, per-unit price, quantity, input mode, first/additional/average cost | Define first/additional cost meaning for whole-batch inputs |

Numeric acceptance examples to use when auditing:

- At 100 g, 10% waste, 20/kg, three per-part inputs produce material cost 6.60; whole-batch inputs produce 2.20.
- At 200 W, two hours, 0.26/kWh, electricity costs 0.104 for one complete two-hour run; three per-part runs cost 0.312.
- At 30/hour, 10 design minutes and 5 post minutes for three parts produce 5.00 design + 7.50 post = 12.50 labor.
- A 100 net target, 3% fee and 0.30 fixed fee produce unrounded gross 103.4020618557; final rounding policy must be assessed separately.

Open policy decisions must remain visible rather than being presented as implemented facts. In particular, determine the actual markup/minimum/rounding/fee sequence, acquisition allocation semantics, currency precision, bounds and invalid input behavior.

## Feature/status matrix — historical claims only

Every current-source status below is **unverified** until repository inspection. Historical classifications are useful audit leads, not acceptance evidence.

| Capability | Historical report | Required evidence |
| --- | --- | --- |
| Defaults and modes | Implemented | Source, initialized browser fields, unchanged totals across all modes |
| Time parsing | Implemented | Parser tests including invalid/boundary forms, visible interpretation |
| Core costs/pricing | Implemented | Numeric tests for each category and combined pipeline |
| Per-part/whole-batch | Implemented | Numeric tests and UI labels for both modes |
| Design once/post per part | Implemented | Multi-quantity assertions |
| Fulfillment | Broad intended scope; current completeness unclear | Actual fields, calculation and preset behavior |
| Acquisition cost/allocation | Implemented | Separate breakdown and each supported allocation |
| Batch economics display | Partial | Clear first/additional/average definitions and labels |
| Hidden Maker-affecting values | Partial | Discoverability, summaries and diagnostics |
| Clipboard/text backup round trip | Implemented | Actual payload and reproducible round trip |
| Deep backup validation | Partial | Unknown versions, malformed nested objects, atomic failure |
| Versioned local persistence | Implemented | Migration branches and reload behavior, corrupt data preservation |
| Job Packet interchange | Implemented locally | Exact schema, semantic round trip and Scheduler fixture compatibility |
| Scheduler end-to-end integration | Not demonstrated | Test against agreed Scheduler contract |
| Quote history | Historic expectation; unclear | Persistence, UI and backup coverage |
| File backup import/download | Missing | Secondary workflow only; clipboard remains primary |
| Customer quote/export formatting | Missing | Separate roadmap acceptance criteria |
| Explicit per-unit pricing policy | Missing | Policy decision before implementation |
| Calibration | Missing | Later scope and data model decision |
| Catalogs/spools/license amortization | Deferred | Remain outside immediate baseline |
| AI STL/model estimation/headless slicing | Deferred | Accuracy assumptions, input contract and evidence before adoption |
| Static Netlify build | Implemented per report | Actual config, clean rebuild, served output and deployed reload |

## Architecture decision intake

Candidate ADR: retain the smallest static, local-first architecture that isolates pure economic rules from UI and persistence. The historical split is sensible in principle: core.js for calculations/state/interchange, app.js for DOM/storage, styles.css for presentation, build.mjs for dist. Confirm actual dependencies and module responsibilities before accepting this ADR.

Alternatives: single-file static app, modular static app, compiled frontend. Select using measured needs; do not treat the prototype or previous recovery as a mandate. A backend is currently unsupported by product need. Source files should be authoritative and dist generated; inspect existing tracking/deploy policy before changing .gitignore or removing artifacts.

Do not freeze storage keys, schema versions, field names or supported migrations from conversation examples. Document actual code first. Separate the desired external contract from any current leakage of internal state.

## Validation and deployment runbook intake

All repository commands below are pending; inspect package.json and scripts before executing them.

1. Locate the real repository. Read applicable parent/nested AGENTS.md, root brief, README, package.json, lockfile, .gitignore, Netlify configuration, source, tests, build script and archive.
2. Inspect `git status --short`, current branch/HEAD, tracked files and recent log. Review untracked files for data/secrets before staging. Make the requested checkpoint without discarding changes or publishing anything. If Git is absent or identity is missing, report that specifically rather than claiming a checkpoint.
3. Record `node --version`, `npm.cmd --version`; inspect engines/toolchain constraints. Today's available versions are not automatically the project's supported versions.
4. If dependencies need installation, use npm.cmd ci when a valid lockfile exists; otherwise inspect whether npm.cmd install is necessary. Do not mutate a lockfile just to inspect a dependency-free app.
5. Run declared tests, likely `npm.cmd test`; save exact counts and failures. Compare actual tests with the claimed 12 kernel assertions.
6. Inspect build for destructive paths. Preserve any non-generated/user files before cleaning. Run the declared build, likely `npm.cmd run build`. Verify a clean regeneration of the intended output and compare source/output without maintaining two authoritative apps.
7. Serve generated output over HTTP with an available documented static server. Test defaults, all modes, one single quote, both batch modes, visible invalid input, hidden settings, persistence after reload, clipboard fallback textarea, backup round trip, rejected import preserving state, and Job Packet round trip. Check browser console and failed requests. Label manual and automated evidence separately.
8. Verify package build command, script output, HTML asset paths and Netlify publish directory agree. Historic values were `npm run build` and `dist`; these are not yet confirmed. No functions/backend expected.
9. Actual Netlify deployment status, configured runtime, URLs and reload behavior remain unverified. Do not infer them from netlify.toml or deploy during this documentation task.
10. Reconcile all new docs with exact source/test references. Review documentation diff, local links, authority boundaries and stale claims. Record unresolved deviations rather than fixing features in this audit.

Data safeguards: do not clear browser storage, reset quotes, overwrite backups, or replace state during inspection. Use isolated browser storage/test data for import experiments. Preserve malformed or old state before migrations. Do not include personal quote data in commits or published examples.

Archive procedure: identify binary signatures and extract DOCX text without executing content. Compare recovered instructions with current intent. Checkpoint first, then archive superseded documents with provenance and updated links. Rename misleading binary extensions only after confirming content; preserve bytes. Do not make archive texts a competing active specification.

## Prioritized roadmap and next actions

Priority 0 — recover audit access and establish evidence:

- [ ] Obtain the current repository path or restore the requested directory.
- [ ] Read instructions and inspect all requested files and archive.
- [ ] Establish a Git checkpoint before repository changes.
- [ ] Run native tests/build and fresh browser smoke; record evidence.
- [ ] Reconcile intended economics with source, test coverage and labels.
- [ ] Install the coherent documentation system, archive superseded material, and check cross-document consistency.

Priority 1 — correctness and data safety, after this audit:

- [ ] Address verified calculation discrepancies and missing numeric tests first.
- [ ] Strengthen backup/Job Packet validation, supported-version migrations and atomic imports if gaps are confirmed.
- [ ] Automate meaningful browser coverage and reproducible release checks.

Acceptance: malformed/unsupported imports leave prior valid state intact; round trips preserve quotes and batch interpretation; modes preserve results; native build and focused UI checks are reproducible. Final sequencing depends on findings from actual code.

Priority 2 — pricing clarity and daily usability:

- [ ] Clarify batch totals, first/additional/average costs and derived per-unit pricing.
- [ ] Expose hidden values affecting Maker results.
- [ ] Resolve pricing-policy ambiguities before adding controls or export formats.

Priority 3 — optional expansion:

Customer-facing exports and secondary backup files, calibration, catalogs, spool tracking, license amortization, Scheduler integration, and AI/model estimates are candidates, not commitments. Define each milestone and its correctness/data requirements before implementing it. Accounts/cloud sync and commercial packaging remain separate scope decisions.

## Current conclusion

Where we are: product intent and a reported recovery history have been assembled; local Node/npm now work. The actual recovered implementation is unavailable at the supplied path.

What is missing: source/archive inspection, Git checkpoint, native project test/build results, fresh browser evidence, confirmed deployment configuration, and source-reconciled repository documentation.

Next three priorities: (1) locate the repository and checkpoint it; (2) verify calculations, data interchange and the native build/browser baseline; (3) finalize the authoritative knowledge system and prioritize only verified gaps. No features should be added during this audit.
