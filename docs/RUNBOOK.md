# Testing, recovery and deployment runbook

Current stage is recovery. Read CURRENT_STATE.md for actual results and limits; do not use historic commands as proof of files that no longer exist.

## Local recovery tools

From the checkout root:

```powershell
node --version
npm.cmd --version
git --version
npm.cmd test
npm.cmd run preview:recovered
```

Verified environment: Node 24.20.0, npm.cmd 11.19.0, Git 2.56.0.windows.2. Recovery package requires Node >=22 and has no external dependencies; no npm install is needed. PowerShell may block npm.ps1, so use npm.cmd. No system execution-policy change is required by this workflow.

The preview listens on http://127.0.0.1:8766/, serves the archived page at / and /index.html, returns 204 for favicon and 404 for other paths. It does not serve .git or private repository files. Stop with Ctrl+C when finished. If the port is already occupied, inspect the owner; do not kill an unrelated process.

The archive uses its historic storage key in a localhost origin, separate from production. Do not test import/reset against valuable browser state. Never infer that HTML recovery also recovered browser-local settings/quotes.

## Checkpoint and remote backup

Inspect `git status --short` and the diff, including untracked files. Exclude personal data, credentials and screenshots containing account information. Stage only reviewed paths. Commit before meaningful changes, without resetting/discarding user work. This recovery began with checkpoint `e58b014` containing the context intake.

The local sandbox may require elevated permission for .git writes; request that permission rather than routing around it. A safe.directory exception should be scoped to this checkout and command when needed, not a blanket global trust change. No global Git identity was changed; the initial checkpoint used per-command Codex identity to disclose machine authorship.

Remote: https://github.com/AdditiveCraftsman/print-shop-calculator.git (private). Creation was authorized by the user. Verify the actual remote branch/commit after upload; an empty GitHub repository is not a backup. Never force-push recovery history. If CLI authentication is unavailable, use an authorized connected GitHub file/commit workflow or ask for normal sign-in; do not extract browser credentials.

## Recovery evidence checks

`npm.cmd test` verifies 20 cases including SHA-256, inline JavaScript syntax and deterministic calculations using an in-memory observation hook and DOM/storage stubs. Known-gap tests are explicitly named. Preserve the archive's bytes; .gitattributes disables text conversion for it. Do not update the expected hash merely to make a modified archive pass.

Browser procedure on local preview: defaults, Maker/Seller/Operator visibility and unchanged total, per-part quantity 3, whole-batch quantity 3, invalid/suffixed time behavior, reload and console errors. Record gaps as findings. The current manual observations do not exercise clipboard/import/reset or provide mobile QA. A rebuilt release needs those checks with isolated fixtures and automated coverage where meaningful.

## Netlify recovery

Public URL: https://print-shop-calculator.netlify.app/. Retained immutable deployment permalink: https://69d14cfa678561c286c839ac--print-shop-calculator.netlify.app/.

Signed-in inspection path: project Deploys → retained deploy → file browser. Current evidence is one index.html, Netlify Drop, no linked Git repository. Check developer settings only read-only during recovery. Do not connect the new repository or publish a replacement without an implementation task and verified release output.

Any further downloaded artifact needs origin, retrieval date, deploy ID if known, byte size/hash, and classification as source/generated/history. Do not assume a newer download is newer source simply because the retrieval happened later.

## Future production build/deploy gate

The recovery package has no build script and there is no netlify.toml. `npm run build`, dist regeneration and compiled-app deployment are therefore **not currently available**. A prior report claimed node scripts/build.mjs → dist with Netlify npm run build; that configuration must be reconstructed or recovered, not presumed.

Once architecture is selected: document development command, tests, supported runtime, dependency/lockfile policy, production build if any, publish directory and asset routing. Prefer a generated dist policy with source authoritative. Test a clean build without deleting user data or arbitrary computed paths. Align package scripts, build output and Netlify config; verify served artifacts and deployed reload. Retain rollback and user data migration procedures. No deploy should be called production-ready merely because existing characterization tests pass.
