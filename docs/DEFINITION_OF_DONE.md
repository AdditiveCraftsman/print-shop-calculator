# What finished means

Product finish line: a dependable daily quoting tool that converts known slicer inputs into explainable USD order pricing, keeps user work safely, and deploys as static assets on Netlify. “Finished” is a bounded v1 release, not every possible shop-management feature.

## Baseline complete locally

- [x] Editable defaults and Maker/Seller/Operator visibility over one model.
- [x] Correct per-part/whole-batch totals; design once, post per part, overhead per order.
- [x] Explicit material/electric/machine/labor/acquisition/fulfillment/markup/minimum/rounding/fee rules.
- [x] Validated time formats and clear invalid-input behavior.
- [x] Full-order breakdown, batch allocations and hidden-setting diagnostics.
- [x] Save/reopen full quote snapshots; safe rendering of user/imported text.
- [x] Versioned persistence, legacy recovery, clipboard-first backups and atomic rejected imports.
- [x] Versioned Job Packet with committed fixtures and recalculation semantics.
- [x] Native tests, clean build and repeatable desktop/mobile browser checks.
- [x] One source authority, immutable archive, documented scripts/build/publish agreement.
- [x] Independent Linux/Node 22 CI pass on reconstructed implementation commit 7fb8882 (see CURRENT_STATE.md).

Completion evidence and limits belong in CURRENT_STATE.md. A checkbox requires an executed check or inspected source appropriate to the claim. Remote CI and production deployment are separate gates.

## V1 release gates still required

- [ ] User accepts the explicit economic policies in BUSINESS_RULES.md using actual shop examples: one single job, one per-part batch, one plate batch and one delivery/shipping quote.
- [ ] User verifies that a backup of their real workspace can be preserved and restored using a **copy** of data, without losing the original. Synthetic fixtures pass now; real user data is not a test fixture by default.
- [ ] Separate Scheduler produces/consumes an agreed v1 fixture; otherwise release must label Scheduler compatibility experimental.
- [ ] Intended browsers/devices receive a usability check; current automated mobile coverage is Chromium viewport emulation.
- [ ] GitHub checks pass on the release commit (or equivalent documented CI validation).
- [ ] Build is deployed to the intended Netlify site through an explicitly requested release task, with HTTP/assets, reload, headers and data-origin/migration behavior checked. Retain the previous deploy as rollback.
- [ ] No unresolved critical wrong-price, import-loss or initialization defect remains in the release audit.

## Next upgraded milestone after v1

Customer-ready quote formatting was added in v0.2 at the user's request (see FEATURE_STATUS.md); it does not replace the v1 release gates above. Next candidate: calibration driven by measured printer/material data. Define inputs, outputs, numeric examples, import/migration impact and release checks before implementation. Catalogs/spool inventory/license amortization/AI estimates are not bundled into “finish the calculator.”

## Deliberately outside this finish line

Accounts/cloud sync, automatic inventory deduction, purchasing, tax/legal accounting, headless slicing, autonomous STL estimation and full production scheduling. They require separate product decisions. Scheduler timing remains a different module.
