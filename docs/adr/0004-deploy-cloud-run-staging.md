# ADR 0004: Estratégia de Deploy no Cloud Run e Ambiente de Staging Isolado

- **Status:** Aceito
- **Data:** 2026-12-21

## Contexto

Um dos pilares do **MyLife** — inspirado nos artigos de segurança prática de Fabio Akita sobre aplicações web e o framework **ARTEX** — é validar continuamente a postura de segurança da aplicação publicada (headers HTTP, autenticação fail-closed, proteção contra SSRF e IDOR), **sem jamais executar scanners ofensivos ou fuzzers contra o ambiente de produção** ou contra dados pessoais reais.

Ao mesmo tempo, precisamos respeitar as regras técnicas de deploy do Google Cloud Starter Tier (`--no-build`, `--max=1`, `--no-cpu-boost`, até 10 serviços Cloud Run na mesma região).

## Alternativas consideradas

1. **Apenas ambiente de produção + testes locais:** economiza serviços no Cloud Run, mas impede validar headers reais de borda, TLS, políticas de IAM/ADC e comportamento real do Cloud Run sem arriscar dados reais.
2. **Staging compartilhando o mesmo banco de produção:** inaceitável — qualquer teste automatizado ou scanner poderia poluir, corromper ou expor dados pessoais reais.
3. **Serviço Cloud Run de staging separado + banco Firestore de staging separado com dados 100% sintéticos:** reproduz fielmente o ambiente de produção sem tocar nos dados reais.

## Decisão

1. Manter separação estrita entre **Produção** e **Staging**:
   - Produção do Hub: serviço `mylife-hub` conectado ao banco `mylife-hub-db`, com subdomínio gratuito amigável `<subdominio>.cloud.run` (disponibilidade verificada via `--dry-run` na Fase 3).
   - Staging do Hub: serviço `mylife-hub-staging` conectado a um banco exclusivo `mylife-hub-staging-db`, abastecido **apenas com dados sintéticos gerados por seed**.
2. **Regra absoluta para ferramentas de varredura:**
   - Smoke tests pós-deploy e varreduras passivas/baseline (como OWASP ZAP Baseline na Fase 5) apontam **exclusivamente** para a URL de staging.
   - Caso o proprietário deseje executar auditoria ofensiva com o **ARTEX** oficial (`BaaRai/ARTEX`), ela deve ser rodada por conta própria em laboratório isolado apontando **exclusivamente** para staging ou instância local descartável — nunca contra produção.
3. **Orçamento de serviços Cloud Run (limite de 10 no Starter Tier):**
   - `mylife-hub` (1) + `mylife-hub-staging` (1) + 4 apps de produção (`estoque`, `escola`, `financeiro`, `jogo` = 4) totalizam **6 serviços**, preservando **4 vagas** para instâncias de staging do aplicativo que estiver em ciclo ativo de homologação.

## Consequências

- Validação real de segurança em infraestrutura idêntica à produção antes de promover mudanças críticas.
- Proteção integral dos dados pessoais, acadêmicos e financeiros reais do proprietário.

## Riscos aceitos

- **Cold start em escala para zero (`--max=1`, `--no-cpu-boost`):** após períodos sem acesso, a primeira requisição ao Cloud Run sofre atraso inicial de ~1 a 2 segundos enquanto a instância Node.js 24 desperta.
- **Gestão das 4 vagas extras de staging dos apps:** quando todos os 4 apps existirem, no máximo 4 serviços de staging de apps podem coexistir simultaneamente ao lado dos 6 serviços fixos dentro do limite gratuito de 10 serviços.
