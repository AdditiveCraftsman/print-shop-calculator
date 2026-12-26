# Print Shop Calculator

**[Try the live demo →](https://print-shop-calculator.netlify.app/)** · No installation or account required.

Print Shop Calculator turns a slicer’s filament and time estimates into a customer quote. Enter one part or a whole plate to see what the order costs to make, what to charge, and how much each part averages. Version 0.2 runs entirely in the browser with static HTML, CSS, and JavaScript. You can print customer quotes and back up your workspace by file or clipboard. Maker, Seller, and Operator share the same pricing model.

![Seller mode quoting three clips at 50 g and two hours per clip: customer total $32.50, average $10.83 per part, and the full cost breakdown adding up to a $25.70 order cost.](docs/images/three-clip-quote.png)

## How three clips become a $32.50 quote

Each clip takes **50 g of filament and two hours to print**. Three clips use six machine hours. The shop designs the clip once and finishes each copy by hand.

| Order cost | Calculation | USD |
| --- | --- | ---: |
| Filament | 3 × 50 g × 1.10 for waste = 165 g at $20/kg | $3.30 |
| Electricity | 0.2 kW × 6 hours × $0.33/kWh | $0.396 |
| Machine time | 6 hours × $1/hour | $6.00 |
| Design | 10 minutes once at $30/hour | $5.00 |
| Finishing | 6 minutes per clip × 3 clips at $30/hour | $9.00 |
| Fixed overhead | Once per order | $2.00 |
| **Total order cost** | **Displayed as $25.70** | **$25.696** |

The shop applies a **25% markup** to the exact cost. $25.696 × 1.25 = **$32.12**. Its pricing policy rounds up to the next $0.50, giving **$32.50 for the order**, or **$10.83 per clip** on average. This pickup example has zero fulfillment cost and payment fees are off.

[Verify the math in the calculator](docs/QUOTE_VERIFICATION_GUIDE.md#quote-2--three-identical-clips-with-per-part-inputs) · [Explore the architecture](docs/architecture/ADR-002-static-reconstruction.md) · [Run it locally](#start)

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

Preview built assets on http://127.0.0.1:4173/ (stop the development server first). Netlify command: `npm test && npm run build`; publish: `dist`. Full browser checks run separately in the committed GitHub Actions workflow. The [v0.2 release record](docs/CURRENT_STATE.md#v02-release--2026-12-08) documents the production deployment.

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

## License

The code is available under the [MIT License](LICENSE). The AdditiveCraftsman name and branding are not included in that license.
