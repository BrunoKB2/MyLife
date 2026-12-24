---
id: quality-and-testing
title: Qualidade e Testes
description: Política obrigatória "todo erro vira teste", suíte de regressão e portões automatizados no GitHub Actions.
type: guide
status: observed
visibility: public
tags: testing, regression, ci, quality
related: home, security, self-hosting
source_refs: ../../AGENTS.md, ../../CONTRIBUTING.md, ../../tests/regression/README.md
updated: 2026-12-21
---

## Regra central: todo erro vira teste

No **MyLife**, nenhum bug é corrigido diretamente sem deixar uma barreira automatizada permanente:

1. **Red (Reproduzir):** criar um teste numerado em `tests/regression/NNN-descricao.test.*` que reproduza o defeito e confirmar que ele falha.
2. **Green (Corrigir):** corrigir a causa raiz no código, configuração ou regra de segurança até o teste passar.
3. **Travar no CI:** manter o teste versionado permanentemente para evitar que o problema retorne em refatorações futuras.

Logo na Fase 0, essa política já gerou os primeiros testes reais de regressão na cadeia de suprimentos (`001` para bloqueio de dependências via protocolo Git no npm 12+ e `002` para override seguro do `katex >= 0.19.1` eliminando vulnerabilidades no `npm audit`).

## Portões automáticos de qualidade

| Etapa | Verificação | Objetivo |
|---|---|---|
| **Documentação** | `aurelius check` em `docs/pt-BR` e `docs/en` | Garantir links internos, diagramas e `source_refs` válidos |
| **Paridade bilíngue** | Testes de fundação e chaves i18n | Impedir páginas ou textos presentes em apenas um idioma |
| **Governança e segredos** | `gitleaks`, `npm audit` e checagem de ADRs | Bloquear segredos vazados, CVEs abertas e ADRs sem riscos aceitos |
| **Aplicação (Fase 3+)** | `tsc --noEmit`, `ESLint`, `Vitest`, `Playwright + axe` e auditoria `firestore.rules >= 4/5` | Tipagem estrita, acessibilidade, segurança de banco e fluxos fim a fim |

Volte para a visão geral em [MyLife — Hub Pessoal Modular](doc:home).
