# Controle do programa de influenciadoras

Mantido pelo agente `divulgacao-influenciadoras`. Criado em 10/12/2026 para a rodada de DMs de
11 e 12/12. Material de abordagem: `marketing/saidas/2026-12-10-abordagem-influenciadoras.md`.
Resultado (coluna final) vem do `divulgacao-medicao`.

**Nomes em branco de propósito**: a escolha dos perfis é do Daniel; nenhuma criadora real é
nomeada aqui por nós. Preencher a coluna "Criadora" ao enviar a DM.

> **Este arquivo é a única tradução de `i<nn>` → @ da criadora.** No link, no nome de arquivo de
> vídeo e em qualquer campo que vá para plataforma de anúncio entra **só o código** (`i01`…`i15`).
> Por quê, para quem preencher isto em janeiro não desfazer: o `utm_*` do link é repassado pela
> página `baixar.html` ao referrer da Play, lido pelo app e gravado **por conta** em
> `users.origem_fonte / origem_meio / origem_campanha / origem_conteudo`
> (`plano-de-midia.md` 6.1 e 6.3). Como esta tabela separa as criadoras por nicho e dois nichos
> são "tentante" e "maternidade", um `utm_campaign=influ-<@ dela>` etiquetaria cada conta vinda
> dela com uma **inferência de intenção reprodutiva sobre pessoa identificável** — proibido em
> `plano-de-midia.md` 6.4 e em AGENTS.md ("Sem dados de saúde no painel"). De quebra, o @ da
> parceira também deixa de aparecer nos relatórios do Google e da Meta, o que é melhor para ela.
> O motivo da cortesia no admin (`influ:<nome>`) **pode** continuar com o nome: é campo interno
> do painel e não vai para `users.origem_*`.

## Tabela

**O código não se renumera.** Ele é atribuído uma vez, fica colado na criadora e não muda se
alguém reordenar, filtrar ou apagar linhas: código de linha desistente fica **aposentado** (não
se reaproveita) e criadora nova entra no próximo número livre (`i16`, `i17`, … no mesmo formato
de dois dígitos). Reutilizar número misturaria os cadastros de duas criadoras no mesmo
`utm_campaign`.

| Código | Criadora (@) | Tier | Nicho | Persona | Status | Cortesia concedida | Prazo da entrega | Link UTM (`utm_campaign` / `utm_content`) | Data da postagem | Resultado |
|---|---|---|---|---|---|---|---|---|---|---|
| i01 | | | ciclo/TPM | Carol | a listar | — | — | `influ-i01` / `i01_<peça>` | — | — |
| i02 | | | tentante | Fernanda | a listar | — | — | `influ-i02` / `i02_<peça>` | — | — |
| i03 | | | nutrição feminina | Carol | a listar | — | — | `influ-i03` / `i03_<peça>` | — | — |
| i04 | | | treino e corpo | Carol | a listar | — | — | `influ-i04` / `i04_<peça>` | — | — |
| i05 | | | maternidade | Fernanda | a listar | — | — | `influ-i05` / `i05_<peça>` | — | — |
| i06 | | | autocuidado | Carol | a listar | — | — | `influ-i06` / `i06_<peça>` | — | — |
| i07 | | | humor do cotidiano | Carol | a listar | — | — | `influ-i07` / `i07_<peça>` | — | — |
| i08 | | | saúde da mulher (fala técnica) | a definir | a listar | — | — | `influ-i08` / `i08_<peça>` | — | — |
| i09 | | | | | a listar | — | — | `influ-i09` / `i09_<peça>` | — | — |
| i10 | | | | | a listar | — | — | `influ-i10` / `i10_<peça>` | — | — |
| i11 | | | | | a listar | — | — | `influ-i11` / `i11_<peça>` | — | — |
| i12 | | | | | a listar | — | — | `influ-i12` / `i12_<peça>` | — | — |
| i13 | | | | | a listar | — | — | `influ-i13` / `i13_<peça>` | — | — |
| i14 | | | | | a listar | — | — | `influ-i14` / `i14_<peça>` | — | — |
| i15 | | | | | a listar | — | — | `influ-i15` / `i15_<peça>` | — | — |

`i01` a `i08`: uma por nicho, com DM pronta no arquivo de abordagem. `i09` a `i15`: as 7 DMs do
dia 12/12, reaproveitando o modelo do nicho que responder melhor (meta do `cronograma.md`:
15 abordadas, 5 fechadas).

## Como preencher

- **Tier** (`influenciadoras-e-ugc.md` 1.1): `nano` (1 mil a 10 mil), `micro` (10 mil a 50 mil),
  `media` (50 mil a 300 mil, só fase 2), `saude` (profissional). Anotar também a visualização
  média dos últimos reels quando ela mandar — é por ela que se negocia, não por seguidor.
- **Status**, nesta ordem: `a listar` → `listada` → `abordada` (data) → `respondeu` →
  `fechada` → `postou` → `encerrada` (ou `recusou` / `sem resposta` após 7 dias).
- **Cortesia concedida**: o que foi aplicado no admin e o motivo usado. Padrão da permuta:
  `sem prazo · motivo influ:<nome>`. Marcar também as cortesias de 30 dias das seguidoras:
  `30d × N (lote do formulário, DD/MM)`.
- **Prazo da entrega**: 2 semanas a contar do aviso de "pode postar" (que só sai depois da
  aprovação em produção). Escrever a data combinada, não "2 semanas".
- **Link UTM** (padrão de `plano-de-midia.md` 6.1 e
  `marketing/saidas/2026-12-10-medicao-utm-e-planilha.md` 1.1 e 1.8): **código, nunca o nome nem
  o @**.
  `https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=influ&utm_medium=bio&utm_campaign=influ-i<nn>&utm_content=i<nn>_bio`
  — `<nn>` é o código da linha dela nesta tabela, com dois dígitos. Um link por peça combinada:
  `utm_medium` = `bio` / `stories` / `reels` e `utm_content` = `i<nn>_<peça>`. Exemplo pronto
  (criadora `i03`, primeiro stories):
  `...?utm_source=influ&utm_medium=stories&utm_campaign=influ-i03&utm_content=i03_stories-01`.
  Na tabela basta `influ-i<nn>` / `i<nn>_<peça>`; o link inteiro se monta a partir deles.
  Nada de `utm_term` em link nenhum.
- **Nome dos arquivos de vídeo que ela mandar**: também em código, `i<nn>_<peça>.mp4`
  (ex.: `i03_reels-01.mp4`) — `utm_content` é o nome do arquivo do criativo sem a extensão
  (medição 1.1), então @ ou nicho no nome do arquivo volta a entrar no link pela porta de trás.
  Na pasta da criadora pode usar o nome dela à vontade: pasta não vira UTM.
- **Resultado**: alcance, cliques, cadastros por `utm_campaign` (Firebase), cortesias aplicadas e
  custo → custo por cadastro (`influenciadoras-e-ugc.md` 1.6). Preenchido pelo `divulgacao-medicao`.

## Controle de conformidade por criadora

Marcar antes de liberar a postagem (vídeo conferido só nas frases proibidas):

| Código | Vídeo recebido antes de postar | `#publi` visível no 1º segundo | Frase "não é método contraceptivo" na legenda | Selo "Criado com IA" (se houver IA) | Tela da conta dela ou demo | Direitos de uso 90 dias por escrito | Link conferido sem nome/@/nicho no `utm_*` |
|---|---|---|---|---|---|---|---|
| i01 | | | | | | | |
| i02 | | | | | | | |
| i03 | | | | | | | |
| i04 | | | | | | | |
| i05 | | | | | | | |
| i06 | | | | | | | |
| i07 | | | | | | | |
| i08 | | | | | | | |

## Suposições registradas

- **[SUPOSIÇÃO]** Cortesia da criadora = "sem prazo", seguindo o modelo de permuta 1.3-A
  (a tabela 1.1 diz "1 ano"; se o Daniel preferir, trocar aqui e nas DMs).
- **[SUPOSIÇÃO]** Oferta sem cachê nesta rodada: `LEIA-ME.md` fixa custo de mídia em R$ 0 até a
  aprovação em produção. Cachê só na linha de perfil técnico, a critério do Daniel.
- **[SUPOSIÇÃO]** Nenhuma postagem em dezembro antes da aprovação: o link da Play em
  `site/baixar.html` está atrás de `PLAY.ativo`.
- As 15 linhas são capacidade planejada, não criadoras existentes: nenhuma foi pesquisada,
  listada ou contatada por nós.
- **[SUPOSIÇÃO]** Da 16ª criadora em diante o código segue `i16`, `i17`… `plano-de-midia.md` 6.1
  documenta o formato genérico `i{nn}` e a medição exemplifica a faixa `i01`..`i15` (as 15 linhas
  desta tabela); nada documenta o que fazer depois de 15, então mantive o mesmo formato e a regra
  de não reaproveitar número.

## Correção de 10/12/2026 (LGPD)

A coluna "Link UTM" instruía `utm_campaign=influ-<nome>`, com o @ em claro. Trocada por
`influ-i<nn>` / `i<nn>_<peça>`, no mesmo padrão que o `divulgacao-medicao` já aplicou em
`marketing/saidas/2026-12-10-medicao-utm-e-planilha.md` 1.8 e que `plano-de-midia.md` 6.1 passou a
documentar (pendência 2 da seção 5 da medição: fechada aqui). O motivo está no bloco do topo.
Mudou também: coluna `#` → `Código` (nas duas tabelas), regra de estabilidade do número, regra de
nome de arquivo de vídeo e uma coluna de conferência do link na tabela de conformidade. Nada de
nicho, persona, sintoma nem intenção reprodutiva entra em link ou nome de arquivo; dentro deste
arquivo o nicho continua, porque ele não toca em conta de usuária.

Conformidade desta rodada: edição de documento, sem peça publicável nova (nenhuma DM, briefing ou
legenda teve texto alterado). O `divulgacao-conformidade` não pôde ser invocado como subagente
nesta sessão (não há ferramenta de subagente disponível aqui); o checklist dele foi aplicado item
por item sobre as duas entregas — **veredito: APROVADO** (autoavaliação), item 7 (eventos/UTM)
agora atendido pelo código em vez do nome.

Divergência apontada, não corrigida por nós: `2026-12-10-medicao-utm-e-planilha.md` 1.8 e 5
(pendência 2) ainda dizem que este arquivo "instrui `influ-<nome>`" — ficou desatualizado com
esta correção. É arquivo do `divulgacao-medicao`.
