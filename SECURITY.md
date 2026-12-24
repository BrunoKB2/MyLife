# Política de Segurança / Security Policy

## Versões suportadas / Supported versions

| Versão / Version | Suportada / Supported |
|---|---|
| `main` (desenvolvimento ativo / active development) | Sim / Yes |

---

## Como relatar uma vulnerabilidade / Reporting a vulnerability

**PT-BR:**
- **Não abra uma Issue pública** para relatar falhas de segurança.
- Utilize o recurso **Private Vulnerability Reporting** na aba **Security → Advisories → Report a vulnerability** deste repositório no GitHub:
  https://github.com/BrunoKB2/MyLife/security/advisories/new
- Inclua passos claros para reprodução, impacto estimado e ambiente testado. Toda vulnerabilidade confirmada receberá um teste automatizado de regressão antes da publicação da correção.

**EN:**
- **Do not open a public GitHub Issue** for security vulnerabilities.
- Please use **GitHub Private Vulnerability Reporting** under **Security → Advisories → Report a vulnerability**:
  https://github.com/BrunoKB2/MyLife/security/advisories/new
- Include clear reproduction steps, estimated impact, and affected component. Every confirmed vulnerability receives an automated regression test prior to releasing the fix.

---

## Regras para testes de segurança / Security scanning rules

1. **Nunca execute scanners automatizados (OWASP ZAP, ARTEX, fuzzers ou DAST) contra ambientes de produção** ou contra serviços de terceiros sem autorização explícita.
2. Qualquer varredura automatizada deve ser executada **exclusivamente contra um ambiente de staging isolado**, configurado com banco de dados separado e **dados 100% sintéticos**.
3. Nunca faça commit de segredos, chaves privadas, tokens OAuth, cookies de sessão ou dados financeiros/pessoais reais no repositório. O pipeline executa varredura automática de segredos (`gitleaks`) e auditoria de dependências (`npm audit`) a cada Pull Request.

Consulte o modelo completo de ameaças em [`docs/threat-model.md`](./docs/threat-model.md).
