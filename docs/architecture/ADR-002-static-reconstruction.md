# ADR-002: reconstruct a modular static application

Date: 2026-10-23. Status: accepted for v0.1. Supersedes ADR-001's provisional application choice; immutable evidence preservation remains in force.

## Context and decision

The user authorized rebuilding after Netlify recovery established that later local source was unavailable. The needs are deterministic economics, browser-local work, portable structured data, three visibility modes and straightforward Netlify hosting. None needs a backend, framework or runtime packages.

Select native ES modules with one source entry: index.html plus src/core.js (pure calculations), src/data.js (contracts/migration/storage adapter), src/app.js (DOM and UI state), src/styles.css. Keep strict validation at both computation and interchange boundaries. Never use raw external HTML for quote/history rendering.

Use dependency-free native Node tests for economic/data truth. Keep historical characterization tests separate. Add pinned dev-only Playwright for browser behavior against generated output, with independent fresh contexts and desktop/mobile Chromium coverage. A direct Node test-server child avoids the Windows shell process-tree teardown stall observed in the first attempt.

Build is a guarded copy to dist with generated files ignored. Netlify runs native tests then build, publishes dist, and receives no archive/docs/tests. GitHub Actions additionally installs a browser and runs the full check. Netlify runtime/CI is Node 22; local Windows verification used Node 24 and is not equivalent remote evidence.

## Storage and schema

New persistence uses a versioned backup envelope under a new key. Corrupt/future data pauses autosave and exposes original bytes for recovery. Legacy migration explicitly maps known fields without overwriting the old key. Import validates completely, persists the candidate, then commits in-memory state. Ordinary edits may continue in memory on storage failure with a visible warning. See INTERCHANGE.md for authoritative shapes and limits.

## Alternatives and consequences

Continuing single-file patches would preserve coupling and known defects. A frontend framework could be justified later by UI scale, but adds dependencies and build machinery without solving current economic correctness. IndexedDB could better support large catalogs/inventory; current bounded quote snapshots fit localStorage and portable JSON. Accounts/cloud storage have no immediate requirement.

Tradeoffs: floating-point intermediate costs with explicit cent/order rounding rather than a decimal arithmetic package; test invariants and bounds mitigate common issues but this is an estimate, not an accounting ledger. Local-first is not an offline/PWA installer. Quote histories are bounded and backups are user-managed. Packet fixtures define a new reconstructed boundary; live Scheduler compatibility remains a release gate.

Revisit when measured requirements demand larger records/catalogs, cross-device sync, slicing workloads or complex UI state. Preserve the core truth tests, source authority, versioned data migration and simple hosting when doing so.
