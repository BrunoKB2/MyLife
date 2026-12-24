# ADR 0001: Stack Node.js 24 + TypeScript + React no Google Cloud Run (Starter Tier)

- **Status:** Aceito
- **Data:** 2026-12-21

## Contexto

O **MyLife** precisa hospedar um Hub central e 4 aplicativos futuros (**Estoque**, **Escola**, **Financeiro** e **Jogo**) com custo zero real (sem exigir cartão de crédito nem renovação paga de VPS ou domínio), fluxo de interface desenhado primeiro no **Figma**, alta qualidade automatizada de testes e facilidade para que terceiros rodem suas próprias instâncias.

Durante o planejamento inicial, avaliamos hospedar em VPS via GitHub Student Pack com **Ruby on Rails 8.1**, valorizando seus padrões nativos de segurança. Porém:
1. Os créditos gratuitos da DigitalOcean no Student Pack encerraram em agosto de 2026, e alternativas exigiriam custo recorrente após o crédito inicial.
2. A conta Google do projeto mostrou-se elegível ao **Google Cloud Starter Tier** gratuito, que inclui Cloud Run, Cloud Firestore Enterprise, Firebase Authentication e URLs `.cloud.run` sem cartão.
3. O **Starter Tier** bloqueia `Dockerfile` e Cloud Build; o deploy direto (`--no-build`) suporta exclusivamente os runtimes gerenciados `nodejs24`, `python314` e `go126` — não há runtime Ruby sem upgrade pago (`BYOP`).

## Alternativas consideradas

1. **Ruby on Rails 8.1 em VPS ou GCP pago (`BYOP`):** excelentes convenções de segurança, mas incompatível com o plano gratuito sem cartão do Google Cloud e exigiria manter sistema operacional/VPS pago.
2. **Go 1.26 + React:** binário enxuto e rápido, porém divide o projeto em duas linguagens/ecossistemas (Go no servidor, TypeScript no frontend, testes e documentação).
3. **Node.js 24 + TypeScript (`strict`) + React + Vite no Cloud Run Starter Tier:** suportado nativamente pelo deploy `--no-build` (`nodejs24`), unifica 100% do código, testes (`Vitest` + `Playwright`), schemas (`Zod`) e ferramentas de documentação (`Aurelius`) em um único ecossistema TypeScript, além de ter tradução direta a partir dos componentes e variáveis do Figma.

## Decisão

Adotar **Node.js 24 + TypeScript (`strict: true`) + React + Vite**, empacotado para execução direta no **Google Cloud Run** (`--base-image=nodejs24`) dentro da região canônica `us-west2` do projeto Starter Tier.

## Consequências

- Uma única linguagem e cadeia de ferramentas (`tsc`, `ESLint`, `Vitest`, `Playwright`, `Zod`) cobre frontend, backend, scripts de CI e validação de manifestos.
- Tradução direta de tokens e componentes do Figma para variáveis CSS e componentes React tipados no pacote compartilhado do projeto.
- Como Node.js não traz todas as proteções opinativas do Rails por padrão, headers HTTP estritos, validação de esquemas, verificação de tokens e políticas fail-closed são implementados explicitamente no kit compartilhado e verificados por testes automatizados obrigatórios.

## Riscos aceitos

- **Latência geográfica (~150 ms RTT Brasil ↔ `us-west2`):** o Google Cloud Starter Tier não oferece região em São Paulo (`southamerica-east1`). Para uso pessoal e de baixa concorrência, a latência adicional é aceitável.
- **Teto de 10 serviços Cloud Run no Starter Tier:** o orçamento de serviços (Hub + Hub-staging + 4 apps = 6 serviços, sobrando 4 vagas) precisa ser gerido com disciplina; se no futuro ultrapassar 10 serviços simultâneos, será necessário consolidar rotas ou fazer upgrade do projeto.
- **Sem `Dockerfile` customizado nem binários nativos de SO:** todas as dependências do projeto devem ser JavaScript/TypeScript puro compatíveis com a imagem base `nodejs24`.
- **Sem domínio próprio de terceiros (`.com`/`.me`) no plano gratuito:** utilizaremos os subdomínios gratuitos `<nome>.cloud.run` e `.run.app` até eventual upgrade opcional.
