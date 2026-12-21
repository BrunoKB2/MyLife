# ADR 0005: Documentação Estática Bilíngue para Humanos e Agentes com Aurelius

- **Status:** Aceito
- **Data:** 2026-12-21

## Contexto

O **MyLife** será desenvolvido em fases espaçadas no tempo (Hub primeiro, seguido em sessões separadas por Estoque, Escola, Financeiro e Jogo) e com auxílio contínuo de agentes de codificação, além de precisar ser compreensível para terceiros que queiram rodar suas próprias instâncias em Português ou Inglês.

O usuário indicou o framework estático **[Aurelius](https://github.com/ArthurWillers/Aurelius)** (`@avw/aurelius`), que compila documentos Markdown com frontmatter semântico e diagramas declarativos em:
1. Um site HTML editorial leve para leitura humana;
2. Projeções estruturadas para agentes de IA (`llms.txt`, `llms-full.txt`, `markdown/{id}.md`, `api/manifest.json` e `api/search-index.json`);
3. Validação estrita de integridade de links (`doc:`), relacionamentos (`related`) e proveniência (`source_refs`) via `aurelius check`.

## Alternativas consideradas

1. **Apenas arquivos Markdown soltos no repositório:** simples, porém sem validação automática de grafo/proveniência, sem diagramas verificados e sem índice estruturado (`llms.txt` / JSON API) pronto para agentes.
2. **Docusaurus / VitePress:** maduros para leitura humana, mas mais pesados e sem o contrato nativo de API de seções + `source_refs` verificados para agentes.
3. **Aurelius fixado em versão exata (`v0.7.0`) com dois sites paralelos (`docs/pt-BR` e `docs/en`):** atende humanos e agentes, valida referências reais a arquivos do repositório e roda sobre o mesmo Node.js já adotado na stack.

## Decisão

1. Adotar **Aurelius `v0.7.0`** como ferramenta de documentação de desenvolvimento (`devDependencies`), instalada via **tarball HTTPS imutável do commit exato** (`33e8271ca864fc19d10aae5f82d1b53857ef079b`, correspondente à tag `v0.7.0`), com hash criptográfico `sha512-` gravado no `package-lock.json` e `.npmrc` mantendo `allow-git=none` e `allow-remote=root` (compatível com as proteções de supply chain do npm 12+ sem permitir URLs remotas transitivas nem seletores flutuantes `#semver:*`).
2. Como o Aurelius traduz apenas a moldura da própria interface (`"language": "pt-BR"` vs `"language": "en"`) e não o conteúdo autoral, manter **dois sites independentes e espelhados**:
   - `docs/pt-BR/` (`"language": "pt-BR"`)
   - `docs/en/` (`"language": "en"`)
3. Garantir no CI:
   - `aurelius check --site docs/pt-BR`
   - `aurelius check --site docs/en`
   - Verificação automatizada de paridade exigindo que o conjunto de `id` de documentos em `docs/pt-BR/content/` seja idêntico ao de `docs/en/content/`.
4. Nunca versionar os diretórios gerados `dist/` no Git.

## Consequências

- Qualquer pessoa ou agente futuro encontra imediatamente o contexto completo e validado do sistema, com rastreabilidade (`source_refs`) apontando para os ADRs, o modelo de ameaças e os arquivos de governança reais.
- Links internos quebrados ou referências a arquivos inexistentes falham imediatamente no `npm run check`.

## Riscos aceitos

- **Maturidade e manutenção única do Aurelius:** o Aurelius é um projeto recente (`v0.7.0`) mantido por um único autor. Mitigamos o risco de supply chain e de quebra inesperada de três formas:
  1. Dependência restrita a tempo de build da documentação (nunca executa no servidor de produção do Hub ou dos apps);
  2. Fixação imutável de commit SHA e integridade no `package-lock.json` instalada via `npm ci`;
  3. Conteúdo autoral escrito em Markdown padrão com frontmatter simples, permitindo migração trivial caso necessário no futuro.
