# State, backup and Scheduler interchange

This document separates recovered data behavior from desired external contracts. No versioned interchange implementation has been recovered.

## Actual prototype persistence

At archived index.html line 378 the localStorage key is `print_cost_single_file_v3`. The suffix v3 is a key name, **not** a validated schema version. State is a flat object containing defaults, user field values, uiMode and quotes. UI captures most values as strings; defaults initially use numbers. Modes are `simple` (Maker), `normal` (Seller), `expert` (Operator).

`loadState` shallow-merges parsed storage over defaults and catches invalid JSON by using defaults. `render` immediately writes state. There is no supported-version check, deep validation, migration registry, or corrupt-state preservation. Unavailable/quota-limited localStorage is not handled in saveState. Valid user data must be backed up before any new migration or origin change.

Saved quote summaries contain createdAt (locale string), customerPays, netTarget, unitCustomerPays, qty, batchMode and jobName. Up to 100 summaries are retained. They do not contain a full job/settings snapshot, and thus do not support faithful job reload/recalculation by themselves. Browser storage at a Netlify domain and at localhost are different; recovery of hosted HTML does not recover browser-local quotes/settings.

## Actual prototype backup

At archived lines 791–815: export creates a Blob/download named `print-cost-backup.json` of raw state. Import reads a selected JSON file and performs `{ ...defaults, ...JSON.parse(text) }`, assigns it, then syncs/renders. There is no version envelope, type tag, clipboard backup, editable textarea, schema validation or migration. A later rendering failure can occur after state replacement; a catch alert does not make the operation atomic. History rendering also interpolates imported createdAt/batchMode/qty directly into innerHTML; jobName alone is escaped. Reconstruction must combine validation with safe DOM output. Do not use this import on valuable data as a validation test.

Summary-copy uses clipboard with alert fallback; it is a human-readable quote, **not backup JSON**. Do not count it as clipboard backup support.

## Required backup contract for reconstruction

- Explicit schema type/version; settings, current job and saved quotes retained.
- Clipboard-first JSON and editable visible textarea; pasted import. File paths secondary.
- Parse and deeply validate the complete candidate before assignment or persistence.
- Reject malformed, incompatible, unsupported-future or invalid nested data without changing prior valid state.
- Versioned, tested migrations for supported older versions; legacy raw prototype import is a distinct migration requiring fixtures and documented field mapping.
- Round trip reproduces quote economics and batch interpretation. Preserve acquisition notes/license data when implemented.
- Preserve old raw data before changing storage keys or normalizing it; never silently overwrite corrupt or unsupported data with defaults.

Exact envelope/field names are not yet selected. Do not claim a schema number or shape is implemented. The eventual schema needs committed examples and numeric round-trip tests.

## Required Scheduler Job Packet

No Scheduler packet UI, parser or exporter occurs in the recovered file. The historical modular recovery reportedly had versioned packets, but no code/schema has been recovered.

The historic brief proposed this **design example**, not a verified current contract:

```json
{
  "version": 1,
  "source": "scheduler",
  "job": {
    "jobName": "",
    "jobNotes": "",
    "printerId": "",
    "materialId": "",
    "gramsInput": 0,
    "printTimeInput": "",
    "wastePct": 0,
    "batchEnabled": false,
    "quantity": 1,
    "batchInputMode": "perPart",
    "designMinutes": 0,
    "postMinutes": 0
  }
}
```

Define a stable boundary with the Scheduler before implementing this example literally. Required: export current job, import/recalculate Scheduler job, preserve per-part/whole-batch semantics, expose quote results, reject invalid versions atomically. Document how missing pricing settings use the receiving workspace, what printer/material IDs mean before catalogs exist, and whether quote results are informational or authoritative. Do not merge unknown payloads directly into private state.

Compatibility fixtures must cover both input interpretations, quantity, design-once/post-per-part, zero values, unknown versions, corrupt nested values and setting provenance. Successful self-round-trip alone is not proof of compatibility with a separate Scheduler.
