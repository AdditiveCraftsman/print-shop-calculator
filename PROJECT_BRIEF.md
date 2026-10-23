# Print Shop Calculator — authoritative product charter

## Mission

Convert slicer material/time estimates into realistic production costs, order prices and per-unit prices for 3D printing. Support daily quoting and future interchange with a separate production Scheduler.

The authoritative product name is **Print Shop Calculator**. The recovered interface calls itself “3D Print Cost Calculator”; preserve that title in the immutable archive. This charter supersedes historical briefs and the archived intake as the current scope authority. Actual recovered implementation status is in docs/CURRENT_STATE.md, not implied by requirements below.

## Current stage

The user authorized reconstruction after evidence recovery. Reconstructed v0.1 now implements the local-first baseline and is under release qualification. The original later repository remains lost; new src/ is a reconstruction, not recovered original code. The archived Netlify snapshot stays byte-identical. The current task does not replace or reconfigure the live Netlify site.

## Required direction

- Local-first, static, Netlify-compatible, useful on desktop and mobile, without required accounts/backend.
- One economic model with Maker/Seller/Operator UI complexity modes. Switching modes changes visibility only. Hidden quote-affecting values must be discoverable.
- Per-part and whole-batch/plate inputs, clear quantity and totals. Design labor once per order, post-processing per part.
- Separate material, electricity, machine, labor, overhead, fulfillment, external design/file acquisition, markup, minimum, rounding and payment processing fees. Intended rules and policy questions: docs/BUSINESS_RULES.md.
- Versioned safe local persistence, portable backups and Scheduler Job Packet interchange. Clipboard JSON plus editable textarea is primary; file import/download is secondary. Intended contracts and actual missing behavior: docs/INTERCHANGE.md.
- Calculator owns economics; Scheduler owns printer assignment, sequencing and timing. Neither should depend on the other's private state.

## Architecture freedom

Select the smallest architecture that protects economics, data portability, maintainability and deployment simplicity. Programming language, framework, storage mechanism and file layout are not prescribed. The single-file prototype and incremental patches are historical evidence. The reported core/app/styles split is a candidate, not a binding decision. Change architecture only to solve a concrete need, with an ADR and migration/verification plan.

## Release acceptance

The concrete checklist is [docs/DEFINITION_OF_DONE.md](docs/DEFINITION_OF_DONE.md). Before a v1 release: authoritative numeric tests; actual native test/build and browser results; user acceptance on real shop cases; safe backup/packet and migration behavior; intended-device review; CI; documented build/publish agreement and deployed reload verification. Preserve valid user data. Local passing tests alone do not establish production acceptance or actual Scheduler compatibility.

## Deferred directions

Printer/material catalogs, spool tracking, calibration, commercial-file/license amortization, customer quote exports, AI-assisted STL/model estimates, repository/model ingestion, headless slicing, full Scheduler integration, accounts/cloud sync and commercial packaging are possible later milestones. Their order and architecture are not committed. Existing basic saved quote summaries are separate from a full customer quote system.

## Documentation authority

README: navigation and commands. This charter: scope. BUSINESS_RULES: intended economics and deviations. INTERCHANGE: external contracts. CURRENT_STATE and FEATURE_STATUS: evidence and gaps. Architecture ADRs: decisions and alternatives. RUNBOOK: operating procedure. ROADMAP: sequence and acceptance criteria. Archive: provenance only. When source disagrees with intent, record the discrepancy; do not silently change either into the other.
