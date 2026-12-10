# Matriz de 12 criativos (fase 1 · mídia paga a partir de 05/01/2027)

Gerado em 10/12/2026 pelo agente `divulgacao-criativos`.
**Versão 3** (10/12/2026). Histórico real: **v1 REPROVADA** pelo `divulgacao-conformidade`
(9 bloqueios + 3 ajustes) → **v2 REPROVADA** (5 bloqueios + 9 ajustes) → esta v3, sem nova
rodada automática de revisão. O que mudou em cada rodada está item por item na seção 7.

Base: `plano-de-midia.md` seções 3.1, 5, 6.1, 6.3 e 6.4, `ganchos-e-mensagens.md` seções 2,
3, 6 e 7, `influenciadoras-e-ugc.md` seções 4 e 5, `videos.md` seções 0 e 5, `persona.md`,
`loja/google-play/ficha.md` e `aso.md`.

Todos os 12 são **UGC com avatar de IA + gravação de tela da conta demo**. O avatar
**apresenta e demonstra**; não testemunha. Nenhuma frase em primeira pessoa de experiência
("eu usei e aconteceu X") aparece em qualquer peça desta matriz.

Canais: Google App Campaigns (vídeo 9:16 e 1:1) e Meta (reels/stories 9:16, feed 1:1).

---

## 0. Eixos do teste, regras de redação e convenção de nomes

| Eixo | Variações |
|---|---|
| Gancho | **A** (gancho 1, Carol) · **B** (gancho 8, Carol) · **C** (gancho 12, Fernanda) |
| Abertura 0–2 s | **rosto** falando · **tela** do app |
| CTA | **baixe grátis** (seção 7) · **7 dias grátis no anual** (seção 7) |

| Versão | Abertura | CTA |
|---|---|---|
| v1 | rosto | Baixe grátis na Play Store |
| v2 | rosto | 7 dias grátis no plano anual |
| v3 | tela do app | Baixe grátis na Play Store |
| v4 | tela do app | 7 dias grátis no plano anual |

**A frase do gancho (primeiros 2 s) é literalmente a mesma nas 4 versões do mesmo gancho**, e
**v1/v3 e v2/v4 têm o mesmo corpo** (mesmas telas, mesma narração depois dos 2 s). Só muda
quem está na tela nos 2 s e o CTA. Assim a leitura é limpa: diferença de CTR entre v1/v2 e
v3/v4 é efeito da abertura; diferença de CPI entre v1/v3 e v2/v4 é efeito do CTA.

### Quatro regras de redação desta matriz (vêm das reprovações da v1 e da v2)

1. **Nenhuma peça presume o estado nem a intenção de quem vê.** Nenhuma pergunta em segunda
   pessoa sobre o próprio ciclo ou sobre uma condição ("atrasou dois dias?", "tentando
   engravidar?", "ciclo irregular?"). A peça fala do tema e do que o app faz
   (`ganchos-e-mensagens.md` 6, última linha; `plano-de-midia.md` 3.1). **Este item não é
   autoverificável**: foi declarado passando em três versões e falhou nas três (ver seção 7).
   Quem assina que ele passou é a revisão externa.
2. **Nenhuma frequência, nenhuma tranquilização.** Nada de "quase sempre", "na maioria dos
   casos", nada que funcione como garantia de que não é gravidez. Verbo possível: "podem ser",
   "costuma" (`ganchos-e-mensagens.md` 6, linha do "100% preciso / garante").
3. **Um gancho, um ganho, um CTA** (`influenciadoras-e-ugc.md` 5; `videos.md` 6). Cada peça
   declara **um** ganho da tabela da seção 2 de `ganchos-e-mensagens.md` — e "registro diário +
   dica do dia" e "fertilidade (dias férteis, chance do dia, registro de relações e testes)"
   são, cada um, **uma linha** daquela tabela, ou seja, um ganho. A faixa de 2 a 9 s responde ao
   gancho em **uma frase**, sem promessa nova e sem CTA próprio ("payoff do gancho").
4. **Cada peça diz de que plano é o que ela mostra, desde os 2 primeiros segundos.** Toda tela
   de Premium leva selo "Premium" — inclusive na abertura, que é a parte que a maioria assiste
   sem som — e a palavra "Premium" na narração. Peça com CTA "baixe grátis" nunca apresenta
   função paga como se fosse do plano gratuito, nem no vídeo nem na legenda (seção 4).

### Convenção de nomes (sem rótulo de persona nem de intenção)

Padrão de `videos.md` seção 5 (`[tipo]_[persona]_[gancho]_[versao]`, exemplo `ugc-ia_...`) e
`plano-de-midia.md` 6.1 (`ugc-ia_...`), com **persona e gancho em código**:

```
ugc-ia_<p1|p2>_g<nn>_v<n>          ·  utm_campaign = fase1-p1 | fase1-p2
```

| Código | Significa (só aqui, não no nome do arquivo, não no UTM, não no painel) |
|---|---|
| p1 | persona Carol |
| p2 | persona Fernanda |
| g01 | gancho 1 (`ganchos-e-mensagens.md` 3.1) |
| g08 | gancho 8 (3.2) |
| g12 | gancho 12 (3.3) |

Por quê: `utm_content` e `utm_campaign` são gravados **por conta** em `users.origem_*`
(`plano-de-midia.md` 6.3 e AGENTS.md › Funil). Um `utm_content=..._tentante_...` ou
`utm_campaign=fase1-fernanda` com significado "tentante" guardaria, em registro de pessoa
identificável, uma **inferência sobre intenção de engravidar** — dado de saúde. O código
neutro resolve sem perder a leitura do teste: a tradução fica nesta tabela, em arquivo de
marketing, sem vínculo com conta nenhuma (`plano-de-midia.md` 6.4).

Divergências a corrigir nas fontes (não mexi nelas; é passada de documentação):
- `plano-de-midia.md` 6.1 lista `utm_campaign = fase1-carol, fase1-fernanda` e
  `utm_content` de exemplo `ugc-ia_carol_atraso_v2`; `videos.md` 5 traz o mesmo formato com
  persona e gancho em claro. Os dois precisam passar a `fase1-p1 / fase1-p2` e a código de
  gancho, pelo motivo do parágrafo acima.
- `marketing/saidas/2026-12-10-medicao-utm-e-planilha.md` (seções 1.2, 2 e 3) usa
  `ugc-ia_carol_atraso_rosto-gratis_v1` e `fase1-fernanda`. Precisa ser regerado com os nomes
  da seção 1 deste arquivo, senão o `utm_content` do anúncio não vai casar com a planilha.
- A revisão pediu "padronize o prefixo com `videos.md` seção 0": a seção 0 do `videos.md` é a
  conta demo e **não** tem convenção de nome; a convenção está na seção 5 do mesmo arquivo
  (`ugc-ia_...`). Foi essa que adotei, com o hífen, igual a `plano-de-midia.md` 6.1 e
  `influenciadoras-e-ugc.md` 2.3 (a v1 deste arquivo usava `ugcia_`, sem hífen).

---

## 1. Visão geral dos 12

| # | Arquivo / `utm_content` | Gancho | Abertura | CTA | Ganho declarado (um) | Telas da conta demo | Duração |
|---|---|---|---|---|---|---|---|
| 1 | `ugc-ia_p1_g01_v1` | A · g01 | rosto | baixe grátis | registro de 1 min + dica do dia (**grátis**) | calendário, registro, dica | 26 s |
| 2 | `ugc-ia_p1_g01_v2` | A · g01 | rosto | 7 dias grátis | relatório para a consulta (**Premium**) | calendário, relatório, planos | 28 s |
| 3 | `ugc-ia_p1_g01_v3` | A · g01 | tela | baixe grátis | registro de 1 min + dica do dia (**grátis**) | calendário, registro, dica | 25 s |
| 4 | `ugc-ia_p1_g01_v4` | A · g01 | tela | 7 dias grátis | relatório para a consulta (**Premium**) | calendário, relatório, planos | 28 s |
| 5 | `ugc-ia_p1_g08_v1` | B · g08 | rosto | baixe grátis | registro de 1 min + dica do dia (**grátis**) | registro, dica | 26 s |
| 6 | `ugc-ia_p1_g08_v2` | B · g08 | rosto | 7 dias grátis | dicas do dia ajustadas ao registro (**Premium**) | dica, Home faça/evite antes e depois do registro, planos | 27 s |
| 7 | `ugc-ia_p1_g08_v3` | B · g08 | tela | baixe grátis | registro de 1 min + dica do dia (**grátis**) | registro, dica | 24 s |
| 8 | `ugc-ia_p1_g08_v4` | B · g08 | tela | 7 dias grátis | dicas do dia ajustadas ao registro (**Premium**) | dica, Home faça/evite antes e depois do registro, planos | 27 s |
| 9 | `ugc-ia_p2_g12_v1` | C · g12 | rosto | baixe grátis | fertilidade (**Premium**, dito na peça) | calendário, fertilidade | 27 s |
| 10 | `ugc-ia_p2_g12_v2` | C · g12 | rosto | 7 dias grátis | fertilidade (**Premium**) | fertilidade, registro de teste/relação, planos | 28 s |
| 11 | `ugc-ia_p2_g12_v3` | C · g12 | tela | baixe grátis | fertilidade (**Premium**, dito na peça) | calendário, fertilidade | 26 s |
| 12 | `ugc-ia_p2_g12_v4` | C · g12 | tela | 7 dias grátis | fertilidade (**Premium**) | fertilidade, registro de teste/relação, planos | 28 s |

Telas a gravar (10): calendário com a janela esperada · registro diário das 4 perguntas · dica
do dia · Home com "Faça hoje" e "Evite hoje" **antes** do registro do dia · a mesma Home
**depois** do registro, com os itens ajustados e a frase do app "Ajustamos as dicas de hoje" ·
relatório em PDF sendo gerado e aberto · fertilidade com a chance do dia e o dia provável de
ovulação · registro de teste de ovulação e de relação · tela de planos com o anual · ficha do
app na Play Store.

Por que "antes e depois do registro" e não "a dica de dois dias diferentes, lado a lado", como
a v2 roteirizava nas peças 6 e 8: **o app não abre a dica de um dia anterior**. A dica sempre
nasce do registro de hoje ou do último registro — `mobile/app/(app)/home.tsx:203-239`
(`sintomasHoje` e `abrirDica` passam só os valores de hoje), `mobile/app/(app)/dica-do-dia.tsx:28-42`
(monta a dica a partir dos parâmetros recebidos, sem data e sem histórico),
`mobile/app/(app)/insights.tsx:92-113` ("Baseado no seu último registro"; `registros[1]` só serve
para a seta de comparação de sintoma em `:198`). A gravação da v2 não existia. A versão nova é
gravável num único take e demonstra o mesmo ganho pago: `home.tsx:204-226` ajusta "Faça hoje",
"Evite hoje" e a nota pelo registro **quando** `podeAdaptar` é verdadeiro (`home.tsx:71`,
módulo `DICAS_ADAPTADAS`), e sem Premium a Home mostra o aviso de plano em `home.tsx:428-431`.

**Histórico completo** e **biblioteca** não aparecem nesta matriz: com um ganho por peça e três
ganchos, não sobra peça para eles. Entram em criativos de outra rodada (gancho 2 e gancho 16).

### Links com UTM

Gancho A e B (criativos 1 a 8):
```
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source={google|meta}&utm_medium={cpi|reels}&utm_campaign=fase1-p1&utm_content=<nome do arquivo>
```
Gancho C (criativos 9 a 12): o mesmo, com `utm_campaign=fase1-p2`.

`utm_content` = nome do arquivo sem extensão, exatamente como na tabela acima.
No Google App Campaigns a instalação é medida pelo Play/Firebase; o link com UTM vale para a
Meta e para qualquer peça orgânica reaproveitada.

### Obrigatório em todos os 12

- Selo **"Vídeo criado com IA"** visível no canto nos 2 primeiros segundos e durante o vídeo
  inteiro, + a frase na legenda. Ao subir, marcar a opção de conteúdo gerado por IA **na Meta,
  no TikTok e também no Google Ads**, onde houver o campo de declaração
  (`influenciadoras-e-ugc.md` 4.2; `plano-de-midia.md` 3.2, último item).
- **Legenda A** — peças 1, 3, 5, 7 (CTA baixe grátis, ganho do plano gratuito):
  *"O CicloLeve não é dispositivo médico nem método contraceptivo. Previsões são estimativas
  baseadas nos seus registros. Vídeo criado com IA. Android, grátis na Play Store."*
- **Legenda B** — peças 2, 4, 6, 8, 10, 12 (CTA teste):
  *"O CicloLeve não é dispositivo médico nem método contraceptivo. Previsões são estimativas
  baseadas nos seus registros. Vídeo criado com IA. Android. 7 dias grátis, depois R$ 89,90/ano,
  renovação automática. Cancele quando quiser."* (sem "grátis na Play Store": seria um segundo
  CTA). Nas peças 10 e 12, começa com *"Para quem quer engravidar."*
- **Legenda C** — peças 9 e 11, e só elas (CTA baixe grátis com ganho pago; nas 1, 3, 5 e 7 o
  ganho é grátis mesmo):
  *"Para quem quer engravidar. O CicloLeve não é dispositivo médico nem método contraceptivo.
  Previsões são estimativas baseadas nos seus registros. A área de fertilidade é do Premium
  (R$ 89,90/ano). Vídeo criado com IA. Android, grátis na Play Store."*
- Texto na tela nos 2 primeiros segundos (70%+ assiste sem som), já com o selo de plano quando
  a tela da abertura for de Premium (peças 11 e 12).
- Toda tela é da **conta demo** com dados fictícios (`videos.md` seção 0). Nenhuma conta real,
  nenhum nome de testadora. **A conta demo ainda não existe: nenhuma gravação começa antes de
  ela estar criada** (seção 6).
- Público **18+ nas duas plataformas**: no Google App Campaigns e também na Meta (mulheres
  18–45, Brasil, Android — `plano-de-midia.md` 3.2; "qualquer campanha para menores de 18" está
  na lista do que não fazer, 3.5). Nenhuma peça fala com adolescente nem com mãe de
  adolescente.
- `#publi`: **nenhum** destes 12, enquanto rodarem como anúncio pago ou repostados no perfil da
  própria marca — é canal próprio, e a plataforma já identifica o anúncio como tal. Se qualquer
  um deles for publicado no feed de terceiro (criadora, página parceira, permuta),
  `#publi`/"parceria paga" visível desde o primeiro segundo volta a ser obrigatório
  (`influenciadoras-e-ugc.md` 4.1).
- Exportar 9:16 e 1:1, com e sem música.

Preço: R$ 89,90/ano vem de `plano-de-midia.md` seção 1 e de `ganchos-e-mensagens.md` seção 5
(objeção "R$ 89,90 é caro"). A `loja/google-play/ficha.md` **não traz preço** — se o valor ou a
condição de renovação no Play Console saírem diferentes, as legendas B e C mudam junto antes de
subir.

---

## 2. Gancho A · dor/atraso (Carol) — gancho 1

Gancho falado literal, 0–2 s, idêntico nas 4 versões:

> "Dois dias de atraso podem ser variação do ciclo. Olha isso."

Ângulo 3.1 de `ganchos-e-mensagens.md` (gancho 1: "Sua menstruação atrasou 2 dias. Antes de
surtar, olha isso."). A frase original pergunta pelo estado da espectadora e promete acalmar
sobre gravidez; a forma acima fala do tema. "Quase sempre" (v2) também caiu: afirma frequência
que nenhuma fonte de `marketing/` sustenta e, dita sobre atraso, vira garantia implícita de que
não é gravidez. **Proposta para o arquivo de origem**: trocar o texto do gancho 1 em 3.1 por
"Dois dias de atraso podem ser variação do ciclo. Olha isso."

Payoff do gancho (uma frase, usada igual nas 4 versões, sem veredito sobre o ciclo dela):

> "Essa faixa é a janela em que a próxima menstruação é esperada, estimada pelos seus
> registros. Variar dentro dela é comum."

### 2.1 `ugc-ia_p1_g01_v1` — rosto + baixe grátis

- **Abertura**: rosto falando · **CTA**: Baixe grátis na Play Store
- **Ganho (um)**: registro de 1 minuto + dica do dia (plano gratuito)

| Tempo | Imagem | Narração | Texto na tela |
|---|---|---|---|
| 0–2 s | Avatar de IA, plano fechado, tom de conversa | "Dois dias de atraso podem ser variação do ciclo. Olha isso." | *Atraso ou variação do ciclo?* · selo *Vídeo criado com IA* |
| 2–9 s | Tela (demo): calendário com menstruação registrada, prevista e a janela esperada destacada | "Essa faixa é a janela em que a próxima menstruação é esperada, estimada pelos seus registros. Variar dentro dela é comum." | *Janela esperada no calendário* |
| 9–17 s | Tela (demo): registro diário, as 4 perguntas sendo respondidas, e a dica do dia aparecendo | "Para a dica do dia ficar perto do que você sente, são quatro perguntas por dia: inchaço, fome, humor e sono. Menos de um minuto." | *Inchaço · fome · humor · sono* |
| 17–22 s | Avatar, plano médio | "Calendário, registro e dica do dia são grátis. Em português de verdade, sem anúncio e com cadeado de digital." | *Grátis · sem anúncio · cadeado com digital* |
| 22–26 s | Tela (demo): ficha do app na Play Store, botão instalar | "Baixe grátis na Play Store." | *Baixe grátis · Android* |

Gravação: [você] — voz e rosto do avatar licenciado (gerados na ferramenta de IA); tela do
calendário com a janela esperada; tela de registro das 4 perguntas com a dica do dia; tela da
ficha na Play Store.

### 2.2 `ugc-ia_p1_g01_v2` — rosto + 7 dias grátis

- **Abertura**: rosto falando · **CTA**: 7 dias grátis no plano anual
- **Ganho (um)**: relatório para a consulta (Premium)

| Tempo | Imagem | Narração | Texto na tela |
|---|---|---|---|
| 0–2 s | Avatar de IA, plano fechado | "Dois dias de atraso podem ser variação do ciclo. Olha isso." | *Atraso ou variação do ciclo?* · selo *Vídeo criado com IA* |
| 2–9 s | Tela (demo): calendário com a janela esperada da próxima menstruação | "Essa faixa é a janela em que a próxima menstruação é esperada, estimada pelos seus registros. Variar dentro dela é comum." | *Janela esperada no calendário* |
| 9–19 s | Tela (demo): relatório em PDF sendo gerado e aberto, com ciclos e sintomas; selo *Premium* | "E quando o ginecologista perguntar 'quando foi a última?', a resposta sai em PDF: seus ciclos e sintomas registrados, no Premium, prontos para levar na consulta." | *Relatório em PDF · Premium* |
| 19–24 s | Avatar, plano médio | "O CicloLeve não substitui a consulta. Ele faz você chegar lá com informação, não com chute." | *Leve os dados, não o chute* |
| 24–28 s | Tela (demo): tela de planos, anual em destaque com o teste | "Sete dias grátis no plano anual." | *7 dias grátis no anual* |

Gravação: [você] — voz e rosto do avatar licenciado; tela do calendário; geração e abertura do
relatório em PDF na conta demo (com cortesia premium); tela de planos.

### 2.3 `ugc-ia_p1_g01_v3` — tela + baixe grátis

- **Abertura**: tela do app (gancho narrado em voz off sobre a tela) · **CTA**: Baixe grátis
- **Ganho (um)**: registro de 1 minuto + dica do dia (plano gratuito) — mesmo corpo da 2.1

| Tempo | Imagem | Narração | Texto na tela |
|---|---|---|---|
| 0–2 s | Tela (demo) em movimento: dedo abrindo o calendário, janela esperada entrando em destaque | "Dois dias de atraso podem ser variação do ciclo. Olha isso." | *Atraso ou variação do ciclo?* · selo *Vídeo criado com IA* |
| 2–9 s | Tela (demo): calendário, zoom na janela esperada e no dia do ciclo | "Essa faixa é a janela em que a próxima menstruação é esperada, estimada pelos seus registros. Variar dentro dela é comum." | *Janela esperada · dia do ciclo* |
| 9–17 s | Tela (demo): registro diário, as 4 perguntas sendo respondidas (toques visíveis), e a dica do dia | "Para a dica do dia ficar perto do que você sente, são quatro perguntas por dia: inchaço, fome, humor e sono. Menos de um minuto." | *Inchaço · fome · humor · sono* |
| 17–21 s | Avatar de IA, plano médio | "Calendário, registro e dica do dia são grátis. Em português, sem anúncio, com cadeado de digital." | *Grátis · sem anúncio · cadeado* |
| 21–25 s | Tela (demo): ficha na Play Store | "Baixe grátis na Play Store." | *Baixe grátis · Android* |

Gravação: [você] — voz do avatar licenciado (narração sobre tela nos 2 primeiros segundos) e
rosto só no fecho; tela do calendário com a janela esperada; tela de registro com "mostrar
toques" ativado; tela da ficha na Play Store.

### 2.4 `ugc-ia_p1_g01_v4` — tela + 7 dias grátis

- **Abertura**: tela do app · **CTA**: 7 dias grátis no plano anual
- **Ganho (um)**: relatório para a consulta (Premium) — mesmo corpo da 2.2

| Tempo | Imagem | Narração | Texto na tela |
|---|---|---|---|
| 0–2 s | Tela (demo): calendário abrindo, janela esperada acendendo | "Dois dias de atraso podem ser variação do ciclo. Olha isso." | *Atraso ou variação do ciclo?* · selo *Vídeo criado com IA* |
| 2–9 s | Tela (demo): calendário com menstruação registrada, prevista e janela esperada | "Essa faixa é a janela em que a próxima menstruação é esperada, estimada pelos seus registros. Variar dentro dela é comum." | *Janela esperada no calendário* |
| 9–19 s | Tela (demo): relatório em PDF abrindo, com ciclos e sintomas; selo *Premium* | "E quando o ginecologista perguntar 'quando foi a última?', a resposta sai em PDF: seus ciclos e sintomas registrados, no Premium, prontos para levar na consulta." | *Relatório em PDF · Premium* |
| 19–24 s | Avatar de IA, plano médio | "O CicloLeve não substitui a consulta. Ele faz você chegar lá com informação, não com chute." | *Leve os dados, não o chute* |
| 24–28 s | Tela (demo): tela de planos, anual em destaque | "Sete dias grátis no plano anual." | *7 dias grátis no anual* |

Gravação: [você] — voz do avatar licenciado e rosto no fecho; tela do calendário; geração e
abertura do relatório em PDF na conta demo; tela de planos.

---

## 3. Gancho B · curiosidade/fome (Carol) — gancho 8

Gancho falado literal, 0–2 s, idêntico nas 4 versões:

> "Por que dá vontade de doce antes da menstruação?"

Ângulo 3.2 (gancho 8: "Por que você quer doce na semana antes da menstruação (e o que fazer em
vez disso)"), reescrito para não presumir o estado de quem vê; fórmula "pergunta que ela já se
fez", `videos.md` seção 4.3. **Proposta para o arquivo de origem**: ajustar o gancho 8 em 3.2
para a forma impessoal.

Payoff do gancho (uma frase, igual nas 4 versões, com a causalidade em "costuma"):

> "Não é falta de caráter: costuma ser a fase do ciclo."

### 3.1 `ugc-ia_p1_g08_v1` — rosto + baixe grátis

- **Abertura**: rosto falando · **CTA**: Baixe grátis na Play Store
- **Ganho (um)**: registro de 1 minuto + dica do dia (plano gratuito)

| Tempo | Imagem | Narração | Texto na tela |
|---|---|---|---|
| 0–2 s | Avatar de IA, plano fechado, tom de quem conta um segredo | "Por que dá vontade de doce antes da menstruação?" | *Por que a fome antes da menstruação?* · selo *Vídeo criado com IA* |
| 2–8 s | Tela (demo): registro diário, "fome" marcada em alta | "Não é falta de caráter: costuma ser a fase do ciclo. No CicloLeve você marca fome, inchaço, humor e sono em menos de um minuto." | *4 perguntas · 1 minuto* |
| 8–17 s | Tela (demo): dica do dia da fase lútea, blocos "faça hoje" e "evite hoje" | "O app junta o que você registrou com a fase em que você está e devolve o que fazer hoje e o que evitar hoje. Alimentação, movimento, descanso." | *Faça hoje · Evite hoje* |
| 17–22 s | Avatar, plano médio | "Registro e dica do dia são grátis. Em português de verdade, sem anúncio, feito no Brasil." | *Grátis · feito no Brasil · sem anúncio* |
| 22–26 s | Tela (demo): ficha na Play Store | "Baixe grátis na Play Store." | *Baixe grátis · Android* |

Gravação: [você] — voz e rosto do avatar licenciado; tela de registro com fome em alta; tela da
dica do dia na fase lútea; tela da ficha na Play Store.

### 3.2 `ugc-ia_p1_g08_v2` — rosto + 7 dias grátis

- **Abertura**: rosto falando · **CTA**: 7 dias grátis no plano anual
- **Ganho (um)**: dicas do dia ajustadas ao registro (Premium)

| Tempo | Imagem | Narração | Texto na tela |
|---|---|---|---|
| 0–2 s | Avatar de IA, plano fechado | "Por que dá vontade de doce antes da menstruação?" | *Por que a fome antes da menstruação?* · selo *Vídeo criado com IA* |
| 2–9 s | Tela (demo): Home com "Faça hoje" e "Evite hoje" da fase, **antes** do registro do dia | "Não é falta de caráter: costuma ser a fase do ciclo. O CicloLeve mostra o que fazer hoje e o que evitar hoje." | *Faça hoje · Evite hoje* |
| 9–19 s | Tela (demo): registro das 4 perguntas com fome em alta → a **mesma** Home depois do registro, com os itens trocados e a frase do app "Ajustamos as dicas de hoje"; selo *Premium* | "No Premium, a lista muda depois que você registra: a mesma Home, antes e depois das quatro perguntas de hoje. Não é texto igual para todo mundo." | *A dica muda com o que você registra · Premium* |
| 19–24 s | Avatar, plano médio | "Dá para se preparar para a semana em vez de brigar com ela." | *Sem dieta, sem culpa* |
| 24–27 s | Tela (demo): tela de planos, anual em destaque | "Sete dias grátis no plano anual." | *7 dias grátis no anual* |

Gravação: [você] — voz e rosto do avatar licenciado; Home com faça/evite **antes** do registro
do dia; registro das 4 perguntas; a mesma Home **depois**, já ajustada (conta demo com cortesia
premium, senão o ajuste não acontece — `home.tsx:71` e `:204-226`); tela de planos. Um take só,
no mesmo dia: o app não abre a dica de um dia anterior (ver seção 1).

### 3.3 `ugc-ia_p1_g08_v3` — tela + baixe grátis

- **Abertura**: tela do app · **CTA**: Baixe grátis na Play Store
- **Ganho (um)**: registro de 1 minuto + dica do dia (plano gratuito) — mesmo corpo da 3.1

| Tempo | Imagem | Narração | Texto na tela |
|---|---|---|---|
| 0–2 s | Tela (demo): registro diário, dedo arrastando "fome" para alta | "Por que dá vontade de doce antes da menstruação?" | *Por que a fome antes da menstruação?* · selo *Vídeo criado com IA* |
| 2–8 s | Tela (demo): as 4 perguntas sendo respondidas, uma a uma | "Não é falta de caráter: costuma ser a fase do ciclo. Quatro perguntas: inchaço, fome, humor e sono, em menos de um minuto." | *Inchaço · fome · humor · sono* |
| 8–16 s | Tela (demo): dica do dia aparecendo, com "faça hoje" e "evite hoje" | "O CicloLeve junta isso com a fase do seu ciclo e devolve o que fazer hoje e o que evitar hoje." | *Faça hoje · Evite hoje* |
| 16–20 s | Avatar de IA, plano médio | "Registro e dica do dia são grátis. Calendário menstrual em português, sem anúncio." | *Grátis · em português · sem anúncio* |
| 20–24 s | Tela (demo): ficha na Play Store | "Baixe grátis na Play Store." | *Baixe grátis · Android* |

Gravação: [você] — voz do avatar licenciado e rosto no fecho; tela de registro com toques
visíveis; tela da dica do dia; tela da ficha na Play Store.

### 3.4 `ugc-ia_p1_g08_v4` — tela + 7 dias grátis

- **Abertura**: tela do app · **CTA**: 7 dias grátis no plano anual
- **Ganho (um)**: dicas do dia ajustadas ao registro (Premium) — mesmo corpo da 3.2

| Tempo | Imagem | Narração | Texto na tela |
|---|---|---|---|
| 0–2 s | Tela (demo): Home abrindo, bloco "Evite hoje" entrando | "Por que dá vontade de doce antes da menstruação?" | *Por que a fome antes da menstruação?* · selo *Vídeo criado com IA* |
| 2–10 s | Tela (demo): Home com "Faça hoje" e "Evite hoje" da fase, **antes** do registro do dia, rolagem pelos itens | "Não é falta de caráter: costuma ser a fase do ciclo. A fase do ciclo costuma explicar a fome, o inchaço e o sono ruim da mesma semana." | *Faça hoje · Evite hoje* |
| 10–20 s | Tela (demo): registro das 4 perguntas → a **mesma** Home depois do registro, com os itens trocados e a frase do app "Ajustamos as dicas de hoje"; selo *Premium* | "No Premium, a lista muda depois que você registra: a mesma Home, antes e depois das quatro perguntas de hoje." | *A dica muda com o que você registra · Premium* |
| 20–24 s | Avatar de IA, plano médio | "O app não diagnostica nada. Ele organiza o que você sente e sugere o que fazer hoje." | *Registre e leve ao médico* |
| 24–27 s | Tela (demo): tela de planos, anual em destaque | "Sete dias grátis no plano anual." | *7 dias grátis no anual* |

Gravação: [você] — voz do avatar licenciado e rosto no fecho; Home com faça/evite antes do
registro; registro das 4 perguntas; a mesma Home depois, já ajustada (conta demo com cortesia
premium); tela de planos. Um take só, no mesmo dia (ver seção 1).

---

## 4. Gancho C · período fértil (Fernanda) — gancho 12

Gancho falado literal, 0–2 s, idêntico nas 4 versões:

> "Para quem quer engravidar: o dia mais provável de ovular fica em destaque."

Ângulo 3.3 (gancho 12), reescrito para não presumir a intenção de quem vê — "tentando
engravidar?" pergunta pelo estado dela. **Proposta para o arquivo de origem**: ajustar o gancho
12 em 3.3 para esta forma.

Legenda das quatro: começa com *"Para quem quer engravidar."* — **legenda C** nas peças 9 e 11
(CTA grátis com ganho pago: a legenda diz que a área de fertilidade é do Premium e o preço) e
**legenda B** nas peças 10 e 12. Nenhuma frase sobre resultado de gravidez, nenhuma promessa de
acerto, nenhuma menção a evitar gravidez.

### Grátis × Premium na fertilidade — **verificado no código, não é mais suposição**

O portão de plano é o `podeVerFertil`:

- `mobile/components/FertilityHero.tsx:165-168` → `podeVerFertil(ciclo, temFertilidade)` devolve
  `temFertilidade || getFertilityGoal(ciclo) === 'EVITAR_GRAVIDEZ'`. O comentário das linhas
  161-163 é deliberado: é do Premium, **com uma exceção** — quem quer evitar gravidez vê os dias
  de maior risco de graça, porque esconder risco de gravidez atrás de pagamento não é aceitável.
- `mobile/app/(app)/calendario.tsx:100` → o calendário usa exatamente esse `podeVerFertil` para
  decidir se pinta fértil e ovulação (`:109`, `:101` `fertilBloqueado`).
- `mobile/app/(app)/home.tsx:91` e `:309-321` → a Home calcula `verFertil = podeVerFertil(...)` e
  o aviso de Premium só renderiza com `!verFertil`. Então quem marcou *evitar gravidez*
  **nunca** vê esse aviso (para ela `verFertil` é sempre verdadeiro): cai direto no
  `FertilityHero` de `:323-329`. O título "Dias de maior risco de gravidez" de `:313` é
  inalcançável na prática; na v2 deste arquivo a frase estava errada. Quem vê o aviso é quem
  quer engravidar sem Premium, com o título "Seus dias férteis".
- Efeito disso no cálculo: `mobile/services/cycle.ts:46` (`if (!showFertile) return null`) é o
  portão genérico — com `showFertile` falso, nenhum dia fértil e nenhum dia de ovulação é
  devolvido. **`cycle.ts:183` não é portão de plano**: é só o mesmo efeito aplicado a datas
  anteriores à última menstruação. E o valor padrão de `showFertile` é `hasFertileWindow`
  (`cycle.ts:26-28`), que trata menopausa, anticoncepcional e DIU — nada a ver com Premium.

**Fato, escrito para estas quatro peças**: o destaque dos dias férteis e do dia mais provável de
ovulação é do **Premium**, exceto para quem marcou *evitar gravidez*, que vê os dias de maior
risco sem pagar. Para a persona destas peças (quem quer engravidar), é Premium — não é "janela
fértil grátis com detalhe no Premium", como a v1 deste arquivo supôs.

A exceção do plano gratuito **fica só neste registro interno e nunca aparece em peça nenhuma**:
anunciar "veja seus dias de risco de graça" empurra o app para posicionamento contraceptivo,
proibido em `ganchos-e-mensagens.md` seção 6 ("tabelinha", "dias seguros") e em
`loja/google-play/aso.md:63-69`.

Então, nas quatro peças, toda tela de fertilidade leva na tela ***Fertilidade: Premium*** — sem
a palavra "completo", que sugeriria uma parte grátis que, para esta persona, não existe. Nas 9 e
11 (CTA "baixe grátis") a narração diz o que é de cada plano (*"A área de fertilidade é do
Premium. O download e o acompanhamento do ciclo são grátis."*) e a legenda C repete com o preço;
um CTA só, baixe grátis. Nas 10 e 12 (CTA de teste), a narração fala em "no Premium". Nas 11 e
12, que **abrem** em tela paga, o selo de plano entra já nos 0–2 s.

**Divergência para o Daniel resolver fora desta peça**: a `loja/google-play/ficha.md` lista
"Calendário com a menstruação registrada, a prevista e o período fértil" dentro do bloco
*PREVISÃO DO CICLO*, que a própria ficha descreve como disponível para todas, enquanto o bloco
*PLANOS* diz que o Premium "libera o período fértil completo". Pelo código, para quem quer
engravidar não há período fértil nenhum no plano gratuito. Ou a ficha muda, ou o produto muda —
nenhum criativo desta matriz depende dessa escolha, mas a ficha, sim.

### 4.1 `ugc-ia_p2_g12_v1` — rosto + baixe grátis

- **Abertura**: rosto falando · **CTA**: Baixe grátis na Play Store
- **Ganho (um)**: fertilidade (Premium, dito na peça)

| Tempo | Imagem | Narração | Texto na tela |
|---|---|---|---|
| 0–2 s | Avatar de IA, plano fechado, tom direto | "Para quem quer engravidar: o dia mais provável de ovular fica em destaque." | *Para quem quer engravidar* · selo *Vídeo criado com IA* |
| 2–9 s | Tela (demo): calendário com a menstruação registrada e a prevista | "O download e o acompanhamento do ciclo são grátis: menstruação registrada, prevista e a janela em que a próxima é esperada." | *Previsão da menstruação · grátis* |
| 9–19 s | Tela (demo): calendário e tela de fertilidade com a janela fértil e o dia provável de ovulação, selo *Premium* em quadro | "A área de fertilidade é do Premium: a janela fértil é de vários dias, todos marcados, com o dia mais provável de ovulação em destaque e a chance de cada dia. Sem gráfico para decifrar." | *Fertilidade: Premium* |
| 19–23 s | Avatar, plano médio | "É previsão baseada nos seus registros, não garantia: melhora a cada ciclo registrado. E não é método contraceptivo." | *Previsão, não garantia · não é contraceptivo* |
| 23–27 s | Tela (demo): ficha na Play Store | "Baixe grátis na Play Store." | *Baixe grátis · Android* |

Gravação: [você] — voz e rosto do avatar licenciado; tela do calendário sem fertilidade; tela de
fertilidade com a chance do dia (conta demo com cortesia premium); tela da ficha na Play Store.

### 4.2 `ugc-ia_p2_g12_v2` — rosto + 7 dias grátis

- **Abertura**: rosto falando · **CTA**: 7 dias grátis no plano anual
- **Ganho (um)**: fertilidade (Premium) — dias férteis, chance do dia e registro de testes e
  relações são **uma linha** da tabela de ganhos (`ganchos-e-mensagens.md` 2)

| Tempo | Imagem | Narração | Texto na tela |
|---|---|---|---|
| 0–2 s | Avatar de IA, plano fechado | "Para quem quer engravidar: o dia mais provável de ovular fica em destaque." | *Para quem quer engravidar* · selo *Vídeo criado com IA* |
| 2–11 s | Tela (demo): fertilidade com a chance de cada dia e o dia provável de ovulação; selo *Premium* | "No Premium, cada dia da janela fértil mostra a chance daquele dia, com o dia mais provável de ovulação marcado. São vários dias, não um." | *Fertilidade: Premium* |
| 11–20 s | Tela (demo): registro de teste de ovulação e de relação no mesmo calendário | "E teste de ovulação, relação e teste de gravidez ficam anotados no mesmo calendário, não numa planilha." | *Tudo no mesmo calendário* |
| 20–24 s | Avatar, plano médio | "Em ciclo irregular, a previsão melhora a cada mês registrado, e o registro do teste de ovulação é o que mais ajusta. É previsão, não garantia." | *Melhora a cada ciclo registrado* |
| 24–28 s | Tela (demo): tela de planos, anual em destaque | "Sete dias grátis no plano anual." | *7 dias grátis no anual* |

Gravação: [você] — voz e rosto do avatar licenciado; tela de fertilidade com a chance do dia;
registro de teste de ovulação e de relação na conta demo; tela de planos.

### 4.3 `ugc-ia_p2_g12_v3` — tela + baixe grátis

- **Abertura**: tela do app · **CTA**: Baixe grátis na Play Store
- **Ganho (um)**: fertilidade (Premium, dito na peça) — mesmo corpo da 4.1

| Tempo | Imagem | Narração | Texto na tela |
|---|---|---|---|
| 0–2 s | Tela (demo): calendário abrindo e a janela fértil acendendo dia por dia (conta com Premium) | "Para quem quer engravidar: o dia mais provável de ovular fica em destaque." | *Para quem quer engravidar* · *Fertilidade: Premium* · selo *Vídeo criado com IA* |
| 2–8 s | Tela (demo): calendário com a menstruação registrada e a prevista | "O download e o acompanhamento do ciclo são grátis: menstruação registrada, prevista e a janela em que a próxima é esperada." | *Previsão da menstruação · grátis* |
| 8–18 s | Tela (demo): zoom nos dias férteis e no dia marcado como mais provável; tela de fertilidade com a chance do dia, selo *Premium* | "A área de fertilidade é do Premium: são vários dias marcados, com o dia mais provável de ovulação em destaque e a chance de cada dia." | *Fertilidade: Premium* |
| 18–22 s | Avatar de IA, plano médio | "Previsão baseada nos seus registros, não garantia. Não é método contraceptivo." | *Previsão, não garantia* |
| 22–26 s | Tela (demo): ficha na Play Store | "Baixe grátis na Play Store." | *Baixe grátis · Android* |

Gravação: [você] — voz do avatar licenciado e rosto no fecho; tela do calendário; tela de
fertilidade; tela da ficha na Play Store.

### 4.4 `ugc-ia_p2_g12_v4` — tela + 7 dias grátis

- **Abertura**: tela do app · **CTA**: 7 dias grátis no plano anual
- **Ganho (um)**: fertilidade (Premium) — mesmo corpo da 4.2

| Tempo | Imagem | Narração | Texto na tela |
|---|---|---|---|
| 0–2 s | Tela (demo): fertilidade abrindo, chance do dia aparecendo | "Para quem quer engravidar: o dia mais provável de ovular fica em destaque." | *Para quem quer engravidar* · *Fertilidade: Premium* · selo *Vídeo criado com IA* |
| 2–11 s | Tela (demo): fertilidade, rolagem pelos dias férteis com a chance de cada um; selo *Premium* | "No Premium, cada dia da janela fértil mostra a chance daquele dia, com o dia mais provável de ovulação marcado. Nada escondido em gráfico." | *Fertilidade: Premium* |
| 11–20 s | Tela (demo): registro de teste de ovulação e de relação no mesmo calendário | "E teste de ovulação, relação e teste de gravidez ficam anotados no mesmo calendário." | *Tudo no mesmo calendário* |
| 20–24 s | Avatar de IA, plano médio | "Para quem está tentando: registrar o teste de ovulação é o que mais ajusta a previsão. É previsão, não garantia, e não é método contraceptivo." | *Previsão melhora a cada ciclo* |
| 24–28 s | Tela (demo): tela de planos, anual em destaque | "Sete dias grátis no plano anual." | *7 dias grátis no anual* |

Gravação: [você] — voz do avatar licenciado e rosto no fecho; tela de fertilidade; registro de
teste de ovulação e de relação na conta demo; tela de planos.

---

## 5. Google App Campaigns: 5 títulos e 5 descrições

Limites: título até **30** caracteres, descrição até **90**.
Ganchos usados: 1, 2, 7, 12 e 28 (`plano-de-midia.md` 3.1).

Em App Campaigns o Google monta o anúncio combinando **um** título com **uma** descrição: cada
um tem que passar sozinho. Por isso **as cinco descrições carregam o próprio aviso** — a v2
tinha uma sexta descrição "de segurança" e supunha que ela andaria junto das outras, o que não
acontece (T1 + D1 serviria um anúncio sobre atraso sem aviso nenhum). Dissolvida: agora o aviso
está dentro de cada descrição.

### Títulos (≤ 30)

| # | Gancho | Título | Caracteres |
|---|---|---|---|
| T1 | 1 · atraso | `Atraso ou variação do ciclo?` | 28/30 |
| T2 | 2 · perdeu a conta | `O app conta os dias por você` | 28/30 |
| T3 | 7 · treino no dia errado | `Treino pesado no dia errado` | 27/30 |
| T4 | 12 · período fértil | `Dia provável de ovular` | 22/30 |
| T5 | 28 · relatório | `PDF de ciclos para a consulta` | 29/30 |

### Descrições (≤ 90)

| # | Gancho | Descrição | Caracteres |
|---|---|---|---|
| D1 | 1 | `Veja a janela em que a menstruação é esperada. Estimativa; não é dispositivo médico.` | 84/90 |
| D2 | 2 | `Quem não conta os dias nunca sabe se veio cedo ou tarde. Previsão é estimativa.` | 79/90 |
| D3 | 7 | `Tem dia do ciclo em que treino pesado não rende. Sugestão do dia, não diagnóstico.` | 82/90 |
| D4 | 12 | `Dias férteis e dia provável de ovular. Estimativa; não é método contraceptivo.` | 78/90 |
| D5 | 28 | `Leve para a consulta um PDF com seus ciclos e sintomas. Não é dispositivo médico.` | 81/90 |

Contagens recontadas caractere por caractere nesta v3 (espaços e pontuação incluídos).

Observações para o Google Ads:
- **Um CTA por descrição**; nenhuma descrição combina "baixe grátis" com "7 dias grátis no
  anual" (era o caso da D5 na v1). **As cinco carregam aviso próprio**: "não é dispositivo
  médico", "estimativa" ou "não é método contraceptivo", porque cada ativo roda sozinho.
- Nenhum ativo fala com a pessoa sobre o estado ou a intenção dela ("você que está grávida",
  "tentando engravidar?", "atrasou 2 dias?" estão fora). Todos falam do tema ou do que o app
  faz (`ganchos-e-mensagens.md` 6; política de saúde do Google Ads).
- Público **18+ aqui e na Meta** (ver a lista de obrigatórios da seção 1); otimizar por
  instalação e depois por `sign_up`. Nunca por evento de saúde (`plano-de-midia.md` 6.4).
- T4 e D4 tratam de fertilidade: se o Google reprovar por categoria sensível, trocar por T2/D2
  antes de mexer no texto.

---

## 6. O que é gravação do Daniel

- **Antes de qualquer coisa: a conta demo não existe ainda.** O checklist da fase 0
  (`plano-de-midia.md` 8) tem "Conta demo com dados fictícios e cortesia sem prazo" em aberto, e
  `videos.md` seção 0 define o conteúdo dela (4 ciclos de 27 a 30 dias, último começando há ~12
  dias, 10 dias de registro com variação, cortesia premium sem prazo, nome fictício, modo claro,
  notificações silenciadas, sem DIU/contraceptivo marcado). **Nenhuma gravação de tela desta
  matriz começa antes de a conta demo estar criada com dados fictícios** — gravar conta real é
  dado de saúde de usuária (`influenciadoras-e-ugc.md` 4.6).
- **Voz**: nenhuma voz sua é necessária nestes 12 (a narração é do avatar de IA em PT-BR). Se
  preferir voz humana em algum, é regravar a narração da tabela.
- **Rosto**: avatar licenciado da ferramenta (ator com licença de uso comercial em anúncio
  pago). Nenhum rosto de usuária, testadora ou influenciadora. Conferir no plano contratado se
  a licença cobre Google Ads e Meta pelo período da campanha. 3 a 5 avatares diferentes para
  espalhar entre os 12; nenhum deles parecido com pessoa real (`influenciadoras-e-ugc.md` 4.4,
  que não abre exceção para pessoa pouco conhecida).
- **Declaração de IA**: selo no vídeo + frase na legenda + marcar a opção de conteúdo gerado
  por IA ao subir na Meta, no TikTok **e no Google Ads, onde houver o campo**.
- **Tela (é o que depende de você, na conta demo)**: as 10 telas da lista da seção 1, incluindo
  a Home antes e depois do registro do dia (mesmo dia, um take: o app não abre a dica de um dia
  anterior).
- **Montagem**: CapCut (avatar 2 s → tela 10 s → avatar 3 s → CTA), legendas grandes, selo
  "Vídeo criado com IA" fixo, export 9:16 e 1:1, versão sem música.
- **Passos que só você pode dar**: subir os 12 criativos no Google Ads e na Meta, marcar a
  opção de conteúdo gerado por IA, confirmar o preço do anual no Play Console, ligar o
  orçamento em 05/01/2027 e ligar `PLAY.ativo` em `site/baixar.html` na aprovação em produção.

---

## 7. Conformidade: histórico de vereditos e o que mudou em cada rodada

**Histórico real, sem maquiagem:**

| Rodada | Veredito do `divulgacao-conformidade` | Placar |
|---|---|---|
| v1 (10/12/2026) | **REPROVADO** | 9 bloqueios + 3 ajustes |
| v2 (10/12/2026) | **REPROVADO** | 5 bloqueios + 9 ajustes |
| v3 (10/12/2026) | pendente — última rodada, sem revisão automática nova | — |

A autoverificação da v1 dizia "APROVADO" e estava errada. A v2 corrigiu os 12 itens e **ainda
assim foi reprovada**, inclusive num ponto que a própria v2 declarava resolvido ("não presume o
estado de quem vê": o resíduo estava na peça 10, "Ciclo irregular?"). Conclusão que fica escrita
aqui: **esse item não é autoverificável por este agente** — foi declarado passando em três
versões e falhou nas três. Quem assina que ele passou é a revisão externa.

### 7.1 O que mudou da v1 para a v2 (histórico)

| # | Item da reprovação da v1 | O que mudou na v2 | Onde |
|---|---|---|---|
| 1 | Anúncio presumia o estado/intenção de quem vê | Gancho A, B e C reescritos para falar do tema; T1, T2, T4, T5, D1, D2 e D4 reescritos. *(O gancho A e as descrições mudaram outra vez na v3 — ver 7.2 B1 e B4.)* | 2, 3, 4, 5 |
| 2 | Dois CTAs na D5 | D5 sem "7 dias grátis". *(Texto final na v3, item B4.)* | 5 |
| 3 | "Não é atraso" = veredito clínico | As quatro variações caíram. Payoff único do gancho A: "Essa faixa é a janela em que a próxima menstruação é esperada, estimada pelos seus registros. Variar dentro dela é comum." | 2 |
| 4 | Função que não existe (registro diário "melhora a previsão") | "Para a dica do dia ficar perto do que você sente, são quatro perguntas por dia: inchaço, fome, humor e sono. Menos de um minuto." A previsão só melhora com **menstruação** registrada (`ganchos-e-mensagens.md` 2), e é isso que as peças dizem | 2.1, 2.3 |
| 5 | Causalidade afirmada como certeza | "Não é falta de caráter: costuma ser a fase do ciclo." e "A fase do ciclo costuma explicar a fome, o inchaço e o sono ruim da mesma semana." "É a fase do ciclo, não força de vontade" saiu | 3 |
| 6 | Aviso legal nos ativos de texto do Google | D4 com aviso no próprio ativo e uma D6 "de segurança" fixa no grupo. *(A premissa da D6 era falsa; dissolvida na v3 — item B4.)* | 5, 1 |
| 7 | Rótulo de fertilidade no nome e no UTM | Nomes neutros `ugc-ia_<p1\|p2>_g<nn>_v<n>`, `utm_campaign=fase1-p1 / fase1-p2`; tradução só na tabela interna da seção 0; prefixo `ugc-ia_` igual a `videos.md` 5 e `plano-de-midia.md` 6.1 | 0, 1 |
| 8 | `[SUPOSIÇÃO]` grátis × premium da fertilidade | Verificado no código: o portão de plano é `FertilityHero.tsx:165-168` (`podeVerFertil` = Premium **ou** objetivo *evitar gravidez*), usado pelo calendário em `calendario.tsx:100` e pela Home em `home.tsx:91` + `:309-321`; o efeito no cálculo é `cycle.ts:46` (`cycle.ts:183` **não** é portão de plano, e o padrão `hasFertileWindow`, `cycle.ts:26-28`, trata menopausa/anticoncepcional/DIU). Para quem quer engravidar, o destaque de fertilidade é Premium → `[SUPOSIÇÃO]` removida; 9 e 11 dizem "A área de fertilidade é do Premium. O download e o acompanhamento do ciclo são grátis". A exceção do gratuito fica só no registro interno e **não entra em peça** (`ganchos-e-mensagens.md` 6; `aso.md:63-69`). Divergência da ficha registrada para o Daniel. *(O texto de tela e a frase sobre a Home mudaram na v3 — itens A1 e A5.)* | 4 |
| 9 | "Um gancho, um ganho, um CTA" declarado errado | Um ganho declarado por peça na tabela da seção 1, com a regra de leitura na seção 0: a faixa de 2 a 9 s é payoff do gancho em uma frase, sem promessa nova nem CTA. Peça 2/4 = relatório; 6/8 = dicas ajustadas; 10/12 = fertilidade (inclui chance do dia e registro de testes, uma linha só da tabela de ganhos); histórico saiu das 12. Mantido na v3 | 0, 1, 2, 3, 4 |
| 10 | Licença do avatar | "nenhum rosto real / sem semelhança com pessoa real" caiu. Texto novo: avatar licenciado da ferramenta (ator com licença de uso comercial em anúncio pago), com a checagem do plano contratado para Google Ads e Meta no período da campanha. Declaração de IA também no Google Ads | 6, 1 |
| 11 | Preço depois do teste | Legenda B nas peças 2, 4, 6, 8, 10, 12, sem "grátis na Play Store". Preço de `plano-de-midia.md` 1 e `ganchos-e-mensagens.md` 5 — a ficha da loja não traz preço. *(Texto final na v3, item A2; preço também entrou na legenda C, item B5.)* | 1 |
| 12 | Condição de produção (conta demo) | Primeiro item da seção 6: nenhuma gravação começa antes de a conta demo existir com dados fictícios | 6, 1 |

### 7.2 O que mudou da v2 para a v3 (5 bloqueios + 9 ajustes)

| # | Item da reprovação da v2 | O que mudou nesta v3 | Onde |
|---|---|---|---|
| B1 | "quase sempre" afirma frequência sem fonte e tranquiliza sobre gravidez | Gancho A em todos os lugares (cabeçalho da seção 2, as 4 tabelas, 7.1 e a proposta para o arquivo de origem): **"Dois dias de atraso podem ser variação do ciclo. Olha isso."** Texto na tela segue *Atraso ou variação do ciclo?*. Virou regra de redação nº 2 na seção 0 | 0, 2, 7.1 |
| B2 | Resíduo na peça 10: "Ciclo irregular?" pergunta por uma condição | "Em ciclo irregular, a previsão melhora a cada mês registrado, e o registro do teste de ovulação é o que mais ajusta. É previsão, não garantia." | 4.2 |
| B3 | Peças 11 e 12 abriam em tela paga sem selo de plano | Texto na tela dos 0–2 s das duas: *Para quem quer engravidar* · *Fertilidade: Premium* · selo *Vídeo criado com IA*. Virou regra de redação nº 4 | 0, 4.3, 4.4 |
| B4 | D1 e D3 rodavam sem aviso; a premissa da D6 era falsa (o Google combina **um** título com **uma** descrição) | D6 dissolvida: de volta a 5 descrições, cada uma autossuficiente, com contagem recontada — D1 84/90, D2 80/90, D3 82/90, D4 78/90, D5 81/90. A frase "D6 fica sempre ativa no grupo" foi apagada; ficou "cada um tem que passar sozinho" | 5 |
| B5 | Peças 9 e 11 vendiam função paga com legenda que só dizia "grátis" | **Legenda C**, só para elas, com "A área de fertilidade é do Premium (R$ 89,90/ano)". Legenda A ficou para 1, 3, 5 e 7, onde o ganho é grátis mesmo | 1, 4 |
| A1 | "completo" sugeria uma parte grátis | Texto na tela das 4 peças do gancho C: *Fertilidade: Premium* | 4 |
| A2 | Legenda B sem a renovação | "7 dias grátis, depois R$ 89,90/ano, renovação automática. Cancele quando quiser." | 1 |
| A3 | Peça 10 com CTA diferente da 12 | "Sete dias grátis no plano anual." (saiu "dá para cobrir um período fértil inteiro") | 4.2 |
| A4 | "pessoa real conhecida" | "nenhum deles parecido com pessoa real" — `influenciadoras-e-ugc.md` 4.4 não abre exceção | 6 |
| A5 | Frase errada sobre o aviso da Home | Reescrita: o aviso só renderiza com `!verFertil` (`home.tsx:309`), e para quem marcou evitar gravidez `verFertil` é verdadeiro (`home.tsx:91` + `FertilityHero.tsx:165-168`), então ela **nunca** vê o aviso e o título de `:313` é inalcançável na prática. Quem vê é quem quer engravidar sem Premium ("Seus dias férteis"). Conclusão das peças não muda | 4 |
| A6 | — | Resolvido junto com B4 | 5 |
| A7 | 18+ só constava para o Google | Item próprio na lista de obrigatórios: 18+ no Google **e** na Meta (mulheres 18–45, `plano-de-midia.md` 3.2 e 3.5) | 1, 5 |
| A8 | `#publi` sem a regra de repost | Escrito: sem `#publi` como anúncio pago e repostado no perfil da própria marca (canal próprio); em feed de terceiro, `#publi`/"parceria paga" visível volta a ser obrigatório (`influenciadoras-e-ugc.md` 4.1) | 1 |
| A9 | "a mesma dica em outro dia, lado a lado" (peças 6 e 8) podia não existir no app | **Confirmado no código que não existe**: a dica nasce sempre do registro de hoje ou do último — `home.tsx:203-239`, `dica-do-dia.tsx:28-42` (sem data, sem histórico), `insights.tsx:92-113` ("Baseado no seu último registro"; `registros[1]` só alimenta a seta de comparação em `:198`). Peças 6 e 8 reescritas para **a mesma Home antes e depois do registro do dia**, que é o ajuste real do Premium (`home.tsx:71` `podeAdaptar`, `:204-226`, aviso de plano em `:428-431`) e cabe num take só | 1, 3.2, 3.4, 6 |

### 7.3 Autoverificação da v3 (checklist da seção 6 de `ganchos-e-mensagens.md` + CONAR/LGPD/Play)

| Regra | Resultado na v3 |
|---|---|
| Frase que presume o estado, a intenção ou uma condição de quem vê | **Item de revisão externa, não autoverificável aqui.** Declarei passando na v1, na v2 e falhou nas duas; na v2 o resíduo era "Ciclo irregular?" na peça 10. O que fiz na v3: varri os 12 vídeos e os 10 ativos procurando pergunta em segunda pessoa e condição nomeada, e reescrevi o que achei (B2). Quem assina é o `divulgacao-conformidade` |
| Frequência afirmada / tranquilização sobre gravidez | "quase sempre" removido; só "podem ser" e "costuma" |
| "previne gravidez", "contraceptivo", "tabelinha", "dias seguros" | Só na forma negativa de aviso. A exceção de código para quem evita gravidez não é anunciada em peça nenhuma |
| "diagnostica", "detecta", "descubra se você tem" | Não aparece. Peça 8 diz "o app não diagnostica nada"; 2 e 4 dizem "não substitui a consulta"; D3 diz "não diagnóstico" |
| "cura", "trata", "acaba com a TPM/cólica" | Não aparece. Só "o que fazer hoje e o que evitar hoje" |
| "100% preciso", "garante", "exato" | Não aparece. 9, 10, 11 e 12 dizem "previsão, não garantia"; as 5 descrições dizem "estimativa" ou equivalente |
| Veredito clínico sobre o ciclo de quem vê ("não é atraso") | Removido desde a v2; payoff fala de janela esperada e de estimativa |
| Causalidade como certeza | Removida; "costuma ser", "costuma explicar" |
| "recomendado por médicos" | Não aparece |
| Depoimento ("eu usei e aconteceu X"), resultado de gravidez | Não aparece. O avatar apresenta e demonstra, em terceira pessoa ou impessoal |
| Função que o app não tem | Conferido no código nesta rodada: registro diário alimenta a dica (não a previsão) e **não existe** dica de dia anterior — as peças 6 e 8 foram reescritas para o que o app faz |
| Falar com menor de 18 / mãe de adolescente | Não aparece; 18+ no Google e na Meta |
| Marca concorrente nomeada | Não aparece ("calendário menstrual em português", "feito no Brasil") |
| Um gancho, um ganho, um CTA por peça | Sim nas 12, declarado na seção 1 |
| Função paga anunciada como grátis | Não: selo de plano em toda tela de Premium, inclusive nos 0–2 s das peças 11 e 12; narração nomeia o plano; legenda C nas peças 9 e 11 traz Premium e preço |
| Aviso legal em cada ativo que roda sozinho | Sim: 5 descrições autossuficientes; as 12 legendas com "não é dispositivo médico nem método contraceptivo" + "previsões são estimativas" |
| Preço depois do teste | Sim: legenda B (6 peças, com renovação automática) e legenda C (2 peças, preço do Premium) |
| IA declarada (selo + legenda + marcação na Meta, TikTok e Google Ads) | Sim nas 12 |
| `#publi` | Não se aplica como anúncio pago nem no perfil da marca; obrigatório se for para feed de terceiro (regra escrita na seção 1) |
| Tela da conta demo, nunca conta real; conta demo como pré-requisito de gravação | Sim nas 12 |
| Gravação roteirizada existe no app | Conferido nesta rodada para as 10 telas; a única que não existia (dica de outro dia) foi trocada |
| Nome de arquivo e `utm_content` sem rótulo de saúde ou de intenção | Sim nos 12 e nas duas campanhas |
| Link com UTM por peça | Sim, `utm_content` = nome do arquivo |

Esta é a autoverificação do agente de criativos, não o veredito — e, no item de cima, nem
autoverificação: é item de revisão externa.

### 7.4 Divergências e observações que eu registro em vez de esconder

1. ~~**Dois arquivos de origem desalinhados** com os nomes desta matriz: `plano-de-midia.md` 6.1
   e `marketing/saidas/2026-12-10-medicao-utm-e-planilha.md`, com persona e "tentante" no
   `utm_content`.~~ **Fechada em 10/12/2026, enquanto esta v3 era escrita**: a seção 6.1 do plano
   e os 12 links da medição foram regerados no padrão em código desta matriz (conferidos 12/12
   contra a tabela "Visão geral dos 12"), `marketing/videos.md` seção 5 também, e os links de
   influenciadora passaram de `influ-<nome>` para `influ-i<nn>`. A medição ainda proibiu
   `utm_term={keyword}` por escrito: o padrão do Google Ads gravaria a busca da pessoa
   ("menstruação atrasada", "dias férteis") em `users.origem_*`, por conta.
2. **Prefixo de nome**: a revisão da v1 pediu padronizar com `videos.md` **seção 0**; a convenção
   está na **seção 5** daquele arquivo. Usei a seção 5 (`ugc-ia_...`, com hífen) — a revisão da
   v2 deu razão a este registro.
3. **Prova de código do item 8**: a revisão da v1 citou `cycle.ts:183` como portão de plano. O
   portão é `podeVerFertil` (`FertilityHero.tsx:165-168`), usado em `calendario.tsx:100` e
   `home.tsx:91`; `cycle.ts:46` é o efeito no cálculo. Corrigido na seção 4 — a revisão da v2
   confirmou o recorte.
4. **Ficha da loja × código** na fertilidade grátis (fim da seção 4): a ficha lista o período
   fértil no bloco gratuito; o código não o entrega para quem quer engravidar. Decisão de
   produto/ficha, fora do alcance desta peça, mas a ficha está no ar.
5. **Peças 6 e 8**: a demonstração do ganho pago depende de a conta demo ter cortesia premium
   **e** de o registro do dia ainda não ter sido feito na hora da gravação; sem isso, a Home não
   muda e a peça perde o sentido. Está na linha de gravação das duas.
6. **Histórico completo** e **biblioteca** não têm peça nesta matriz, por causa de um ganho por
   peça. Sugestão: próxima rodada com gancho 2 (histórico) e gancho 16 (ciclo irregular).
7. **Propostas para `ganchos-e-mensagens.md`** (não editei o arquivo de origem): trocar o texto
   dos ganchos 1, 8 e 12 em 3.1/3.2/3.3 pelas formas desta matriz, que não presumem o estado nem
   a intenção de quem vê, e acrescentar à seção 6 a linha "nenhuma frequência afirmada sem fonte
   ('quase sempre', 'na maioria dos casos')".

---

**Passo manual do Daniel**: criar a conta demo com dados fictícios, gerar os avatares licenciados
e as 10 telas (incluindo a Home antes e depois do registro, no mesmo dia), montar e exportar — e
só então subir os 12 criativos e os 10 ativos de texto no Google Ads e na Meta (marcando conteúdo
gerado por IA, público 18+ nas duas), confirmar R$ 89,90/ano e a renovação automática no Play
Console e ligar o orçamento em 05/01/2027; nada disso pode ser feito por agente.
