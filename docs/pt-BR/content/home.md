---
id: home
title: MyLife — Hub Pessoal Modular
description: Portal central, seguro e auto-hospedável para conectar aplicativos pessoais independentes.
type: overview
status: proposed
visibility: public
tags: overview, hub, modular, figma
related: architecture, security, self-hosting, quality-and-testing
source_refs: ../../README.md, ../../AGENTS.md
updated: 2026-12-21
diagram: mylife-architecture
---

## O que é o MyLife

O **MyLife** é um Hub pessoal projetado do zero — primeiro no **Figma**, depois em **TypeScript + React + Node.js 24** — para organizar e conectar aplicativos pessoais independentes sob uma identidade única, mantendo **isolamento completo de banco de dados**, **segurança fail-closed** e **código aberto (MIT)** pronto para que qualquer pessoa rode sua própria instância gratuitamente.

{{diagram:mylife-architecture}}

## Catálogo planejado de módulos

Os módulos serão construídos um de cada vez, em fases dedicadas, após a consolidação do Design System e do Hub:

| Ordem | Módulo | Escopo inicial | Banco Firestore dedicado |
|---|---|---|---|
| 0 | **Hub** | Portal central, allowlist de acesso, catálogo configurável e status dos módulos | `mylife-hub-db` |
| 1 | **Estoque** | Inventário residencial: itens, cômodos/locais, quantidades, validades e lista de compras | `mylife-estoque-db` |
| 2 | **Escola** | Gestão de obrigações estudantis: disciplinas, provas, trabalhos, prazos e notas | `mylife-escola-db` |
| 3 | **Financeiro** | Finanças pessoais: lançamentos manuais e importação gratuita de extratos OFX/CSV | `mylife-financeiro-db` |
| 4 | **Jogo** | Gestão de apostas: registro de entradas, controle de banca, resultados e ROI | `mylife-jogo-db` |

## Navegação rápida

- Conheça a stack, as restrições do Google Cloud Starter Tier e os ADRs em [Arquitetura e Decisões](doc:architecture).
- Revise as defesas fail-closed, anti-SSRF e o modelo de ameaças em [Segurança e Modelo de Ameaças](doc:security).
- Veja a política obrigatória de testes de regressão em [Qualidade e Testes](doc:quality-and-testing).
- Saiba como implantar sua própria instância sem editar código em [Guia de Auto-Hospedagem](doc:self-hosting).
