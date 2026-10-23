# Current state and recovery history

As of 2026-10-23. Scope: the lost Calculator repository, surviving Netlify deployment, conversation evidence, and new recovery repository. No feature fixes or production changes have been made.

## What exists now

The old path `C:\Users\Carlos\Documents\3d-print-cost-calculator` is absent. The user confirms loss of the drive containing later local Git work. The active recovery checkout is `C:\Users\Carlos\Documents\ChatGPT\Additive Craftsman`. The private remote is https://github.com/AdditiveCraftsman/print-shop-calculator. Recovery commit `83f7b75` was successfully pushed to main after initial checkpoint `e58b014`; this is a new recovery history, not the lost commit graph. Documentation reconciliation follows that first upload.

The complete public HTML was recovered unchanged to [archive/netlify/2026-10-23/index.html](../archive/netlify/2026-10-23/index.html). Provenance and hash are in [archive/README.md](../archive/README.md). It contains inline presentation, calculations, DOM handling and localStorage in one file. Its closing tags are intact. It has no referenced external script or stylesheet.

## Netlify account inspection

Read-only dashboard inspection after the user signed in:

- Project: `print-shop-calculator`; site ID `0caf370e-269f-4b1c-af60-65bb81520d72`.
- [Deploys](https://app.netlify.com/projects/print-shop-calculator/deploys) showed one retained deployment: `69d14cfa678561c286c839ac`.
- Published April 4, 2026; dashboard displayed 1:40 PM. Treat that as dashboard display time, not a verified conversion to the user's timezone.
- Deployment method: Netlify Drop. File browser showed exactly one file, `index.html`, 29.8 KB (30,508 bytes downloaded).
- [Deploy detail](https://app.netlify.com/projects/print-shop-calculator/deploys/69d14cfa678561c286c839ac) showed initialization/build/deploy/cleanup skipped, post-processing complete.
- [Developer settings](https://app.netlify.com/projects/print-shop-calculator/configuration/developer-settings) said `Current repository: Not linked`.
- The same page displayed automatic deploy deletion after 90 days. That does not prove older calculator deploys ever existed or were deleted. Only one retained deploy was visible.
- No project settings, Git linkage, deploy lock, publishing controls or production files were changed.

GitHub repository search `user:AdditiveCraftsman calculator` returned only the newly created private recovery repository. This is a scoped search, not proof that no differently named repository, other account, backup or detached commit exists.

## Historical sequence and evidence confidence

| Phase | Evidence | Confidence/limit |
| --- | --- | --- |
| Single-file prototype and repeated patches | Current recovered HTML plus conversation | Source confirms the single-file design and an overgrown batch rounding expression |
| Broken/truncated local prototype | Historic report of a 1,052-line file ending mid-expression | That specific file is unavailable; recovered Netlify file is complete |
| Modular recovery | Historic report of core.js/app.js/styles.css, tests, build.mjs and dist | Files unavailable; cannot verify behavior or parity |
| Instruction recovery | Historic report that DOCX payloads became real Markdown, originals archived | Neither corrected files nor originals recovered |
| Prior tests | Historic 12 kernel assertions and later 8 browser smokes | Not today's tests; no original test files available |
| Native shell issue | User report of npm.ps1 policy rejection | Today node/npm.cmd work; execution policy untouched |
| Drive loss and reconstruction | User's current explanation | Later work may need reconstruction from requirements/history |
| Public deployment recovery | Download, hash, native tests and local browser checks | Direct evidence of surviving deployment |

The earlier assistant's “one validation step away” readiness assessment is superseded. We now have a different surviving artifact, known behavior gaps, and no later repository to validate.

## Actual validation this session

Environment: Node v24.20.0; npm.cmd 11.19.0; Git 2.56.0.windows.2. The newly selected Node >=22 floor is for recovery tooling, not a claim about the lost repository.

`npm.cmd test`: **20 tests, 20 passed, 0 failed**, native Windows shell. Includes byte integrity, JavaScript syntax, isolated initialization, mode-invariant calculation, costs, batch scaling, labor, fulfillment, minimum and fee sequencing. Several tests intentionally characterize known defects; their passing does not approve those defects. Test harness injects an observation hook into an in-memory script copy and stubs DOM/localStorage. The archived bytes are never modified. These are not browser tests or the historic kernel assertions.

`npm.cmd run preview:recovered`: started native HTTP server on 127.0.0.1:8766. HTTP readiness returned 200. This serves only the archived page, not repository metadata. It is not a production build.

Fresh browser checks against that local preview:

| Check | Observation |
| --- | --- |
| Initialization/default quote | 200 W, 20/kg, 100 g, 8% waste, 2 h; customer price $17.00 |
| Maker | Advanced fields hidden, quote remains $17.00 |
| Seller | Pricing/fulfillment fields visible, quote remains $17.00 |
| Operator | Quote/history/backup/test areas visible, quote remains $17.00 |
| Per-part quantity 3 | Customer total $41.00, base $27.38, filament 324 g |
| Whole-batch quantity 3 | Customer total $29.00, base $18.85, filament 108 g |
| Known time gap | `15h6m` zeroed machine/electricity without a time warning; total dropped to $27.00 |
| Reload | Quantity, batch mode, time input and quote persisted |
| Browser warning/error log | No captured warning/error entries at the time checked |

These are manual checks performed through browser automation, not a committed end-to-end suite. Clipboard writes, backup file import/download, corrupt storage handling, reset, quote saving, customer summary, responsive/mobile layout and actual redeployment were not exercised. Public origin browser storage was not changed; local preview used test inputs.

No `npm run build` was run: the lost build script/package were not recovered, and this recovery package has no production build command. No dependencies were installed. No production-ready release is claimed.

## Findings and next gate

Verified deviations: suffixed/invalid time becomes zero; fixed overhead is per-part in one batch interpretation and per-order in the other; per-input cost lines do not reconcile directly to batch totals. The prototype has raw, unversioned download-first backup, shallow state import, no schema migrations, no Job Packet, no external acquisition and no calibration. Source inspection also shows imported quote createdAt/batchMode/qty interpolated into history innerHTML without escaping or schema validation; use safe DOM rendering and validated imports in reconstruction. This import risk was inspected, not exercised against browser data.

The current knowledge system separates those facts from desired behavior. [FEATURE_STATUS.md](FEATURE_STATUS.md) maps requirements to evidence. [ROADMAP.md](ROADMAP.md) prioritizes the rebuild gate. Do not keep searching Netlify's currently visible single deploy as if it contained missing modular sources; further recovery requires another artifact or account/source.
