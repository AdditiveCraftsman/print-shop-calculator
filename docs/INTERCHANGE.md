# Persistence and interchange — backup version 4, Job Packet versions 1 and 2

Implementation: src/data.js and validators in src/core.js. Runnable fixtures: examples/backup-v1.json, examples/backup-v2.json, examples/backup-v3.json, examples/backup-v4.json, examples/calculator-packet-v1.json, examples/calculator-packet-v2.json, examples/scheduler-packet-v1.json. Tests: tests/data.test.mjs and tests/browser/calculator.spec.mjs.

## Workspace and backup

localStorage key: `print-shop-calculator:v1`. Stored value uses the same JSON envelope as a portable backup:

```json
{
  "type": "print-shop-calculator.backup",
  "version": 4,
  "exportedAt": "2026-12-25T12:00:00.000Z",
  "state": { "mode": "seller", "job": {}, "settings": {}, "profile": {}, "components": [], "quotes": [], "legacyQuotes": [] }
}
```

The empty job/settings above illustrate envelope placement only; they are invalid full records. Use the committed full fixture or export from the UI for a valid backup. Job/settings/profile fields and defaults are exported as DEFAULT_JOB, DEFAULT_SETTINGS and DEFAULT_PROFILE; all their fields are required in a version 4 backup. The storage key keeps its historical `:v1` name; the envelope version is authoritative. Unknown keys, wrong types, unsupported versions, invalid calculations and malformed nested records reject. State modes are maker/seller/operator.

Primary workflow: Operator → Copy backup JSON; the editable textarea is populated whether clipboard succeeds or fails. Paste into that textarea and choose Import backup. Confirmation describes replacement of current settings/job/history.

File workflow: Operator → Download backup file saves the same version 4 JSON as `print-shop-backup-YYYY-MM-DD.json` (local date). Import backup file reads a chosen file and runs the identical validation and atomic import as pasted text. Files larger than 4 × the character limit are rejected before reading. Only versioned backups import from a file; legacy and Job Packet text still use the textarea.

## Export credit

Exported backups and Job Packets carry two optional top-level text fields (≤200 characters): `generator` ("Print Shop Calculator by AdditiveCraftsman") and `generatorVersion` (app version). They are informational: files without them import as before, and import ignores valid values. They are not written to browser storage, so v0.3.0 can still read it after a rollback. Builds before v0.3.1 reject files that contain them.

## Quote profile and version 1/2 migration

Version 2 adds `state.profile`, the business identity printed on customer quotes: `businessName` (text ≤120), `contactLine` (≤300), `quoteTerms` (≤2,000), `quoteValidDays` (integer 1–365) and `showJobNotes` (boolean). It belongs to the workspace, is never exported in a Job Packet, and Job Packet import keeps the current profile. It does not affect any price.

Version 1 backups still import: their state must contain exactly the version 1 fields and receives DEFAULT_PROFILE (empty name/contact/terms, 14 days, notes hidden). A version 1 envelope that contains a profile rejects instead of being guessed at; a later envelope without one rejects. Exports are always version 4. Pricing from a migrated version 1 backup is unchanged (tested against the committed fixture). Older v0.1 builds cannot read version 2 backups.

Version 3 adds `profile.depositPct` (number 0–100, default 0 = no deposit printed). Version 2 backups and version 2 browser data migrate with every quote detail kept and the deposit off; a version 2 envelope that contains depositPct rejects, as does a version 3 envelope without it. Builds before v0.3 cannot read version 3 data; they pause autosave and leave it untouched.

## Parts list and version 3 migration

Version 4 adds `components`, required on the state and on every saved quote. An empty list is a single-design job. Each entry has exactly name, quantity, gramsInput, printTimeInput, batchInputMode, wastePct, postMinutes and `rates` (only the overridden ones); rules are in BUSINESS_RULES.md. When the list is not empty, the job's own grams, waste, time, quantity, batch and post-processing values are retained but not used.

Version 1–3 data migrates with empty lists and unchanged prices. An older envelope that contains components rejects. v0.3.1 and earlier cannot read version 4 data; they pause autosave and leave it untouched. A workspace over the 5,000,000-character limit is not written; the autosave notice appears instead.

Saved full quotes have `{id, createdAt, job, settings, components}`. ID must be unique text <=200 characters, createdAt a parseable date <=100 characters, and snapshots must pass the same economics validation. Up to 100 full quotes are kept; saving a new one beyond that retains the most recent 100 and states this policy in the UI. The saved price is recalculated from snapshots under this schema's rules, not an immutable accounting invoice. Legacy history has up to 100 validated summaries and no invented inputs.

Text bounds: jobName/printerId/materialId 200 characters each, jobNotes/acquisitionNotes 2,000 each, printTimeInput 80. Incoming JSON text is limited to 5,000,000 JavaScript string characters (approximately 5 MB for ASCII JSON, not an exact UTF-8 byte cap). Bounded records/history keep supported exported backups within this limit; the maximal-text test checks round-trip capacity.

Validation occurs before any import write. Persistence must succeed before the UI commits the imported state; errors leave current in-memory state unchanged. Browser setItem is atomic for a single key. Ordinary editing can continue in memory after a storage/quota failure, with a visible autosave failure notice and backup guidance. Do not confuse that state with persisted work.

## Startup and legacy migration

Startup prefers the new storage key. Invalid/future/corrupt data is retained unchanged, autosave is paused, and defaults provide a usable temporary workspace. Operator → Recover stored JSON exposes the original raw text. Only a successful explicitly requested import resumes persistence in this case.

When the new key is absent, the importer can read the old `print_cost_single_file_v3` raw state into memory. It never removes or overwrites the old key. The old suffix v3 was not a schema; this path is an explicit legacy migration, also available through Import legacy backup.

Mapping: gramsUsed→gramsInput, printTime→printTimeInput, batchQuantity→quantity; simple/normal/expert→maker/seller/operator. Known numeric strings and 0/1 booleans are converted. Known setting/labor/fulfillment fields carry over; missing fields use current defaults. Unknown fields, incompatible values and undocumented perUnit rounding reject rather than silently disappearing. Review migrated quotes because fixed overhead, time validation and cent/order rounding now follow BUSINESS_RULES.md.

Old summaries retain createdAt/customerPays/netTarget/unitCustomerPays/qty/batchMode/jobName as validated values. They display as text and are not reopenable full jobs. Recovery of application HTML never recovers browser-local user data from another origin/device.

## Job Packet v1

Calculator export:

```json
{
  "type": "print-shop.job",
  "version": 1,
  "source": "calculator",
  "job": {},
  "settings": {},
  "quote": {}
}
```

Again, use the full committed fixture for actual required values. Source accepts calculator or scheduler. Type may be omitted to accept the historical Scheduler v1 design example. Version 1 is for single-design jobs; unknown envelope/job fields reject. Job may be partial, using DEFAULT_JOB for omitted fields (not stale values from the current job). Print time must still be valid.

Settings, if supplied, must be a complete validated settings record and replace current pricing settings. Otherwise receiving workspace settings apply. Imported quote values are checked for finite nonnegative numeric values but remain informational and never override recalculation. Full saved history and current UI mode are retained on packet import.

printerId/materialId are opaque references preserved through interchange, not implemented catalog lookups. Only quantities, economics and metadata are handled. No slicing or production schedule is imported. Calculator owns economics; Scheduler owns timing/assignment/sequencing.

**Compatibility limit:** native and browser tests verify the committed Scheduler example and Calculator round trip. No separate live Scheduler has been tested. Do not call that integration complete until a real agreed Scheduler fixture/export passes both directions.

## Job Packet v2 — multi-part orders

Single-design jobs still export version 1, unchanged. An order with a parts list exports version 2 with the same envelope plus a required, non-empty `components`. The version changes so that a reader that only knows one part rejects the packet instead of flattening parts with different rates into one. Version 1 with components, and version 2 without, reject. A consumer must use `components`, not the job's single-part inputs. The informational quote holds order totals only.

## Evolution rule

This is a new reconstructed schema, not a claim to recover the lost schema. Semantic changes require a version decision, migration fixtures, preserved original data, and round-trip tests. Never merge arbitrary external objects into private state. Render imported/user text using textContent/value rather than innerHTML.
