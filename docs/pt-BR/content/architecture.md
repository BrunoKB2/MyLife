---
id: architecture
title: Arquitetura e Decisões (ADRs)
description: Stack Node.js 24 + TypeScript + React no Google Cloud Run Starter Tier, bancos Firestore isolados e riscos aceitos.
type: architecture
status: proposed
visibility: public
tags: architecture, adr, cloud-run, firestore, i18n
related: home, security, self-hosting
source_refs: ../adr/0001-stack-node-ts-cloud-run.md, ../adr/0002-identidade-firebase-auth-allowlist.md, ../adr/0003-banco-firestore-por-app.md, ../adr/0004-deploy-cloud-run-staging.md, ../adr/0005-docs-aurelius.md, ../adr/0006-i18n-pt-br-en.md
updated: 2026-12-21
---

## Visão arquitetural

A arquitetura do **MyLife** foi desenhada para operar com **custo zero real** no **Google Cloud Starter Tier** (sem necessidade de cartão de crédito), mantendo código limpo e portável para auto-hospedagem.

### Camadas principais

1. **Interface e Design System (`React + Vite + TypeScript strict`):**
   - Todas as telas nascem no **Figma** (Fase 1: tokens e componentes claro/escuro; Fase 2: telas do Hub desktop e mobile).
   - Componentes visuais, cabeçalho com seletor rápido de apps e catálogos de tradução (`pt-BR` e `en`) ficam centralizados em um pacote compartilhado.
2. **Servidor de aplicação (`Node.js 24` no Cloud Run):**
   - Empacotado para deploy direto (`--no-build`, `--base-image=nodejs24`) sem `Dockerfile`.
   - Valida tokens Firebase ID Token no servidor (`verifyIdToken`), aplica headers HTTP estritos e executa verificações de saúde com proteção anti-SSRF.
3. **Identidade compartilhada (`Firebase Authentication`):**
   - Suporta **Login com Google** e **E-mail/Senha** (com verificação de e-mail obrigatória), protegido por allowlist fail-closed dupla.
4. **Persistência isolada (`Cloud Firestore Enterprise`):**
   - Cada módulo possui seu próprio banco nomeado (`--free-tier-limited`), seu próprio arquivo `firestore.rules` auditado com nota mínima **4/5** e validação de documentos via **Zod** com `schemaVersion`.
   - Valores monetários são sempre persistidos como **inteiros em centavos** acompanhados do código ISO 4217 da moeda (`BRL`, `USD`).

## Resumo dos ADRs e riscos aceitos

| ADR | Decisão central | Principal risco aceito |
|---|---|---|
| **ADR 0001** | Node.js 24 + TypeScript + React no Cloud Run (`us-west2`) | Latência ~150 ms Brasil↔EUA e limite gratuito de 10 serviços Cloud Run |
| **ADR 0002** | Firebase Auth (Google + senha com e-mail verificado) + allowlist | Ausência de 2FA própria no login por senha e sessão web por origem |
| **ADR 0003** | Um banco Cloud Firestore Enterprise nomeado por aplicativo | Ausência de `JOIN` SQL (relatórios via agregações ou backend) |
| **ADR 0004** | Serviço e banco de staging isolados com dados 100% sintéticos | Cold start (~1–2 s) após inatividade e orçamento regrado de serviços |
| **ADR 0005** | Documentação bilíngue com Aurelius `v0.7.0` travado por hash SHA-512 | Ferramenta jovem mantida por autor único, restrita ao build de docs |
| **ADR 0006** | i18n `pt-BR` + `en` desde o dia zero, separado de moeda e fuso | Autoria e revisão obrigatórias nos dois idiomas a cada entrega |

Consulte a relação completa de ameaças e mitigações em [Segurança e Modelo de Ameaças](doc:security).
