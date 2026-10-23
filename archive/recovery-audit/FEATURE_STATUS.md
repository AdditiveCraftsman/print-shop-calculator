# Feature/status matrix

Audit date: 2026-10-23. “Recovered” means present in the archived deployed index.html, not in the missing modular repository. Test references are the new tests/recovered.test.mjs; browser observations are in CURRENT_STATE.md. No feature fixes have been made.

| Capability | Recovered status | Evidence / gap |
| --- | --- | --- |
| Defaults initialize | Implemented, verified | defaults line 380; native harness and browser default $17 quote |
| Maker/Seller/Operator | Implemented, verified | renderModes line 625; all modes preserve price in browser and native calculation |
| Material/electricity/machine | Implemented, verified | calc line 511; numeric tests |
| Design once/post per part | Implemented, verified | labor and batch paths; quantity-3 test |
| Complexity | Implemented | Multiplies both labor types; numeric test |
| Per-part/whole-batch | Implemented, verified with caveats | Numeric tests and browser quantity 3; overhead/display deviations below |
| Fixed overhead | Deviates from intended per-order default | Per-part repeats q times; whole-batch once; characterization test |
| Fulfillment | Implemented, source/numeric tests | Packaging, label, miles, delivery time/rate, tolls/parking; editable presets at line 484 |
| Markup/minimum/rounding | Implemented, with hidden policy branch | Order minimum; upward net rounding; batchUnitRoundingMode referenced but no selector/default |
| Payment fee gross-up | Implemented, numeric tests | Percent+fixed; customer price rounded after gross-up; fee from final price |
| Batch totals/per-unit/first/additional/average | Partial | UI shows these; per-input breakdown rows do not reconcile to batch total; whole-batch first/additional definition needs clarity |
| Decimal/H:MM time | Implemented loosely | H:MM minutes silently clamped; numeric tests |
| Suffixed time/parsed preview/visible errors | Missing | `15h6m` becomes zero; native and browser confirmation |
| External design/file acquisition | Missing | No field/calculation/allocation/notes contract in recovered file |
| Hidden Maker-affecting diagnostics | Partial | Breakdown shows some charges; no complete diagnostics/reset policy |
| Basic quote summaries/history | Implemented in source, browser save not exercised | saveQuote line 771, history line 686; up to 100 summaries, no full input snapshots |
| Human-readable summary copy | Implemented in source, not exercised | Clipboard/alert; distinct from backup JSON |
| Local persistence | Implemented, basic reload verified | Flat localStorage; no verified migrations/version validation |
| Raw file backup/import | Implemented in source, not exercised | Download/file-picker only; shallow merge and weak failure safety |
| Versioned validated backup/migrations | Missing | Storage key suffix does not constitute a schema |
| Clipboard JSON/textarea backup | Missing | Not equivalent to human summary copy |
| Scheduler Job Packet import/export | Missing | Historical claim belongs to unavailable modular recovery |
| Actual Scheduler integration | Not demonstrated | Needs independent agreed fixtures and source |
| Customer quote/export formatting | Partial human summary only | Full customer-facing quote formatting is future scope |
| Explicit per-unit pricing policy selector | Missing | Undocumented state branch exists without control |
| Calibration | Missing, deferred candidate | No UI/model |
| Catalogs/spool/license amortization | Deferred, absent | No recovered implementation |
| AI/model estimates/headless slicing | Deferred, absent | Not a baseline recovery dependency |
| “Test mode” UI | Diagnostics only | renderTests line 698 formats current values; it runs no assertions |
| Automated recovery tests | Implemented now | 20 native characterization/integrity tests; distinct from historic test suite |
| Automated browser suite | Missing | Manual browser checks performed through automation, not a committed repeatable suite |
| Static hosted app | Verified surviving deploy | Netlify Drop, exactly index.html |
| Reproducible production build/config | Not recovered | No original package.json/build.mjs/netlify.toml; current package is recovery-only |
| Later src/core.js, app.js, styles.css | Historically reported; unavailable | Do not mark as recovered or verified |

Historic classification “implemented: acquisition, packet, suffixed time, versioned backup” applies only to the unlocated later recovery. It must not be copied into this surviving artifact's status.
