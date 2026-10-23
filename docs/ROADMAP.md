# Roadmap and next actions

The reconstructed baseline is v0.1, ready for review and release qualification. [DEFINITION_OF_DONE.md](DEFINITION_OF_DONE.md) is the bounded v1 finish line. Future feature ideas are not release blockers unless explicitly included there.

## Completed reconstruction

- Preserved recovery checkpoint, immutable deployed HTML and historical audit.
- Selected modular static JS, implemented corrected economics and a responsive accessible form.
- Added full-order costs, explicit overhead/acquisition policies, time validation and hidden-setting diagnostics.
- Added full quote snapshots, versioned safe persistence/backup, legacy migration and Job Packet v1.
- Added native truth/data tests, browser suite against clean generated assets, Netlify config and CI workflow.
- Reconciled active knowledge documents; pre-reconstruction versions archived.
- Backed up implementation commit 7fb8882; independent GitHub Linux/Node 22 full check passed. Nonblocking action-version warnings are a tooling maintenance item.

## Priority 1 — qualify the real shop workflow

Use four user-approved jobs: single part, repeated parts, whole plate, delivery/shipping. Compare slicer data, costs and target prices with explicit arithmetic. Review overhead, markup/minimum/rounding/fees and acquisition allocation. Resolve any wrong-price defect before visual refinements. Preserve a real backup copy for user-controlled restore acceptance.

Acceptance: the user can explain every charge and reproduce the order price; no hidden mode-dependent change; no lost input/quote on backup/reload. Synthetic fixtures currently pass but cannot replace this acceptance.

## Priority 2 — qualify interoperability and release

Exchange an agreed packet with the actual Scheduler or label that boundary experimental. Run intended devices/browsers, remote CI and an explicitly requested Netlify release with rollback/data migration checks. The existing live site must not be changed as a side effect of local reconstruction.

Acceptance: all v1 release gates in DEFINITION_OF_DONE.md checked with evidence. This is what finished means for the usable calculator.

## Priority 3 — choose one upgraded slice

After v1 acceptance, choose either a customer-ready quote/export workflow or measurement-backed calibration. Define a small success criterion first. Catalogs, spool tracking and license amortization follow demonstrated daily-use need. AI-assisted model estimates/headless slicing need a separate accuracy/input contract. Accounts and cloud sync require explicit justification.

Do not rebuild the whole application to add an isolated capability. Revisit the ADR only if new evidence warrants it.
