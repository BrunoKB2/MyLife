# MyLife

> **[Ler em Português (README.md)](./README.md)**

**MyLife** is a **modular personal Hub** built to centralize, authenticate, and monitor independent personal software applications — designed from scratch in **Figma**, engineered with **fail-closed security**, **native bilingual support (PT-BR and EN)**, **structured documentation for people and agents ([Aurelius](https://github.com/ArthurWillers/Aurelius))**, and built so **anyone can self-host their own instance at zero cost**.

---

## Overview

MyLife acts as the central portal, configurable app catalog, and health dashboard for independent applications that share a unified identity and Design System while keeping **strictly isolated databases**:

| Order | Application | Initial scope | Dedicated database | Status |
|---|---|---|---|---|
| 0 | **Hub** | Central portal, access allowlist, modular app catalog, and app health status | `mylife-hub-db` | Foundation (Phase 0) |
| 1 | **Estoque** | Home inventory: items, storage locations, quantities, expiration dates, shopping list | `mylife-estoque-db` | Planned (Phase 4.1) |
| 2 | **Escola** | Student obligations: courses, exams, assignments, deadlines, and grades | `mylife-escola-db` | Planned (Phase 4.2) |
| 3 | **Financeiro** | Personal finance: manual entries + free OFX/CSV bank statement import | `mylife-financeiro-db` | Planned (Phase 4.3) |
| 4 | **Jogo** | Betting manager: wager tracking, bankroll management, outcomes, and ROI | `mylife-jogo-db` | Planned (Phase 4.4) |

---

## Engineering principles

1. **Figma first:** the Design System (light/dark variables, typography, spacing, components, and per-app accent colors) and every screen are designed and approved in Figma before code is written.
2. **Fail-closed security by default:**
   - Authentication via **Firebase Authentication** (Google Sign-In + Email/Password with mandatory email verification).
   - **Dual fail-closed allowlist** (enforced both on the backend via `verifyIdToken` and in `firestore.rules`): if the allowlist is missing/empty or the verified email is not listed, every request is denied (`403`).
   - **Database-level isolation:** each app uses a separate named **Cloud Firestore Enterprise** database, preventing lateral data exposure across modules.
   - **Defense in depth:** anti-SSRF protection on health checks (blocking private IPs, loopback, and cloud metadata `169.254.169.254`), strict HTTP security headers (CSP, HSTS, `nosniff`, `frame-ancestors 'none'`), opaque IDs, and zero secrets in client bundles.
3. **Every bug becomes a test ([`tests/regression/`](./tests/regression/README.md)):** every bug discovered requires an automated failing test that reproduces the defect before the fix is implemented.
4. **Modular and self-hostable:** no project IDs or owner emails are hardcoded in application source code. All instance configuration lives in schema-validated manifests and documented environment/config files.
5. **Bilingual from day zero:** UI and documentation are maintained in **Portuguese (`pt-BR`)** and **English (`en`)**, with currency decoupled from UI language and monetary amounts always stored as **integer cents**.

---

## Architecture summary

- **Hosting:** Google Cloud Run (compatible with the free, cardless **Google Cloud Starter Tier**).
- **Stack:** Node.js 24 + TypeScript (`strict`) + React + Vite.
- **Identity:** Shared Firebase Authentication within the same GCP project.
- **Persistence:** Cloud Firestore Enterprise with isolated named databases and audited security rules.
- **Documentation:** two static [Aurelius](https://github.com/ArthurWillers/Aurelius) sites (`docs/pt-BR` and `docs/en`) emitting editorial HTML, `llms.txt`, and a structured JSON API for agents.

See the detailed Architectural Decision Records (including accepted risks) in [`docs/adr/`](./docs/adr/) and the threat model in [`docs/threat-model.md`](./docs/threat-model.md).

---

## Phase roadmap

| Phase | Focus | State |
|---|---|---|
| **Phase 0** | Foundation: GCP project, governance (`AGENTS.md`, `SECURITY.md`), ADRs, threat model, Aurelius docs (PT-BR/EN), and CI | **In progress** |
| **Phase 1** | Complete Design System in Figma | Pending |
| **Phase 2** | Hub screens (desktop + mobile) and shared app shell in Figma | Pending |
| **Phase 3** | Hub MVP in TypeScript/React/Node 24 + staging and production on Cloud Run | Pending |
| **Phase 4** | Independent apps, one at a time: Estoque → Escola → Financeiro → Jogo | Pending |
| **Phase 5** | Continuous hardening (security scans exclusively against isolated staging with synthetic data) | Pending |

---

## Local commands (Phase 0)

Requirements: **Node.js >= 22** (Node.js 24 recommended in production and CI).

```bash
# Install exact locked dependencies
npm ci

# Validate documentation sites (PT-BR and EN), links, parity, and repository checks
npm run check

# Build static documentation outputs (docs/pt-BR/dist and docs/en/dist)
npm run docs:build
```

---

## Self-hosting (running your own copy)

To run your own MyLife instance:

1. Fork or clone this repository.
2. Copy [`.firebaserc.example`](./.firebaserc.example) over `.firebaserc` using your own Google Cloud / Firebase project ID.
3. Configure your authorized owner email(s) in your instance allowlist configuration (never in source code).
4. Follow the self-hosting guide in [`docs/en/content/self-hosting.md`](./docs/en/content/self-hosting.md).

---

## Documentation and governance

- [Agent guide & non-negotiable rules (`AGENTS.md`)](./AGENTS.md)
- [Contributing guide (`CONTRIBUTING.md`)](./CONTRIBUTING.md)
- [Security policy (`SECURITY.md`)](./SECURITY.md)
- [Threat model (`docs/threat-model.md`)](./docs/threat-model.md)
- [Architectural Decision Records (`docs/adr/`)](./docs/adr/)
- [Regression test registry (`tests/regression/`)](./tests/regression/README.md)

---

## License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for details.
