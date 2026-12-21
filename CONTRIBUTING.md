# Guia de Contribuição / Contributing Guide

Obrigado pelo interesse em contribuir ou adaptar o **MyLife**! Este guia resume o fluxo de trabalho em Português e Inglês.

---

## Português (PT-BR)

### 1. Fluxo de branches e Pull Requests

- Nunca faça push direto na branch `main`.
- Crie branches curtas e focadas por fase ou entrega (ex.: `fase-0/fundacao`, `feat/hub-catalog`, `fix/allowlist-trim`).
- Todo PR deve passar em todos os checks do GitHub Actions antes do merge.

### 2. Política obrigatória: "Todo erro vira teste"

Encontrou um bug? Siga **sempre** a ordem Red → Green:

1. Crie um teste em [`tests/regression/`](./tests/regression/README.md) com o próximo número disponível (`NNN-descricao-curta.test.ts`).
2. Rode o teste e confirme que ele **falha** reproduzindo o bug.
3. Implemente a correção mínima e limpa.
4. Rode `npm run check` e confirme que todos os testes e validações passam.

### 3. Paridade bilíngue (PT-BR + EN)

- Textos de interface devem existir em `pt-BR` e `en`.
- Alterações na documentação técnica devem atualizar [`docs/pt-BR`](./docs/pt-BR) e [`docs/en`](./docs/en) mantendo os mesmos `id` de página no frontmatter do Aurelius.
- Decisões de arquitetura ficam em [`docs/adr/`](./docs/adr/) e devem incluir explicitamente a seção **Riscos aceitos**.

### 4. Verificação local antes de abrir PR

```bash
npm ci
npm run check
```

---

## English (EN)

### 1. Branching and Pull Request workflow

- Never push directly to `main`.
- Create focused branches per phase or change (e.g., `fase-0/fundacao`, `feat/hub-catalog`, `fix/allowlist-trim`).
- Every PR must pass all GitHub Actions checks before merging.

### 2. Mandatory policy: "Every bug becomes a test"

Found a bug? Always follow the Red → Green order:

1. Create a regression test under [`tests/regression/`](./tests/regression/README.md) using the next 3-digit number (`NNN-short-slug.test.ts`).
2. Run the test and verify that it **fails** reproducing the exact defect.
3. Implement a clean root-cause fix.
4. Run `npm run check` and verify every check passes.

### 3. Bilingual parity (PT-BR + EN)

- UI strings must be present in both `pt-BR` and `en`.
- Documentation updates must keep [`docs/pt-BR`](./docs/pt-BR) and [`docs/en`](./docs/en) synchronized with matching Aurelius frontmatter `id` slugs.
- Architectural decisions live in [`docs/adr/`](./docs/adr/) and must explicitly document **Accepted risks**.

### 4. Local verification before opening a PR

```bash
npm ci
npm run check
```
