---
id: self-hosting
title: Self-Hosting Guide
description: How to run your own MyLife instance on a free Google Cloud account or locally without modifying source code.
type: guide
status: proposed
visibility: public
tags: self-hosting, configuration, cloud-run, setup
related: home, architecture, security
source_refs: ../../.firebaserc.example, ../../package.json, ../../.npmrc
updated: 2026-12-21
---

## Built to be replicable

Although **MyLife** is built primarily for personal daily use, no hardcoded identifier ties the source code to a single person or cloud project. Anyone can deploy an independent copy under the **MIT License**.

## Prerequisites

- **Node.js >= 22** (Node.js 24 recommended) and `npm`
- A Google account with a free **Google Cloud Starter Tier** project or a standard Firebase/GCP project

## Basic setup steps

1. **Clone the repository and install locked dependencies:**

```bash
git clone https://github.com/BrunoKB2/MyLife.git
cd MyLife
npm ci
```

2. **Bind your own Google Cloud / Firebase project:**
   - Copy `.firebaserc.example` over `.firebaserc`, replacing `your-gcp-project-id` with your project ID.
3. **Configure Auth providers and your allowlist (Phase 3+):**
   - Enable **Google** and **Email/Password** in Firebase Authentication for your project.
   - Create named Firestore databases for the modules you want to run (`mylife-hub-db`, and later `mylife-estoque-db`, etc.).
   - Declare your authorized owner email(s) in your instance configuration — remember that an unconfigured allowlist stays locked shut by design ([Security and Threat Model](doc:security)).
4. **Run local verification checks:**

```bash
npm run check
npm run docs:build
```

Review the automated quality gates in [Quality and Testing](doc:quality-and-testing).
