# Modelo de Ameaças do MyLife (Threat Model)

- **Versão:** 1.0 (Fase 0 — Fundação)
- **Última atualização:** 2026-12-21
- **Referências:** [`AGENTS.md`](../AGENTS.md) · [`SECURITY.md`](../SECURITY.md) · [`docs/adr/`](./adr/)

Este documento mapeia os ativos protegidos, as fronteiras de confiança, o catálogo de ameaças (baseado em STRIDE e nas lições práticas de engenharia segura para aplicações web modernas) e os controles verificáveis por testes automatizados.

---

## 1. Ativos a proteger

| Ativo | Sensibilidade | Impacto em caso de comprometimento |
|---|---|---|
| **Identidade e sessão do proprietário** | Crítica | Acesso total aos módulos pessoais conectados ao Hub |
| **Dados do Financeiro e Jogo** | Alta | Exposição ou adulteração de histórico financeiro, extratos e gestão de banca |
| **Dados da Escola e Estoque** | Média-Alta | Exposição de rotina acadêmica, prazos, notas e inventário residencial |
| **Configuração do Hub (allowlist e catálogo)** | Crítica | Inclusão de usuário não autorizado ou redirecionamento/SSRF para hosts maliciosos |
| **Credenciais da infraestrutura GCP (ADC)** | Crítica | Leitura/escrita administrativa nos bancos do projeto caso exfiltradas via SSRF |
| **Pipeline de CI e cadeia de suprimentos** | Alta | Injeção de código malicioso durante build, testes ou deploy |

---

## 2. Fronteiras de confiança

```mermaid
flowchart TB
    subgraph Internet["Zona Não Confiável (Internet Pública)"]
        Browser["Navegador do Usuário / Atacante"]
        UntrustedFile["Arquivos Externos (OFX / CSV)"]
    end

    subgraph GCP["Projeto Google Cloud Starter Tier (us-west2)"]
        Auth["Firebase Authentication"]
        subgraph Run["Serviços Cloud Run (Node.js 24)"]
            Hub["mylife-hub"]
            Apps["Estoque / Escola / Financeiro / Jogo"]
            Staging["mylife-hub-staging (Dados Sintéticos)"]
        end
        subgraph Data["Cloud Firestore Enterprise (Bancos Isolados)"]
            DBHub[("mylife-hub-db")]
            DBApps[("mylife-*-db (1 por app)")]
            DBStage[("mylife-*-staging-db")]
        end
        Meta["GCP Metadata Server (169.254.169.254)"]
    end

    Browser -->|"Fronteira 1: HTTPS + ID Token"| Hub & Apps & Staging
    UntrustedFile -->|"Fronteira 2: Upload / Parser"| Apps
    Hub & Apps -->|"Fronteira 3: verifyIdToken"| Auth
    Hub -->|"Fronteira 4: Health Check HTTPS restrito"| Apps
    Hub -.->|"BLOQUEADO (Anti-SSRF)"| Meta
    Hub --> DBHub
    Apps --> DBApps
    Staging --> DBStage
```

1. **Fronteira 1 — Internet ↔ Cloud Run / Firestore:** todo tráfego externo é considerado hostil até que o Firebase ID Token seja validado criptograficamente, `email_verified == true` seja confirmado e o e-mail conste na allowlist não vazia.
2. **Fronteira 2 — Arquivos externos ↔ Parser de aplicação:** arquivos importados pelo próprio usuário (como extratos bancários OFX/CSV no futuro módulo Financeiro) podem estar corrompidos ou conter payloads maliciosos.
3. **Fronteira 3 — Serviços entre si e bancos de dados:** cada aplicativo enxerga apenas seu próprio banco nomeado; o staging jamais acessa bancos de produção.
4. **Fronteira 4 — Health Checker do Hub ↔ Rede:** requisições originadas pelo servidor do Hub para checar disponibilidade dos apps nunca podem alcançar a rede interna ou o servidor de metadata do GCP (`169.254.169.254`).

---

## 3. Catálogo de ameaças, controles e testes obrigatórios

| ID | Categoria STRIDE | Ameaça / Cenário de falha | Controle obrigatório no MyLife | Verificação automatizada |
|---|---|---|---|---|
| **T01** | Elevation of Privilege | **Bypass por configuração vazia (`nil == nil` / fail-open):** allowlist não configurada aceita `undefined === undefined` e libera acesso público | **Fail-closed duplo:** função de autorização na API e helper nas `firestore.rules` rejeitam imediatamente se a allowlist estiver ausente, vazia ou se `auth == null` | Testes unitários e de integração com allowlist vazia, `null`, sem token e com conta externa ⇒ `403` |
| **T02** | Spoofing | **Comprometimento de conta por senha sem 2FA ou auto-cadastro de terceiros:** atacante cria conta no Firebase Auth do projeto público tentando entrar no Hub | Allowlist estrita de e-mails autorizados + exigência `email_verified == true` + proteção anti-enumeração e rate limit do Firebase Auth | Testes garantindo que usuário autenticado no Firebase mas fora da allowlist (ou com `email_verified: false`) recebe `403` na API e `PERMISSION_DENIED` no Firestore |
| **T03** | Tampering / Spoofing | **Falsificação de identidade no payload:** cliente envia `uid` ou `ownerId` arbitrário no JSON da requisição | Servidor ignora/rejeita `uid`/`ownerId` vindos do cliente e extrai identidade exclusivamente do token verificado via `verifyIdToken` | Teste enviando `ownerId` de outro usuário no body ⇒ rejeitado ou sobrescrito pelo `uid` do token |
| **T04** | Information Disclosure | **Vazamento lateral entre módulos:** bug em um app menor (ex.: Jogo) expõe registros do Financeiro | Um banco **Cloud Firestore Enterprise** nomeado separado por app + auditoria automatizada de `firestore.rules` com nota mínima **4/5** antes do deploy | Auditoria de regras por banco + testes cruzados de permissão |
| **T05** | Information Disclosure / Tampering | **IDOR (Insecure Direct Object Reference):** enumeração de IDs sequenciais (`1, 2, 3`) ou leitura de documento alheio | IDs opacos aleatórios (UUIDv7 / ≥ 128 bits) + cláusula obrigatória `ownerId == auth.uid` em todas as consultas e mutações | Testes tentando `GET/PATCH/DELETE` em ID válido pertencente a outro `uid` ⇒ negado |
| **T06** | Information Disclosure / Elevation | **SSRF no Health Check do Hub:** URL maliciosa faz o container Cloud Run consultar `http://169.254.169.254/computeMetadata/v1/...` e vazar token da Service Account | Apenas `https://`; host deve pertencer estritamente aos manifestos validados; resolução DNS/IP bloqueia loopback (`127.0.0.0/8`, `::1`), RFC1918, link-local (`169.254.0.0/16`) e IPv6 privado; redirecionamentos HTTP desativados (`redirect: 'error'`) | Testes dedicados tentando checar `169.254.169.254`, `metadata.google.internal`, `127.0.0.1`, `10.0.0.1` e redirecionamento `302` ⇒ bloqueado antes do socket |
| **T07** | Tampering / Info Disclosure | **XSS, Clickjacking, MIME sniffing e vazamento de stack trace:** resposta de erro expõe caminhos internos ou scripts injetados rodam no navegador | Headers estritos (`Content-Security-Policy` sem `unsafe-eval`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin`), React escaping e handler global de erros sem stack trace | Teste de integração inspecionando todos os headers HTTP e o corpo de respostas `4xx`/`5xx` |
| **T08** | Denial of Service / Tampering | **Upload de extrato OFX/CSV malformado ou gigante (Financeiro):** exaustão de memória/CPU (ReDoS/billion laughs) ou injeção de fórmulas CSV (`=CMD(...)`) | Teto rígido de bytes, linhas e timeout; parser linear sem `eval`/rede; validação **Zod**; neutralização de prefixos perigosos (`=`, `+`, `-`, `@`) em exportações CSV; valores em centavos inteiros | Suíte de fuzzing/limites com arquivos truncados, gigantes, binários e com fórmulas CSV |
| **T09** | Tampering | **Ataque de supply chain ou vazamento de credenciais no Git:** dependência alterada via tag mutável ou segredo commitado por engano | `package-lock.json` obrigatório via `npm ci`, Aurelius travado no commit exato da `v0.7.0`, Dependabot semanal, `npm audit` e `gitleaks` bloqueantes no GitHub Actions | Workflow de CI falha automaticamente em vulnerabilidade conhecida ou segredo detectado |
| **T10** | Denial of Service / Tampering | **Poluição ou dano em produção por scanners automatizados:** execução acidental de DAST/fuzzers contra o ambiente real | Serviço `mylife-hub-staging` e banco `mylife-hub-staging-db` totalmente separados e populados apenas com dados sintéticos; scanners proibidos contra URLs de produção | Verificação de target nos scripts de homologação garantindo sufixo `-staging` ou `localhost` |

---

## 4. Riscos residuais aceitos

Os riscos aceitos conscientemente nesta arquitetura estão detalhados nos respectivos ADRs:

1. **Login por e-mail/senha sem 2FA própria** ([ADR 0002](./adr/0002-identidade-firebase-auth-allowlist.md)): mitigado por allowlist restrita, verificação obrigatória de e-mail, proteções anti-força-bruta do Firebase e recomendação de uso prioritário do Login com Google.
2. **Sessão web isolada por origem caso sejam usados subdomínios `.cloud.run` distintos** ([ADR 0002](./adr/0002-identidade-firebase-auth-allowlist.md)): avaliada na Fase 3 frente a roteamento sob origem única.
3. **Dependência de build de documentação em ferramenta jovem (`@avw/aurelius` `v0.7.0`)** ([ADR 0005](./adr/0005-docs-aurelius.md)): isolada fora do runtime de produção e travada por hash criptográfico no `package-lock.json`.
