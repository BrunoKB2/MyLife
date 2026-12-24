---
id: home
title: MyLife — Modular Personal Hub
description: A secure, self-hostable central portal designed to connect independent personal software applications.
type: overview
status: proposed
visibility: public
tags: overview, hub, modular, figma
related: architecture, security, self-hosting, quality-and-testing
source_refs: ../../README.en.md, ../../AGENTS.md
updated: 2026-12-21
diagram: mylife-architecture
---

## What is MyLife

**MyLife** is a personal Hub planned from scratch — first in **Figma**, then in **TypeScript + React + Node.js 24** — to organize and connect independent personal applications under a single identity while preserving **strict database-level isolation**, **fail-closed security**, and **open-source (MIT)** portability so anyone can run their own instance at zero cost.

{{diagram:mylife-architecture}}

## Planned module catalog

Each module is built independently in its own dedicated phase after the Design System and central Hub are live:

| Order | Module | Initial scope | Dedicated Firestore database |
|---|---|---|---|
| 0 | **Hub** | Central portal, access allowlist, configurable catalog, and module health dashboard | `mylife-hub-db` |
| 1 | **Estoque** | Home inventory: items, rooms/locations, quantities, expiration dates, shopping list | `mylife-estoque-db` |
| 2 | **Escola** | Student obligations: courses, exams, assignments, deadlines, and grades | `mylife-escola-db` |
| 3 | **Financeiro** | Personal finance: manual ledger entries and free OFX/CSV statement import | `mylife-financeiro-db` |
| 4 | **Jogo** | Betting manager: wager tracking, bankroll control, outcomes, and ROI | `mylife-jogo-db` |

## Quick navigation

- Explore the stack, Google Cloud Starter Tier constraints, and ADRs in [Architecture and Decisions](doc:architecture).
- Review fail-closed defenses, anti-SSRF controls, and threat boundaries in [Security and Threat Model](doc:security).
- Understand the mandatory regression-test policy in [Quality and Testing](doc:quality-and-testing).
- Learn how to run your own copy without modifying code in [Self-Hosting Guide](doc:self-hosting).
