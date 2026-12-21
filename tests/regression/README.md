# Testes de Regressão / Regression Tests (`tests/regression/`)

Este diretório armazena a memória imunológica do **MyLife**: **todo bug encontrado no projeto ganha um teste automatizado aqui antes de ser corrigido**.

---

## Convenção de nomes

```text
tests/regression/NNN-descricao-curta-em-ingles.test.ts
```

Exemplos:
- `001-reject-empty-owner-allowlist.test.ts`
- `002-block-ssrf-cloud-metadata-ip.test.ts`
- `003-reject-unverified-email-password-login.test.ts`

---

## Protocolo obrigatório (Red → Green)

1. **Reproduzir (Red):** escreva o teste descrevendo no cabeçalho qual foi o bug, onde acontecia e qual invariante de segurança ou produto foi violada. Rode a suíte e confirme que o teste **falha**.
2. **Corrigir (Green):** altere apenas o necessário no código ou nas regras de banco para eliminar a causa raiz.
3. **Travar no CI:** confirme que toda a suíte passa. O teste permanece versionado permanentemente para impedir regressões futuras.

Consulte [`AGENTS.md`](../../AGENTS.md) para todas as invariantes de qualidade e segurança do projeto.
