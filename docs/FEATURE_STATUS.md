# Feature status — v0.4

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
| Backup file download/upload | Implemented, verified | v0.2. Same validation/atomic import as text; native fixture and browser download/restore/rejection tests |
| Deposit and balance on customer quote | Implemented, verified | v0.3. Percentage of final total; exact-sum native test and browser test; price unchanged |
| Multi-part orders | Implemented, verified | v0.4. Parts list with own rates; order-level pricing; exact-cent split; saved quotes, customer quote lines; native and browser tests |
| Backup schema version 4 + v1/v2/v3 migration | Implemented, verified | Quote profile added; deposit percentage added in version 3; parts lists added in version 4; committed v1–v4 fixtures tested |
| Job Packet import/export | Implemented contract, verified | v1 (single) and v2 (multi-part) fixtures and round trips |
| Separate live Scheduler compatibility | Unverified | Needs agreed real Scheduler export and two-way test |
| Static build and Netlify configuration | Implemented, locally verified | clean dist; tests then build; no backend/functions |
| Automated desktop/mobile browser suite | Implemented | 10 cases at two viewport profiles; Chromium/Edge engine |
| GitHub Actions workflow | Implemented, independently passed | Linux/application Node 22 run 40006638112 succeeded on implementation commit 7fb8882; CI tooling warnings recorded in CURRENT_STATE.md |
| Netlify upgraded deployment | Not performed | Current live site remains the older snapshot |
| Independent customer acceptance | Pending | Required realistic fixtures and usability review in DEFINITION_OF_DONE.md |
| Mobile Safari / Firefox | Not tested | Chromium mobile emulation is not real-device/cross-browser certification |
| Full offline/PWA install | Not implemented | Local-first means browser-local work, not offline cache installation |
| Customer-ready quote (print / save as PDF) | Implemented, verified | v0.2. Business name/contact/terms/validity; final price only, no internal costs; safe text; print-media browser test. No logo or tax. One line per part since v0.4 |
| Explicit per-unit pricing policy | Deferred | Order total is authoritative; no hidden switch |
| Calibration/catalogs/spools/amortization | Deferred | Outside v1 baseline finish line |
| AI/model estimates/slicing/cloud accounts | Deferred | Separate scopes and evidence required |
