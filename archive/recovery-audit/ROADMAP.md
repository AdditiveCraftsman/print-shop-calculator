# Prioritized roadmap and next actions

This is a recovery-to-rebuild sequence, not a promise to ship every historic idea. The charter owns scope; FEATURE_STATUS.md establishes actual implementation.

## P0 — preserve and finish evidence recovery

- [x] Confirm old repository path is absent and tools available.
- [x] Preserve initial conversation context and create Git checkpoint before changes.
- [x] Recover public deployed HTML unchanged, with byte count/hash.
- [x] Inspect signed-in Netlify history and repository linkage: one retained Drop deployment, one HTML file, no Git link.
- [x] Search personal GitHub for calculator repositories: only the new recovery repository returned.
- [x] Create private AdditiveCraftsman/print-shop-calculator repository.
- [x] Run native characterization tests and local browser checks; document defects separately from intended behavior.
- [x] Establish charter, business/interchange rules, status matrix, ADR, runbook and this roadmap.
- [x] Push recovery commit 83f7b75 to GitHub main (initial upload succeeded); verify final documentation revision separately.
- [x] Reconcile docs with recovered source and check local links; final revision preserves archive hash.

Further artifacts to preserve **if available**, without making them indefinite blockers: the user's accessible single-file HTML for hash/diff comparison; prior downloaded backups; copies on other devices; any separate Scheduler packet examples; exported documents. The retained deployment does not contain the later core/app/styles recovery. Do not claim that loss has been reversed.

Acceptance: immutable recovered code, provenance, off-device backup, reproducible tests and a knowledge system that clearly separates facts/history/intent. No live site changes.

## P1 — reconstruct the smallest correct baseline

1. Resolve the explicit financial policies: per-order overhead, fee/rounding sequence and currency precision, acquisition allocation, first/additional meaning for whole-batch, invalid input limits. Use the documented working rules where sufficient; ask only for decisions that materially change the customer's price.
2. Choose and record the application architecture based on known needs. Modular static JavaScript is the leading candidate; neither a rewrite for fashion nor a return to single-file patches is required.
3. Implement pure calculation rules with numeric truth tests, then the UI/persistence adapter and static production path. Incorporate existing useful presets, summary/history and field semantics without preserving known defects.

Acceptance: design once/post per part, correct batch totals, explicit overhead, suffixed/invalid time behavior, clear pricing/fee pipeline, mode invariance, native tests/build and fresh browser evidence. A supported release must be labeled as reconstructed, not recovered original source.

## P2 — safe portability and operational clarity

- Versioned clipboard-first backup with editable JSON textarea and atomic validation/migrations, including documented legacy raw-state import.
- Versioned Scheduler Job Packet based on agreed external fixtures; preserve batch semantics and workspace pricing provenance.
- Clear batch totals and cost allocation; show hidden Maker-affecting settings, avoid misleading per-input breakdown lines.
- Meaningful automated browser smoke and repeatable local/Netlify release verification.

Data loss or wrong-price findings move ahead of polish. Safe import and calculation tests should be developed with the baseline, even if the full interchange surface follows it.

## P3 — user-facing and optional expansion

Customer quote/export formatting, secondary backup files and calibration are candidate slices after the baseline. Catalogs, spool inventory, license amortization, AI/model estimates/headless slicing, full Scheduler integration and cloud accounts need separately scoped milestones. None is required to finish evidence recovery.

## Immediate next three priorities

1. Resolve remaining economic policy questions and select the smallest rebuild architecture using the audit.
2. Reconstruct and validate core pricing, time inputs and clear batch/overhead behavior.
3. Add safe versioned data portability and reproducible browser/build/deploy checks before catalogs, AI or operational extras.
