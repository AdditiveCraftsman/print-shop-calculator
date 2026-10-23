# Print Shop Calculator

Recovery repository for a local-first 3D printing cost and pricing tool. The original drive/repository was lost. The public [Netlify deployment](https://print-shop-calculator.netlify.app/) was downloaded unchanged on 2026-10-23. It is an older single-file prototype, not the later modular implementation reported in chat.

**Current deliverable: preserved deployed code, executable characterization tests, and an evidence-based knowledge system. No rebuilt release or Netlify deployment is claimed.**

## Run locally

Node 22+ is the selected minimum for these new dependency-free recovery scripts; verified locally with Node 24.20.0 and npm.cmd 11.19.0. No dependency installation is needed.

```powershell
npm.cmd test
npm.cmd run preview:recovered
```

Open http://127.0.0.1:8766/ for the archived calculator. It has documented bugs and uses separate local browser storage from the hosted origin. Stop the server with Ctrl+C. No production build script exists at this recovery stage.

## Knowledge map

- [Project charter](PROJECT_BRIEF.md): authoritative mission and scope.
- [Current state and history](docs/CURRENT_STATE.md): what survived and what was verified.
- [Business rules](docs/BUSINESS_RULES.md): intended contract versus recovered behavior.
- [Interchange](docs/INTERCHANGE.md): backup/state and future Scheduler boundary.
- [Feature/status matrix](docs/FEATURE_STATUS.md): evidence and missing work.
- [Architecture decision](docs/architecture/ADR-001-recovery-first.md): why recovery precedes implementation selection.
- [Testing/deployment runbook](docs/RUNBOOK.md): exact commands and limits.
- [Roadmap and next actions](docs/ROADMAP.md): prioritized recovery and rebuild gates.
- [Archive index](archive/README.md): source, hash and unrecovered artifacts.
- [Contributor rules](AGENTS.md).

The [initial context intake](archive/context/INITIAL_INTAKE.md) is archived as historical evidence. It predates recovery of the public deployment; the linked documents supersede it. Do not use its missing-folder status as a statement that no code has since been recovered.
