---
id: self-hosting
title: Guia de Auto-Hospedagem
description: Como rodar sua própria instância do MyLife em uma conta Google Cloud gratuita ou localmente, sem editar código.
type: guide
status: proposed
visibility: public
tags: self-hosting, configuration, cloud-run, setup
related: home, architecture, security
source_refs: ../../.firebaserc.example, ../../package.json, ../../.npmrc
updated: 2026-12-21
---

## Projetado para ser replicável

Embora o **MyLife** tenha nascido para uso pessoal, nenhuma constante do código-fonte amarra a aplicação a um único usuário ou projeto. Qualquer pessoa pode implantar sua própria cópia independente sob a licença **MIT**.

## Pré-requisitos

- **Node.js >= 22** (Node.js 24 recomendado) e `npm`
- Uma conta Google com projeto no **Google Cloud Starter Tier** (gratuito) ou projeto Firebase/GCP padrão

## Passo a passo básico

1. **Clonar o repositório e instalar dependências travadas:**

```bash
git clone https://github.com/BrunoKB2/MyLife.git
cd MyLife
npm ci
```

2. **Apontar para o seu próprio projeto Google Cloud / Firebase:**
   - Copie o arquivo `.firebaserc.example` sobre `.firebaserc` substituindo `your-gcp-project-id` pelo ID do seu projeto.
3. **Configurar provedores e allowlist (a partir da Fase 3):**
   - Habilite **Google** e **Email/Password** no Firebase Authentication do seu projeto.
   - Crie os bancos nomeados do Firestore conforme os módulos que desejar ativar (`mylife-hub-db`, e futuramente `mylife-estoque-db`, etc.).
   - Defina a lista de e-mails autorizados na configuração da sua instância — lembre-se de que a ausência de allowlist mantém o sistema fechado por padrão ([Segurança e Modelo de Ameaças](doc:security)).
4. **Executar as verificações locais:**

```bash
npm run check
npm run docs:build
```

Consulte os portões de verificação contínua em [Qualidade e Testes](doc:quality-and-testing).
