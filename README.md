# MyLife

> **[Read in English (README.en.md)](./README.en.md)**

**MyLife** é um **Hub pessoal modular** para centralizar, autenticar e monitorar softwares pessoais independentes — projetado do zero no **Figma**, com **segurança fail-closed**, **internacionalização nativa (PT-BR e EN)**, **documentação estruturada para humanos e agentes ([Aurelius](https://github.com/ArthurWillers/Aurelius))** e preparado para que **qualquer pessoa possa rodar a própria instância gratuitamente**.

---

## Visão geral

O MyLife funciona como portal central, catálogo configurável e painel de saúde para aplicativos independentes que compartilham a mesma identidade e o mesmo Design System, mas mantêm **bancos de dados isolados**:

| Ordem | Aplicativo | Escopo inicial | Banco dedicado | Status |
|---|---|---|---|---|
| 0 | **Hub** | Portal central, allowlist de acesso, catálogo modular e status dos apps | `mylife-hub-db` | Em fundação (Fase 0) |
| 1 | **Estoque** | Inventário doméstico: itens, locais, quantidades, validades e lista de compras | `mylife-estoque-db` | Planejado (Fase 4.1) |
| 2 | **Escola** | Obrigações de estudante: disciplinas, provas, trabalhos, prazos e notas | `mylife-escola-db` | Planejado (Fase 4.2) |
| 3 | **Financeiro** | Finanças pessoais: lançamentos manuais + importação gratuita de extratos OFX/CSV | `mylife-financeiro-db` | Planejado (Fase 4.3) |
| 4 | **Jogo** | Gestão de apostas: registro de apostas, controle de banca, resultados e ROI | `mylife-jogo-db` | Planejado (Fase 4.4) |

---

## Princípios de engenharia

1. **Figma primeiro:** o Design System (variáveis claro/escuro, tipografia, espaçamento, componentes e cor de destaque por app) e todas as telas são desenhados e aprovados no Figma antes da implementação.
2. **Segurança por padrão (fail-closed):**
   - Autenticação via **Firebase Authentication** (Login com Google + E-mail/Senha com verificação obrigatória de e-mail).
   - **Allowlist fail-closed** dupla (no backend via `verifyIdToken` e nas regras `firestore.rules`): se a allowlist não estiver configurada ou o e-mail verificado não constar nela, todo acesso é negado (`403`).
   - **Isolamento por banco:** cada aplicativo usa um banco **Cloud Firestore Enterprise** nomeado separado, evitando vazamento lateral entre módulos.
   - **Defesa em profundidade:** proteção anti-SSRF nos health checks (bloqueio de IPs privados, loopback e metadata `169.254.169.254`), headers HTTP estritos (CSP, HSTS, `nosniff`, `frame-ancestors 'none'`), IDs opacos e zero segredos no cliente.
3. **Todo erro vira teste ([`tests/regression/`](./tests/regression/README.md)):** qualquer bug encontrado exige primeiro um teste automatizado que falha reproduzindo o problema antes da correção.
4. **Modular e auto-hospedável:** nenhum ID de projeto ou e-mail de proprietário fica fixo no código-fonte. Toda configuração vem de manifestos validados por schema e variáveis de ambiente/configuração documentadas.
5. **Bilíngue desde o dia zero:** interface e documentação mantidas em **Português (`pt-BR`)** e **Inglês (`en`)**, com formatação monetária desacoplada do idioma e valores monetários sempre armazenados em **centavos inteiros**.

---

## Arquitetura resumida

- **Hospedagem:** Google Cloud Run (compatível com o **Google Cloud Starter Tier** gratuito, sem cartão de crédito).
- **Stack:** Node.js 24 + TypeScript (`strict`) + React + Vite.
- **Identidade:** Firebase Authentication compartilhado no mesmo projeto GCP.
- **Persistência:** Cloud Firestore Enterprise com bancos nomeados independentes e regras auditadas.
- **Documentação:** dois sites estáticos [Aurelius](https://github.com/ArthurWillers/Aurelius) (`docs/pt-BR` e `docs/en`) que geram HTML editorial, `llms.txt` e API JSON para agentes.

Consulte as decisões detalhadas e os riscos aceitos em [`docs/adr/`](./docs/adr/) e o modelo de ameaças em [`docs/threat-model.md`](./docs/threat-model.md).

---

## Roteiro de fases

| Fase | Foco | Estado |
|---|---|---|
| **Fase 0** | Fundação: projeto GCP, governança (`AGENTS.md`, `SECURITY.md`), ADRs, modelo de ameaças, docs Aurelius (PT-BR/EN) e CI | **Em andamento** |
| **Fase 1** | Design System completo no Figma | Pendente |
| **Fase 2** | Telas do Hub (desktop + mobile) e casca comum dos apps no Figma | Pendente |
| **Fase 3** | MVP do Hub em TypeScript/React/Node 24 + staging e produção no Cloud Run | Pendente |
| **Fase 4** | Aplicativos independentes, um por vez: Estoque → Escola → Financeiro → Jogo | Pendente |
| **Fase 5** | Hardening contínuo (testes de segurança apenas contra staging isolado com dados sintéticos) | Pendente |

---

## Comandos locais (Fase 0)

Requisitos: **Node.js >= 22** (Node.js 24 recomendado em produção e no CI).

```bash
# Instalar dependências travadas pelo package-lock.json
npm ci

# Validar sites de documentação (PT-BR e EN), links, paridade e estrutura do repositório
npm run check

# Gerar versão estática dos sites de documentação (docs/pt-BR/dist e docs/en/dist)
npm run docs:build
```

---

## Auto-hospedagem (rodando sua própria cópia)

Para rodar sua própria instância do MyLife:

1. Faça um fork ou clone deste repositório.
2. Copie [`.firebaserc.example`](./.firebaserc.example) sobre `.firebaserc` com o ID do seu próprio projeto Google Cloud / Firebase.
3. Configure os e-mails autorizados na sua configuração de allowlist (nunca no código-fonte).
4. Siga o guia de auto-hospedagem na documentação em [`docs/pt-BR/content/self-hosting.md`](./docs/pt-BR/content/self-hosting.md).

---

## Documentação e governança

- [Guia para agentes e regras inegociáveis (`AGENTS.md`)](./AGENTS.md)
- [Como contribuir (`CONTRIBUTING.md`)](./CONTRIBUTING.md)
- [Política de segurança (`SECURITY.md`)](./SECURITY.md)
- [Modelo de ameaças (`docs/threat-model.md`)](./docs/threat-model.md)
- [Registros de decisão de arquitetura (`docs/adr/`)](./docs/adr/)
- [Registro de testes de regressão (`tests/regression/`)](./tests/regression/README.md)

---

## Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](./LICENSE) para mais detalhes.
