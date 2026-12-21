---
id: architecture
title: Architecture and Decisions (ADRs)
description: Node.js 24 + TypeScript + React on Google Cloud Run Starter Tier, isolated named Firestore databases, and accepted risks.
type: architecture
status: proposed
visibility: public
tags: architecture, adr, cloud-run, firestore, i18n
related: home, security, self-hosting
source_refs: ../adr/0001-stack-node-ts-cloud-run.md, ../adr/0002-identidade-firebase-auth-allowlist.md, ../adr/0003-banco-firestore-por-app.md, ../adr/0004-deploy-cloud-run-staging.md, ../adr/0005-docs-aurelius.md, ../adr/0006-i18n-pt-br-en.md
updated: 2026-12-21
---

## Architectural overview

The **MyLife** architecture is engineered to operate at **true zero cost** on the **Google Cloud Starter Tier** (requiring no credit card), while keeping the codebase portable and clean for third-party self-hosting.

### Core layers

1. **UI and Design System (`React + Vite + TypeScript strict`):**
   - Every screen starts in **Figma** (Phase 1: light/dark variables and components; Phase 2: desktop and mobile Hub views).
   - Shared UI primitives, the cross-app switcher header, and typed translation catalogs (`pt-BR` and `en`) live in a shared internal package.
2. **Application server (`Node.js 24` on Cloud Run):**
   - Packaged for direct deployment (`--no-build`, `--base-image=nodejs24`) without a `Dockerfile`.
   - Verifies Firebase ID Tokens server-side (`verifyIdToken`), enforces strict HTTP headers, and performs anti-SSRF-hardened health checks.
3. **Shared identity (`Firebase Authentication`):**
   - Supports **Google Sign-In** and **Email/Password** (requiring verified email addresses), guarded by a dual fail-closed allowlist.
4. **Isolated persistence (`Cloud Firestore Enterprise`):**
   - Every module owns a separate named database (`--free-tier-limited`), an independently audited `firestore.rules` ruleset scoring at least **4/5**, and **Zod**-validated documents carrying `schemaVersion`.
   - Monetary amounts are stored strictly as **integer cents** paired with an explicit ISO 4217 currency code (`BRL`, `USD`).

## Summary of ADRs and accepted risks

| ADR | Core decision | Primary accepted risk |
|---|---|---|
| **ADR 0001** | Node.js 24 + TypeScript + React on Cloud Run (`us-west2`) | ~150 ms Brazil↔US latency and 10-service Starter Tier cap |
| **ADR 0002** | Firebase Auth (Google + verified Email/Password) + allowlist | No built-in TOTP 2FA on password login and per-origin web sessions |
| **ADR 0003** | One named Cloud Firestore Enterprise database per app | No SQL `JOIN` queries (reports computed via aggregations or backend) |
| **ADR 0004** | Isolated staging service and DB populated with 100% synthetic data | Cold starts (~1–2 s) after idle periods and disciplined service budget |
| **ADR 0005** | Bilingual Aurelius `v0.7.0` docs locked by SHA-512 hash | Young single-maintainer docs tool, confined strictly to docs build time |
| **ADR 0006** | Day-zero `pt-BR` + `en` i18n decoupled from currency and timezone | Ongoing dual-language authoring and review on every change |

See the full threat catalog and mitigations in [Security and Threat Model](doc:security).
