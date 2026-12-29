# Print Shop Calculator — working rules

Read PROJECT_BRIEF.md, docs/CURRENT_STATE.md and docs/ROADMAP.md first. Business rules live in docs/BUSINESS_RULES.md; interchange requirements live in docs/INTERCHANGE.md. Do not duplicate their specifications in other documents.

- Current stage: v0.4.0 in production (multi-part orders, customer quote with deposit, backup files) on the path to v1. Read docs/DEFINITION_OF_DONE.md for the bounded v1 finish line. New work must be authorized by the current task; archived prototype behavior is not an approved requirement.
- Preserve business correctness and static, local-first, simple Netlify deployment. Architecture/tooling remain open to evidence; neither single-file HTML nor the historically reported modular split is mandatory.
- Inspect Git status and checkpoint before meaningful changes. Do not discard user work, force-push, clear browser storage, or modify the live Netlify deployment during recovery.
- Keep recovered files byte-identical; archive contradictory/outdated documents with provenance. Read archive/context/INITIAL_INTAKE.md only as historical context.
- Use source evidence and exact command results. Distinguish inspected source, isolated characterization tests, browser checks, historic claims, intended requirements and future proposals. Never call characterization passes proof of release readiness.
- Run `npm.cmd run check` on Windows (`npm run check` elsewhere) for meaningful application changes: native tests, clean build and browser checks against dist. Recovery tests characterize the archive; core/data/browser tests validate reconstructed behavior. Do not invent remote CI or deployment success.
- Protect backups/quotes and reject unsafe imports atomically. Never commit credentials or private user data. Test destructive/import/reset behavior only in isolated data. Treat dist as generated; src/ and index.html are authoritative.
- Preserve numeric truth tests for design labor once, post labor per part, per-part/whole-batch interpretation, overhead scope, markup/minimum/rounding/fees and data interchange.
- Explain deviations in docs rather than silently changing financial policy. Keep docs aligned with implementation and record remaining gaps.
