# Print Shop Calculator — authoritative product charter

## Mission

Convert slicer material/time estimates into realistic production costs, order prices and per-unit prices for 3D printing. Support daily quoting and future interchange with a separate production Scheduler.

The authoritative product name is **Print Shop Calculator**. The recovered interface calls itself “3D Print Cost Calculator”; preserve that title in the immutable archive. This charter supersedes historical briefs and the archived intake as the current scope authority. Actual recovered implementation status is in docs/CURRENT_STATE.md, not implied by requirements below.

## Current stage

Recover the work lost with the user's drive. A complete public Netlify single-file deployment has been recovered; the later local modular repository described in chat has not. Preserve and audit surviving evidence before choosing a rebuild. No product feature changes or live deployment changes are part of the current recovery deliverable.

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

Before a rebuilt release: authoritative numeric tests; actual native test/build results; fresh browser initialization and mode invariance; single and both batch interpretations; visible invalid input; safe backup and packet round trips; reload persistence; documented build/publish agreement and deployed reload verification. Preserve valid user data and supported migrations. The recovered snapshot is not an accepted release simply because it parses or characterization tests pass.

## Deferred directions

Printer/material catalogs, spool tracking, calibration, commercial-file/license amortization, customer quote exports, AI-assisted STL/model estimates, repository/model ingestion, headless slicing, full Scheduler integration, accounts/cloud sync and commercial packaging are possible later milestones. Their order and architecture are not committed. Existing basic saved quote summaries are separate from a full customer quote system.

## Documentation authority

README: navigation and commands. This charter: scope. BUSINESS_RULES: intended economics and deviations. INTERCHANGE: external contracts. CURRENT_STATE and FEATURE_STATUS: evidence and gaps. Architecture ADRs: decisions and alternatives. RUNBOOK: operating procedure. ROADMAP: sequence and acceptance criteria. Archive: provenance only. When source disagrees with intent, record the discrepancy; do not silently change either into the other.
