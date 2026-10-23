# Feature status — reconstructed v0.1

Audit date: 2026-10-23. Current source lives in src/; the archive is historical evidence. Passing original characterization tests does not approve prototype defects.

| Capability | Current status | Evidence / limit |
| --- | --- | --- |
| Defaults and three UI modes | Implemented, verified | Native defaults/mode invariance and browser desktop/mobile tests |
| Material/electricity/machine | Implemented, verified | Full-order numeric costs in core and UI |
| Time formats and visible invalid inputs | Implemented, verified | Decimal, H:MM, h/m suffixes; invalid input blocks quote/save/export |
| Per-part/whole-batch semantics | Implemented, verified | Native numeric tests; browser q=3 totals/reload |
| Design once/post per part/complexity | Implemented, verified | Explicit pure-core tests |
| Fixed overhead per order | Implemented, verified | Corrected in both input interpretations |
| Fulfillment and presets | Implemented | Numeric tests and form controls; preset assignment tested natively |
| Markup/minimum/rounding/payment fees | Implemented, verified | Order policy, whole cents, gross-up and numeric invariants |
| External acquisition and notes | Implemented, verified | Order/spread/ignore, round-trip data tests |
| Batch breakdown/allocation | Implemented, verified | Full-order lines; first/additional allocated production reconcile |
| Hidden Maker-affecting values | Implemented | Diagnostics visible in all modes; browser checks |
| Quote save/reopen | Implemented, verified | Full snapshot; latest 100; safe text rendering in browser |
| Summary copy and fallback | Implemented, verified | Textarea survives denied clipboard; not a branded customer quote |
| Versioned persistence | Implemented, verified | Schema v1, reload, corrupt/future data preservation |
| Legacy migration | Implemented, verified | Explicit mapping; old storage untouched; summaries retained |
| Clipboard JSON backup/import | Implemented, verified | Deep validation, atomic failure, full round trip, text fallback |
| Secondary file backup workflow | Deferred | Not required for the clipboard-first baseline |
| Job Packet import/export | Implemented contract, verified | v1 fixtures and round trips |
| Separate live Scheduler compatibility | Unverified | Needs agreed real Scheduler export and two-way test |
| Static build and Netlify configuration | Implemented, locally verified | clean dist; tests then build; no backend/functions |
| Automated desktop/mobile browser suite | Implemented | 10 cases at two viewport profiles; Chromium/Edge engine |
| GitHub Actions workflow | Implemented, independently passed | Linux/application Node 22 run 40006638112 succeeded on implementation commit 7fb8882; CI tooling warnings recorded in CURRENT_STATE.md |
| Netlify upgraded deployment | Not performed | Current live site remains the older snapshot |
| Independent customer acceptance | Pending | Required realistic fixtures and usability review in DEFINITION_OF_DONE.md |
| Mobile Safari / Firefox | Not tested | Chromium mobile emulation is not real-device/cross-browser certification |
| Full offline/PWA install | Not implemented | Local-first means browser-local work, not offline cache installation |
| Customer-ready PDF/branded quote | Future milestone | Human-readable copy summary only |
| Explicit per-unit pricing policy | Deferred | Order total is authoritative; no hidden switch |
| Calibration/catalogs/spools/amortization | Deferred | Outside v1 baseline finish line |
| AI/model estimates/slicing/cloud accounts | Deferred | Separate scopes and evidence required |
