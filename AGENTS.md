# AGENTS.md — Regras de Engenharia e Governança do MyLife

Este documento define as regras obrigatórias para agentes de IA e pessoas colaboradoras neste repositório. Em caso de conflito entre velocidade e qualidade, **priorize sempre qualidade, segurança e clareza**.

---

## 1. Regra inegociável: "Todo erro vira teste"

Sempre que qualquer erro ou bug for encontrado — seja durante desenvolvimento, revisão, auditoria de regras de banco, CI ou uso real:

1. **Antes de corrigir o código**, escreva um teste automatizado em `tests/regression/NNN-descricao-curta.test.ts` (numeração sequencial de 3 dígitos, ex.: `001-reject-empty-allowlist.test.ts`).
2. Execute o teste e **confirme que ele falha** pelo motivo exato do bug.
3. Corrija a causa raiz no código ou nas regras de segurança.
4. Reexecute a suíte completa até ficar verde.
5. **Nunca apague** testes de regressão antigos sem um ADR explícito justificando a remoção da funcionalidade.

---

## 2. Fluxo de produto e UI: Figma primeiro

- Nenhuma tela nova entra em código antes de existir e ser aprovada no **Figma** (Fase 1: Design System; Fase 2: telas do Hub; Fase 4+: telas de cada app).
- Os tokens visuais (cores claro/escuro, tipografia, espaçamento, bordas e cores de destaque de cada app) devem vir do Design System compartilhado, nunca de valores mágicos espalhados nos componentes.
- Não adicione rodapés ou avisos na interface mencionando a stack técnica ("Feito com...", "Powered by...").

---

## 3. Segurança fail-closed (lições aplicadas)

1. **Allowlist dupla fail-closed:**
   - Se a allowlist de e-mails autorizados estiver vazia, ausente ou malformada, **negue 100% dos acessos** tanto na API (`verifyIdToken`) quanto nas regras `firestore.rules`. Jamais compare `undefined === undefined`.
   - Exija sempre `email_verified == true` no token verificado antes de autorizar acesso (especialmente relevante porque o login aceita e-mail/senha sem 2FA obrigatória).
2. **Identidade nunca vem do cliente:**
   - Nenhum endpoint pode aceitar `uid`, `email` ou `ownerId` enviados no body/query sem validar criptograficamente o Firebase ID Token via Admin SDK.
3. **Isolamento de dados por app e por dono:**
   - Cada aplicativo usa seu próprio banco **Cloud Firestore Enterprise** nomeado (`mylife-hub-db`, `mylife-estoque-db`, `mylife-escola-db`, `mylife-financeiro-db`, `mylife-jogo-db`).
   - Use identificadores opacos aleatórios (UUIDv7 ou IDs de ≥ 128 bits) e valide `ownerId == auth.uid` em todas as leituras e escritas.
   - Antes de publicar qualquer `firestore.rules`, a auditoria automatizada de regras deve atingir nota **≥ 4/5**.
4. **Anti-SSRF em health checks:**
   - O verificador de status do Hub só pode fazer requisições `HTTPS` para hosts explicitamente registrados nos manifestos validados e deve bloquear IPs privados (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), loopback (`127.0.0.0/8`, `::1`), link-local e o endpoint de metadata da nuvem (`169.254.169.254`, `metadata.google.internal`).
5. **Headers HTTP e tratamento de erros:**
   - Respostas HTTP devem incluir `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `frame-ancestors 'none'` e `Referrer-Policy`.
   - Erros retornados ao cliente devem ser genéricos e traduzidos, **sem stack traces** ou caminhos internos.
6. **Arquivos não confiáveis (ex.: OFX/CSV no Financeiro):**
   - Limite estrito de tamanho em bytes, número de linhas e tempo de parsing; parser puro sem `eval`, sem execução de comandos e sem acesso à rede; validação completa com **Zod**.
7. ** Dinheiro sempre em centavos inteiros:**
   - Nunca use `float`/`number` decimal para valores monetários. Armazene valores inteiros na menor unidade da moeda (ex.: centavos) junto do código ISO 4217 (`BRL`, `USD`).
8. **Scanners de segurança apenas em staging:**
   - Ferramentas como OWASP ZAP ou ARTEX **jamais** devem apontar para URLs de produção. Use exclusivamente o ambiente de staging isolado e abastecido com dados 100% sintéticos.

---

## 4. Restrições da plataforma (Google Cloud Starter Tier)

- **Deploy no Cloud Run:** sem `Dockerfile` e sem Cloud Build; empacotamento direto com runtime base `nodejs24`, escutando `process.env.PORT` em `0.0.0.0`.
- **Orçamento de serviços:** máximo de 10 serviços Cloud Run no projeto (planejados: Hub + Hub-staging + 4 apps = 6 serviços, restando margem de 4 para staging dos apps).
- **Zero segredos fixos e zero IDs hardcoded:** o código-fonte não pode conter IDs fixos do projeto GCP nem e-mails pessoais hardcoded. Use `.firebaserc` para o vínculo local/CLI do projeto e configuração validada em tempo de execução para que terceiros possam auto-hospedar sem editar código.
- **Supply chain:** mantenha `package-lock.json` versionado, fixe ferramentas externas por versão/tag exata (como Aurelius `v0.7.0`) e nunca ignore falhas de `npm audit` ou `gitleaks`.

---

## 5. Internacionalização (PT-BR + EN) e Documentação (Aurelius)

- Toda string visível na UI deve existir simultaneamente nos catálogos `pt-BR` e `en` (o CI falha se houver chave faltando em qualquer idioma).
- A documentação vive em **dois sites Aurelius independentes**:
  - `docs/pt-BR` (`"language": "pt-BR"`)
  - `docs/en` (`"language": "en"`)
- Ao criar ou alterar documentação de arquitetura, configuração ou operação:
  1. Atualize ambos os idiomas mantendo os mesmos `id` de documento.
  2. Nunca edite pastas `dist/` manualmente.
  3. Execute `npm run check` (`aurelius check` nos dois sites + verificações de paridade e repositório) antes de abrir commit/PR.
- Toda decisão arquitetural relevante exige um ADR em `docs/adr/NNNN-titulo.md` contendo obrigatoriamente uma seção **"Riscos aceitos"**.
