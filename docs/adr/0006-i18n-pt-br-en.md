# ADR 0006: Internacionalização Nativa (PT-BR e EN) Desacoplada de Moeda

- **Status:** Aceito
- **Data:** 2026-12-21

## Contexto

O **MyLife** é construído para uso diário no Brasil, mas projetado como software aberto (MIT) para que qualquer pessoa — no Brasil ou no exterior — possa auto-hospedar e utilizar a plataforma. Adicionar internacionalização (i18n) apenas depois que várias telas já existem costuma gerar textos esquecidos no código, quebras de layout e bugs sutis de formatação numérica/monetária.

## Alternativas consideradas

1. **Apenas Português agora e tradução futura:** mais rápido no curtíssimo prazo, porém gera retrabalho pesado em todos os componentes e na documentação quando os 4 apps existirem.
2. **Tradução automática acoplada a moeda/fuso:** perigoso em sistemas financeiros e de apostas — trocar o idioma da interface de Português para Inglês jamais pode transformar `R$ 100,00` em `US$ 100.00`.
3. **i18n tipado (`pt-BR` e `en`) desde o dia zero, com idioma de interface estritamente separado de moeda e fuso horário:** garante cobertura de 100% verificada no CI sem distorcer dados financeiros.

## Decisão

1. Suportar oficialmente **Português do Brasil (`pt-BR`)** e **Inglês (`en`)** desde o início tanto na interface quanto na documentação (`README.md`/`README.en.md` e `docs/pt-BR`/`docs/en`).
2. Manter catálogos de tradução tipados no pacote compartilhado, validados por teste automatizado no CI que **falha o build se qualquer chave existir em um idioma e faltar no outro**.
3. **Desacoplar idioma da UI de moeda e localização de dados:**
   - O idioma (`pt-BR` ou `en`) altera textos da interface e convenções de exibição (`1.234,56` vs `1,234.56`), mas **nunca altera a moeda intrínseca de um lançamento** (que sempre carrega seu próprio código ISO 4217, como `BRL` ou `USD`, e valor inteiro em centavos).
   - Datas e prazos são persistidos em UTC / ISO 8601 e exibidos no fuso configurado pelo usuário (padrão `America/Sao_Paulo` na configuração de exemplo brasileira, totalmente ajustável por quem auto-hospedar).

## Consequências

- Layout no Figma já considera variações de comprimento entre palavras em Português e Inglês.
- Nenhum texto visível ao usuário é escrito diretamente ("hardcoded") dentro de componentes React ou mensagens de erro públicas da API.

## Riscos aceitos

- **Custo contínuo de autoria dupla:** toda nova tela, mensagem de erro e página de documentação no Aurelius exige escrita e revisão nos dois idiomas antes de o PR ficar verde no CI.
