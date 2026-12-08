# Print Shop Calculator

Local-first 3D printing cost and pricing workspace with printable customer quotes and file/clipboard backups (v0.2). Static HTML/CSS/JavaScript, no runtime dependencies or backend. Maker/Seller/Operator share one calculation. The recovered Netlify prototype remains byte-identical in archive.

## Start

Node 22+; validated on Windows with Node 24.20.0/npm 11.19.0. In PowerShell use npm.cmd to avoid the npm.ps1 execution-policy wrapper.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://127.0.0.1:4173/. Source development serves application assets only. Quotes/settings stay in the browser; copy backups before changing devices/origins. Local-first does not imply an installed offline/PWA experience.

## Validate the production build

```powershell
npm.cmd run check
```

This runs native truth/integrity tests, a clean dist build, then isolated desktop/mobile browser tests against that build. Windows browser tests use installed Microsoft Edge by default. On other systems run `npx playwright install chromium` first; set PLAYWRIGHT_CHANNEL to select an installed compatible browser if needed. No production browser download/dependency is shipped to users.

```powershell
npm.cmd run preview
```

Preview built assets on http://127.0.0.1:4173/ (stop the development server first). Netlify command: `npm test && npm run build`; publish: `dist`. Full browser checks run separately in the committed GitHub Actions workflow. The existing live Netlify site has not been replaced or connected to this repository.

## Project knowledge

- [Charter](PROJECT_BRIEF.md): mission and authoritative scope.
- [Current state](docs/CURRENT_STATE.md): evidence, audit and limits.
- [Definition of done](docs/DEFINITION_OF_DONE.md): concrete finish line and remaining release gates.
- [Business rules](docs/BUSINESS_RULES.md): actual economic contract and policies.
- [Interchange](docs/INTERCHANGE.md): backup, migrations and Job Packet v1.
- [Feature/status matrix](docs/FEATURE_STATUS.md): implemented versus deferred.
- [Architecture ADR](docs/architecture/ADR-002-static-reconstruction.md): decisions, boundaries and tradeoffs.
- [Runbook](docs/RUNBOOK.md): testing, builds, deployment and data recovery.
- [Roadmap](docs/ROADMAP.md): next priorities without an open-ended feature backlog.
- [Archive](archive/README.md): immutable deployed code and superseded audits.
- [Contributor rules](AGENTS.md).

`src/` and root index.html are authoritative. dist is generated/ignored; never hand-edit it. Recovery assertions in tests/recovered.test.mjs describe prototype defects; new tests/core.test.mjs and tests/data.test.mjs assert corrected behavior. Browser tests live under tests/browser.
