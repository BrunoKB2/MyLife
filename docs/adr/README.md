# Registros de Decisão de Arquitetura (ADRs)

Este diretório documenta as decisões arquiteturais estruturantes do **MyLife**, incluindo alternativas avaliadas e **riscos aceitos** de forma consciente.

## Índice

| ADR | Título | Status |
|---|---|---|
| [0001](./0001-stack-node-ts-cloud-run.md) | Stack Node.js 24 + TypeScript + React no Google Cloud Run (Starter Tier) | Aceito |
| [0002](./0002-identidade-firebase-auth-allowlist.md) | Identidade com Firebase Authentication (Google + E-mail/Senha) e Allowlist Fail-Closed | Aceito |
| [0003](./0003-banco-firestore-por-app.md) | Persistência com Cloud Firestore Enterprise Isolado por Aplicativo | Aceito |
| [0004](./0004-deploy-cloud-run-staging.md) | Estratégia de Deploy no Cloud Run e Ambiente de Staging Isolado | Aceito |
| [0005](./0005-docs-aurelius.md) | Documentação Estática Bilíngue para Humanos e Agentes com Aurelius | Aceito |
| [0006](./0006-i18n-pt-br-en.md) | Internacionalização Nativa (PT-BR e EN) Desacoplada de Moeda | Aceito |

## Estrutura obrigatória para novos ADRs

Todo novo ADR (`NNNN-titulo-curto.md`) deve conter:

1. **Status e Data**
2. **Contexto**
3. **Alternativas consideradas**
4. **Decisão**
5. **Consequências**
6. **Riscos aceitos** *(obrigatório)*
