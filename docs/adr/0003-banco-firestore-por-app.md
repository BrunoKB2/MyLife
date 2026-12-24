# ADR 0003: Persistência com Cloud Firestore Enterprise Isolado por Aplicativo

- **Status:** Aceito
- **Data:** 2026-12-21

## Contexto

Todos os módulos do **MyLife** (Hub, Estoque, Escola, Financeiro e Jogo) precisam de banco de dados persistente. Como os containers do Cloud Run possuem sistema de arquivos efêmero, bancos locais em arquivo (como SQLite) perdem dados quando a instância escala para zero.

No Google Cloud Starter Tier gratuito, duas opções gerenciadas estão disponíveis:
1. **Cloud Firestore Enterprise** (suporta múltiplos bancos nomeados independentes no mesmo projeto com `--free-tier-limited`).
2. **Firebase SQL Connect** (PostgreSQL gerenciado no Cloud SQL com Row-Level Security).

## Alternativas consideradas

1. **Firebase SQL Connect (PostgreSQL):** oferece SQL relacional e `JOIN`, excelente para relatórios complexos, mas no Starter Tier:
   - Limita o projeto a no máximo **2 instâncias** Cloud SQL (impedindo 1 instância isolada por aplicativo para 5 módulos + staging).
   - Exige acesso via SDK cliente Data Connect sem drivers PostgreSQL tradicionais no backend Node para fluxos server-side customizados (como importação e sanitização pesada de extratos OFX/CSV).
2. **Cloud Firestore Enterprise com banco único compartilhado:** simples, mas mistura coleções de todos os apps sob um único arquivo `firestore.rules`, aumentando o raio de impacto de qualquer erro em regras.
3. **Cloud Firestore Enterprise com um banco nomeado separado por aplicativo:** isola completamente os dados e as regras `firestore.rules` de cada módulo, permite acesso seguro pelo backend Node via Firebase Admin SDK (usando credenciais nativas ADC do Cloud Run) e cabe confortavelmente nas cotas gratuitas de uso pessoal.

## Decisão

Adotar **Cloud Firestore Enterprise** com **bancos nomeados independentes por aplicativo** (criados com `--free-tier-limited` na região canônica do projeto):

- `mylife-hub-db` (Hub)
- `mylife-estoque-db` (Estoque)
- `mylife-escola-db` (Escola)
- `mylife-financeiro-db` (Financeiro)
- `mylife-jogo-db` (Jogo)
- Bancos dedicados equivalentes `*-staging-db` para homologação com dados sintéticos.

Regras complementares obrigatórias de modelagem:
- Todo documento persistido é validado com **Zod** e inclui um campo inteiro `schemaVersion` para evolução segura de formato.
- Todo documento de usuário inclui `ownerId` igual ao `auth.uid` autenticado e usa IDs opacos aleatórios (nunca sequenciais).
- Valores monetários (Financeiro, Jogo, Estoque) são armazenados exclusivamente como **inteiros em centavos** + código de moeda ISO 4217 (`BRL`, `USD`).
- Todo arquivo `firestore.rules` deve atingir nota **≥ 4/5** em auditoria dedicada antes de qualquer deploy.

## Consequências

- Uma falha de regra ou bug no app `Jogo`, por exemplo, jamais expõe documentos do `Financeiro` ou da `Escola`.
- Coleções sensíveis processadas pelo servidor (como lotes de importação OFX/CSV ou configurações administrativas) podem bloquear escrita direta do cliente (`allow write: if false;`) e ser gravadas apenas pelo backend Node validado.
- Quem auto-hospedar o MyLife pode provisionar apenas os bancos dos módulos que desejar ativar.

## Riscos aceitos

- **Ausência de `JOIN` relacional e transações SQL complexas:** relatórios consolidados (ex.: fluxo de caixa mensal ou ROI por período) precisam usar agregações nativas do Firestore (`count`, `sum`, `average`), documentos de resumo transacionais ou cálculo em memória no backend Node (plenamente viável para escala pessoal de milhares de registros). Caso um módulo específico exija SQL relacional no futuro, poderá adotar SQL Connect mediante novo ADR dedicado.
- **Cota gratuita compartilhada no projeto:** os bancos nomeados `--free-tier-limited` dividem a franquia diária gratuita de leituras e escritas do projeto GCP — suficiente com grande folga para uso individual, exigindo apenas paginação padrão nas listagens.
