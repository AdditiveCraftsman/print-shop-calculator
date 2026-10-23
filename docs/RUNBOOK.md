# Development, validation and release runbook

## Runtime and commands

Node >=22; npm lockfile committed. Browser test dependency is dev-only @playwright/test 1.64.1. Application runtime has no external dependencies. Validated Windows shell: Node 24.20.0/npm.cmd 11.19.0. PowerShell execution policy need not change; use npm.cmd.

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
```

`npm.cmd run check` runs test → build → browser sequentially. Browser checks always target generated dist, so build before running test:browser alone. Development/preview default to 127.0.0.1:4173; use PORT to change. Do not kill an unrelated process to free a port.

Windows tests use installed msedge by default. Linux/macOS use Playwright Chromium; install with `npx playwright install chromium` (CI uses `--with-deps`). PLAYWRIGHT_CHANNEL can choose an installed compatible channel. Config covers desktop 1280×900 and mobile 390×844 with touch emulation. This is one Chromium family, not three independent browser engines.

scripts/test-browser.mjs owns a direct Node server child on 4174, waits for its readiness message, runs the Playwright CLI and cleans up that child. It does not reuse unrelated servers. This avoids the Windows shell process-tree shutdown stall observed in the first test-runner attempt. [Playwright's configuration documentation](https://playwright.dev/docs/test-configuration) describes the runner options.

Native tests cover pure economics/data/storage and unchanged archive integrity/behavior. Browser tests use fresh isolated contexts, mocked denied clipboard, explicit test confirmations, safe-rendering payloads, synthetic backups and corrupt storage. No real user storage or OS clipboard is used. Test images and failure traces are ignored under recovery-screenshots and test-results; do not commit data-bearing artifacts.

## Build authority

index.html and src/{core.js,data.js,app.js,styles.css} are authoritative. scripts/build.mjs verifies that its absolute output is the checkout's dist directory, removes that generated directory, and copies only application assets. dist is ignored. Do not place user data in dist or hand-edit generated files.

`npm.cmd run preview` serves built output. Both servers restrict requests to index.html and simple src JS/CSS names; .git, backups, archive and docs are not served. Netlify publishes dist only, so repository history/test artifacts never become website content.

## Checkpoint and backup

Inspect git status/diff and checkpoint before meaningful changes. Reconstruction started from clean `406e848`, which remains the recovery checkpoint. Preserve archived bytes; original Netlify SHA-256 is in archive/README.md. Do not force-push/discard user changes. Sandbox Git metadata/network operations may require escalation; request it rather than routing around permissions. Use command-scoped safe.directory when the sandbox Windows account differs; no global trust exception is needed.

Remote is private AdditiveCraftsman/print-shop-calculator. Commit reviewed source/docs/tests/lockfile only; verify remote SHA after push. A remote repository is not backed up merely because it exists. No credentials or real quotes belong in commits/examples.

## Data safety and recovery

Production and localhost browser storage are separate. Clipboard-first backup is the portable transfer method. New localStorage key is print-shop-calculator:v1; old print_cost_single_file_v3 is read-only to migration. Corrupt/future data pauses autosave and exposes original raw JSON under Operator. Keep that original before importing anything. See INTERCHANGE.md for schema/bounds and exact replacement behavior.

Ordinary edits can remain in memory if autosave fails; copy a backup before closing. Import validation and persistence must succeed before a new in-memory workspace is applied. Do not test reset/import with valuable state. Legacy per-unit rounding or unknown fields reject for review rather than being silently dropped.

## Netlify release procedure

Existing site https://print-shop-calculator.netlify.app/ is still the historical Drop deploy. It is not connected by this reconstruction task. netlify.toml for a future release sets:

- Build command: `npm test && npm run build`.
- Publish: `dist`.
- Build Node: 22; functions/backend: none.
- Security headers: nosniff, referrer policy, self-hosted script/style CSP; no inline executable scripts.

Before release: npm ci; npm run check; inspect diff/status, archive hash and data migration; verify CI; obtain the intended deployment task. Publishing/linking the existing Netlify site is separate from local reconstruction.

After deployment: verify successful HTTP/assets, console, all modes, one single and both batch types, reload, clipboard fallback, backup copies, intended headers, and old-data migration on a safe copy. Check the actual Netlify runtime; local Node 24 does not prove Node 22 behavior. Never claim remote CI/deployed readiness from local checks alone. Retain the old deploy permalink `69d14cfa678561c286c839ac--print-shop-calculator.netlify.app` for historical rollback, not as the v0.1 release URL.
