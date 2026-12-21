---
id: security
title: Security and Threat Model
description: Fail-closed access controls, anti-SSRF protections, database isolation, and staging-only security testing policy.
type: architecture
status: proposed
visibility: public
tags: security, threat-model, fail-closed, ssrf, firestore-rules
related: home, architecture, quality-and-testing
source_refs: ../../SECURITY.md, ../threat-model.md
updated: 2026-12-21
---

## Security posture

**MyLife** enforces defense in depth: no layer blindly trusts upstream input, and missing or incomplete configuration always results in **complete denial (fail-closed)**.

## Mandatory invariants

1. **Dual fail-closed allowlist:**
   - Both Node API routes and `firestore.rules` verify authentication, confirm `email_verified == true`, and check that the email is explicitly listed in the configured allowlist.
   - An empty or missing allowlist denies every request (`403`).
2. **Identity derived strictly from verified tokens:**
   - Endpoints never trust `uid`, `email`, or `ownerId` fields supplied in request payloads. Identity is extracted exclusively via Firebase Admin SDK `verifyIdToken`.
3. **IDOR and lateral-movement prevention:**
   - Document IDs are random opaque identifiers (≥ 128 bits), every query/write enforces `ownerId == auth.uid`, and each application runs against its own isolated Firestore database.
4. **Anti-SSRF hardened Hub health checks:**
   - Health probes only allow `https://` targets declared in schema-validated app manifests.
   - Loopback (`127.0.0.0/8`, `::1`), RFC 1918 private networks, link-local ranges, and cloud metadata endpoints (`169.254.169.254`, `metadata.google.internal`) are blocked prior to connection, with HTTP redirects disabled.
5. **Strict HTTP headers and error sanitization:**
   - `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `frame-ancestors 'none'`, and `Referrer-Policy` are set on responses; client-facing errors never leak stack traces.
6. **Hard bounds on untrusted file parsers:**
   - Future OFX/CSV statement imports in Financeiro enforce strict byte, row, and timeout ceilings with a pure non-network, non-`eval` parser and **Zod** validation.

## Security scanner policy

Automated scanners such as **OWASP ZAP** or **ARTEX** must never target production URLs. All active or baseline scanning runs exclusively against the isolated `*-staging` environment backed by synthetic data, as covered in [Quality and Testing](doc:quality-and-testing).
