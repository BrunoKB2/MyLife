---
id: quality-and-testing
title: Quality and Testing
description: The mandatory "every bug becomes a test" policy, regression suite, and automated GitHub Actions gates.
type: guide
status: observed
visibility: public
tags: testing, regression, ci, quality
related: home, security, self-hosting
source_refs: ../../AGENTS.md, ../../CONTRIBUTING.md, ../../tests/regression/README.md
updated: 2026-12-21
---

## Core rule: every bug becomes a test

In **MyLife**, no defect is patched directly without leaving behind a permanent automated guard:

1. **Red (Reproduce):** add a numbered test in `tests/regression/NNN-slug.test.*` reproducing the failure and verify that it fails.
2. **Green (Fix):** fix the underlying root cause in code, configuration, or security rules until the test passes.
3. **Lock in CI:** keep the regression test permanently committed so future refactors cannot reintroduce the issue.

Even during Phase 0, this workflow produced our first real supply-chain regression tests (`001` preventing git-protocol dependency failures under npm 12+ and `002` enforcing a `katex >= 0.19.1` override so `npm audit` reports zero vulnerabilities).

## Automated quality gates

| Stage | Check | Purpose |
|---|---|---|
| **Documentation** | `aurelius check` on `docs/pt-BR` and `docs/en` | Verify internal links, diagrams, and `source_refs` provenance |
| **Bilingual parity** | Foundation parity tests and i18n key checks | Prevent pages or UI strings existing in only one language |
| **Governance and secrets** | `gitleaks`, `npm audit`, and ADR validation | Block leaked secrets, open CVEs, and ADRs missing accepted risks |
| **Application (Phase 3+)** | `tsc --noEmit`, `ESLint`, `Vitest`, `Playwright + axe`, and `firestore.rules >= 4/5` audit | Enforce strict types, accessibility, DB security, and E2E flows |

Return to the project overview in [MyLife — Modular Personal Hub](doc:home).
