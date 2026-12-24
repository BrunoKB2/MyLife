---
id: security
title: Segurança e Modelo de Ameaças
description: Controles fail-closed, proteção anti-SSRF, isolamento de bancos e política estrita de testes apenas em staging.
type: architecture
status: proposed
visibility: public
tags: security, threat-model, fail-closed, ssrf, firestore-rules
related: home, architecture, quality-and-testing
source_refs: ../../SECURITY.md, ../threat-model.md
updated: 2026-12-21
---

## Postura de segurança

O **MyLife** adota defesa em profundidade: nenhuma camada confia cegamente na anterior, e a ausência de configuração resulta sempre em **bloqueio total (fail-closed)**.

## Invariantes obrigatórias

1. **Allowlist fail-closed dupla:**
   - Tanto os endpoints do servidor Node quanto as regras `firestore.rules` verificam se o usuário está autenticado, se `email_verified == true` e se o e-mail consta explicitamente na allowlist configurada.
   - Se a allowlist estiver vazia ou ausente, nenhuma requisição é autorizada (`403`).
2. **Identidade exclusiva do token verificado:**
   - Nenhum endpoint confia em `uid`, `email` ou `ownerId` enviados no corpo da requisição. A identidade vem exclusivamente do `verifyIdToken` no Firebase Admin SDK.
3. **Prevenção contra IDOR e vazamento lateral:**
   - Identificadores de documentos são opacos e aleatórios (≥ 128 bits), com checagem `ownerId == auth.uid` em todas as leituras e gravações, além de bancos Firestore separados para cada aplicativo.
4. **Proteção anti-SSRF nos health checks do Hub:**
   - Apenas URLs `https://` declaradas nos manifestos validados são consultadas.
   - Endereços de loopback (`127.0.0.0/8`, `::1`), redes privadas RFC 1918, link-local e o servidor de metadata da nuvem (`169.254.169.254`, `metadata.google.internal`) são bloqueados antes da conexão, sem seguir redirecionamentos HTTP.
5. **Headers HTTP e sanitização de erros:**
   - `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `frame-ancestors 'none'` e `Referrer-Policy` ativos em todas as respostas; mensagens de erro públicas nunca expõem stack traces.
6. **Limites rígidos em parsers de arquivos externos:**
   - Na futura importação de extratos OFX/CSV do módulo Financeiro, o parser impõe limites de bytes, linhas e tempo de execução, sem `eval` ou acesso à rede, validando cada registro com **Zod**.

## Regra para scanners e testes ofensivos

Ferramentas automatizadas como **OWASP ZAP** ou **ARTEX** jamais devem apontar para URLs de produção. Toda varredura ocorre exclusivamente contra o ambiente `*-staging` isolado e abastecido apenas com dados sintéticos, conforme detalhado em [Qualidade e Testes](doc:quality-and-testing).
