# Current state — reconstructed baseline v0.1

Date: 2026-10-23. The user authorized reconstruction and a build audit after recovery. This is new source reconstructed from surviving behavior and requirements, **not the lost original modular repository**. No live Netlify settings/deployment were changed.

## Source and architecture

| Path | Responsibility |
| --- | --- |
| index.html | Accessible page structure and application entry |
| src/core.js | Validated pure inputs, time parsing, economics, rounding and presets |
| src/data.js | Schema v1 backup/packets, legacy migration, injected storage adapter |
| src/app.js | DOM controls, visibility, safe text rendering, memory/persistence feedback |
| src/styles.css | Responsive desktop/mobile layout |
| scripts/build.mjs | Guarded clean generation of dist |
| scripts/serve.mjs | Restricted development/production preview server |
| scripts/test-browser.mjs / playwright.config.mjs | Isolated browser validation with explicit server lifetime |
| tests/core.test.mjs / data.test.mjs | Corrected business/data truth tests |
| tests/recovered.test.mjs | Immutable prototype characterization/integrity |
| tests/browser/calculator.spec.mjs | Desktop and mobile application workflows |

The application has no runtime packages, backend, account system or network dependency after its assets load. Playwright is dev-only. Netlify publishes only generated dist. See ADR-002 for why this architecture was selected.

## Corrected versus recovered behavior

Fixed overhead now applies once per order in either batch mode. Material/electricity/machine rows show order totals. Suffixed time parses; invalid input blocks quoting/saving instead of becoming zero. Whole-batch allocations are explicitly not marginal costs. Acquisition has order/spread/ignore modes with one charge. Monetary order prices use whole cents at minimum. Maker diagnostics expose hidden business settings.

New full quote snapshots can reopen inputs/settings. Backup v1 validates nested records and rejects unsupported versions. Failed imports leave current state unchanged; corrupt stored data remains intact with autosave paused. Legacy keys are not overwritten. Imported user/history text is rendered safely through DOM text/value APIs. Clipboard-denied workflows retain visible copyable text.

## Validation evidence

Local environment: Windows, Node 24.20.0, npm 11.19.0. The intended production/CI runtime is Node 22; its execution is not inferred from local results.

Native tests: **60 passing, 0 failing** — 20 historical archive tests, 20 reconstructed economic tests and 20 reconstructed data tests. Includes numeric batch/labor/fee invariants, acquisition allocation reconciliation, maximal backup round-trip capacity, invalid/future data, safe legacy preservation and failed persistence. Archived defects are asserted only in the historical suite.

Clean build: `npm.cmd run build` succeeded and emitted dist/index.html plus four src files. Browser suite targets these generated assets, not source-served substitutes.

Browser coverage: 10 workflows on desktop 1280×900 and mobile 390×844, using installed Microsoft Edge through Playwright in isolated contexts. Cases cover defaults/modes/diagnostics, both batch interpretations, overhead/full-order rows, valid/invalid time, summary clipboard fallback, quote reopening/text safety, backup round trip/rejection, packet recalculation, corrupt storage, legacy preservation, reload and viewport fit. Every case asserts no captured page error or console error. Successful clipboard writes, real mobile devices/Safari/Firefox and the external live Scheduler are not established by these cases.

The first browser-run attempt completed every case but stalled in server teardown and was stopped; the runner was replaced with directly owned Node child lifetime management. Final full-check completion and remote CI status must be recorded in the audit outcome below, not assumed from printed case passes.

## Audit findings and limits

No known unresolved wrong-price/data-loss defect in the tested baseline. This is bounded evidence, not proof over every possible input or payment processor rounding convention. The configured input/history bounds, cent policy and legacy policy deviations are documented in BUSINESS_RULES.md/INTERCHANGE.md.

Remaining release work: user shop acceptance, real backup-copy restore acceptance, actual Scheduler fixture exchange, intended-device review, remote CI and a separately requested Netlify deployment/verification. DEFINITION_OF_DONE.md names these gates. Secondary file backup, branded quotes, calibration/catalogs/spools/amortization/AI and cloud accounts are deferred.

## History and provenance

The user lost the later local Git drive. The absent original path was C:\Users\Carlos\Documents\3d-print-cost-calculator. Recovery checkout: C:\Users\Carlos\Documents\ChatGPT\Additive Craftsman; private remote: https://github.com/AdditiveCraftsman/print-shop-calculator. Clean recovery commit 406e848 is the pre-reconstruction checkpoint.

Signed-in Netlify inspection found one retained Drop deploy, 69d14cfa678561c286c839ac (April 4, 2026), exactly index.html, no linked Git repository. The public 30,508-byte file is immutable under archive/netlify/2026-10-23. Lost core/app/styles/tests/build files and DOCX originals were never recovered. Historical claims of 12 kernel assertions/8 smokes are separate from current tests.

The full pre-reconstruction audit is archived under archive/recovery-audit; the earlier conversation intake is under archive/context. Active docs supersede them. No archive file should be treated as a competing current specification.

## Final audit outcome

`npm.cmd run check` exited 0: 60 native tests passed, clean production build passed, and all 20 browser cases passed in 20.1 seconds. The corrected runner shut down cleanly. Three committed interchange fixtures validated; all five built assets matched source bytes; 15 local links across 13 active Markdown documents resolved; the archived Netlify SHA-256 remains unchanged. Source/docs were reconciled with current module behavior.

Implementation commit `7fb8882f5788535b558d1a4eced2170174dabeda` was pushed and local/remote SHAs matched. [GitHub Actions run 40006638112](https://github.com/AdditiveCraftsman/print-shop-calculator/actions/runs/40006638112) independently completed successfully on Linux with application Node 22 in 57 seconds, including npm ci, Chromium installation and the full check. This verifies the reconstructed code beyond local Windows. The hosted runner reported a nonblocking Node 20 action-runtime deprecation warning for checkout/setup-node v4 (forced to Node 24) and an ubuntu-latest image migration notice; these concern CI tooling, not the selected application Node 22. Update action major versions during the next tooling maintenance slice. Upgraded Netlify deployment remains unperformed. A final documentation-only commit records this observed result.

## v0.2 additions — 2026-12-08

User-requested slice: backup file download/upload and a customer-ready quote. Scope and docs otherwise unchanged at the user's request.

- Backup envelope version 2 adds the workspace quote profile; version 1 migrates explicitly (INTERCHANGE.md). New fixture examples/backup-v2.json.
- Operator gains Download backup file and Import backup file, sharing the existing validated, atomic import path.
- Seller/Operator gain section 06 · Customer quote. The Customer quote button opens a preview built only from text nodes and the final order price; print styles hide everything else so the browser's Save as PDF produces a clean one-page quote. Invalid quote details block saving like any other invalid input.

Validation (Linux, Node 22.23.5, Playwright Chromium headless shell): `npm run check` exited 0 — 67 native tests (7 new), clean build, 28 browser cases (4 new workflows × desktop/mobile). Printed output was inspected as a generated PDF. Real printers, Safari/Firefox and real-device printing were not tested.

### v0.2 release — 2026-12-08

- GitHub Actions run 47974526635 passed on commit 377c271 (Linux, Node 22, full check, 58 s).
- User-requested production deploy to the existing Netlify site `print-shop-calculator` (same origin, so browser data and the legacy migration path are preserved): deploy `6b1771a08a310550f6298f67`, built by Netlify with `npm test && npm run build`.
- Live checks: HTTP 200; CSP, nosniff and referrer headers served; all four `src/` assets byte-identical to dist; index.html identical except a Netlify-injected HTML comment. Live Chromium run at 1280 and 390 px: default $17.00 price, customer quote, reload persistence and backup download worked with zero page or console errors.
- Previous production deploy `69d14cfa678561c286c839ac` (April 2026 prototype) is still listed as ready, but Netlify reports its retention date as 2026-07-04, so rollback to it is not guaranteed. The archived copy in archive/netlify remains the authoritative fallback; this v0.2 deploy is the rollback point for future releases.

## Quote verification guide locked by tests — 2026-12-12

docs/QUOTE_VERIFICATION_GUIDE.md (added by the user) was checked against the calculator: all four quotes and their variations match to the cent. Its answer key now runs as tests: tests/guide.test.mjs (5 native tests, exact and displayed values) and a browser test that follows the guide's click path on desktop and mobile. A deliberate break in post-processing math made two guide tests fail, confirming they catch pricing regressions. README screenshot retaken to include the full cost breakdown. These are practice rates; the v1 gate of four real jobs with real shop rates is still open.

## v0.3 deposit on customer quotes — 2026-12-25

Requested by the user. Section 06 gains a deposit percentage (0 = none); the customer quote prints the deposit and balance in dollars. Prices are unchanged. Backup version 3 carries the setting, and version 2 browser data migrates without losing quote details (tested by loading v0.2 data into the new build). `npm run check`: 76 native tests and 34 browser cases pass.

### v0.3 release — 2026-12-26

- GitHub Actions run 51735073347 passed on commit 01e83eb. Production deploy `6b2f4fd4e03ade804c89ea3f` to the existing Netlify site, same origin.
- Live checks: security headers served; all four `src/` assets byte-identical to dist. Chromium at 1280 and 390 px: version 2 browser data upgraded with quote details kept and no warning, 50% deposit printed $8.50 + $8.50 on the $17.00 default job, setting survived reload, zero page or console errors.
- Rollback point: v0.2 deploy `6b1771a08a310550f6298f67`. v0.2 cannot read data saved by v0.3; it would pause autosave and leave that data untouched.

## v0.3.1 author credit — 2026-12-26

Requested by the user for portfolio use: footer credit, page title/description/author metadata, desktop header byline (hidden at 700 px and below), and an optional generator credit on exported files (INTERCHANGE.md). The customer quote and copied summary carry no author credit; while a quote prints, the page title becomes the quote number so the browser's print header and PDF name stay unbranded. src/core.js is unchanged. `npm run check`: 79 native tests and 36 browser cases pass.

Release: production deploy `6b2f58d36cc70b6648126634`, GitHub Actions run 51906657207 passed. Live checks: saved quote reopened at its original price; v1, v2, v3 and credited backups and old, Scheduler and credited Job Packets all imported. Rollback point: v0.3.0 deploy `6b2f4fd4e03ade804c89ea3f`.

## v0.4.0 multi-part orders — 2026-12-29

Completes pull request 1. Its pricing foundation was reviewed and kept; the order-level markup/minimum/rounding/fee code is now one function shared with single jobs instead of a copy, errors name the part, and the limit is 50 parts. Added: parts list interface, saved-quote snapshots, backup version 4 with migration, Job Packet version 2, customer-quote lines and docs.

Validation: `npm run check` passes with 90 native tests and 42 browser cases. 200,000 random single jobs gave identical results in the previous and new src/core.js. The acceptance order was confirmed with independent exact arithmetic ($160 at 31:44; $161 at a rounded 32 hours).

Release: deployed at the user's request after the merge, Netlify deploy `6b34387ec4d9410a7f2b7bd1` from commit e3a7642 (GitHub Actions passed). Live checks at 1280 and 390 px: assets match dist, security headers served, version 3 browser data and its saved quote upgraded at the same price, acceptance order $160 saved, reloaded and reopened with exact part amounts, zero console errors. Rollback point: v0.3.1 deploy `6b2f58d36cc70b6648126634`; it cannot read data saved by v0.4.0, so a rollback also needs a version 3 backup.
