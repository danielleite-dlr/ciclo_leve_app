# Medição: links com UTM e planilha de medição

Agente: `divulgacao-medicao` · Data: 10/12/2026 · Tarefa aprovada: links UTM por canal/peça
+ planilha de medição (3 abas) + status dos portões da seção 7.

**Versão 2** (10/12/2026) — os links da v1 foram **reprovados** pelo `divulgacao-conformidade`
(rótulo de intenção reprodutiva e nome de persona dentro do `utm_*`). Os 12 links de criativo
foram regerados no padrão da **v2 da matriz** (`marketing/saidas/2026-12-10-matriz-12-criativos.md`
seção 0) e os demais links passaram pela mesma varredura. O que mudou e por quê está na
seção 0.1.

Padrão: `marketing/plano-de-midia.md` seção 6.1 (corrigida nesta mesma rodada). Repasse de UTM
conferido em `site/baixar.html` (linhas 100 a 128). Números do funil conferidos por `SELECT` no
Postgres do container `cicloleve-postgres-1` (somente leitura), com a mesma consulta que o painel
usa em `backend/src/services/funil.service.ts` e `retencao.service.ts`.

---

## 0. O que acontece hoje, com `PLAY.ativo` desligado (uma linha)

Com `PLAY.ativo: false` (`site/baixar.html` linha 102) a página mostra o bloco do APK e
esconde o botão da Play, `montarLinkPlay()` nunca é chamada e **nenhum `utm_*` chega ao
referrer da Play**: os links abaixo já podem ser divulgados (os parâmetros ficam na URL e no
QR code, e nada quebra), mas a origem só começa a ser gravada em `users.origem_*` quando
`PLAY.ativo` virar `true` **e** a próxima build nativa estiver na loja — até lá toda conta
entra como "sem origem", como as 21 de hoje.

## 0.1 Por que os nomes mudaram (leia isto antes de usar a planilha)

Quem abrir esta planilha em janeiro vai ver `ugc-ia_p1_g01_v1` onde antes havia
`ugc-ia_carol_atraso_rosto-gratis_v1`. O motivo é um só:

**o `utm_*` do link não é só rótulo de relatório — ele é gravado por conta.** A página
`baixar.html` repassa `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` e `utm_term`
para o referrer da Play; o app lê esse referrer na primeira abertura e manda no cadastro, e o
backend guarda em `users.origem_fonte / origem_meio / origem_campanha / origem_conteudo`
(`plano-de-midia.md` 6.3; AGENTS.md › Funil). O mesmo valor aparece nos relatórios do Google
Ads, da Meta e do Firebase.

Então um `utm_content=..._tentante_...` ou um `utm_campaign=fase1-fernanda` cujo significado é
"persona tentante" guardaria, **em registro de pessoa identificável**, uma inferência sobre
intenção de engravidar — dado de saúde. É exatamente o que `plano-de-midia.md` 6.4 proíbe
("nem como evento personalizado, nem como nome de público") e o que o AGENTS.md repete ("Sem
dados de saúde no painel"). O mesmo vale para sintoma ("menstruacao-atrasada"), para
fertilidade ("dias-ferteis") e para nome de pessoa (o @ de uma criadora de nicho "tentante"
etiqueta a conta de quem veio dela).

Regra desta planilha, daqui em diante: **no link vai código; a tradução fica em arquivo de
marketing**, sem vínculo com conta nenhuma.

| Onde | Padrão no link | Onde está a tradução |
|---|---|---|
| Criativo pago (os 12) | `ugc-ia_<p1\|p2>_g<nn>_v<n>` · `utm_campaign=fase1-p1` / `fase1-p2` | matriz v2, seção 0 (tabela de códigos) e seção 1 |
| Anúncio de busca (texto) | `busca_<p1\|p2>_g<nn>_v<n>` | mesma tabela de códigos da matriz |
| Vídeo orgânico / viral | `viral_v<nn>`, `nn` = número da ideia em `videos.md` seção 3 | `videos.md` seção 3 |
| Influenciadora | `utm_campaign=influ-i<nn>` · `utm_content=i<nn>_<peça>`, `nn` = linha da tabela | `marketing/saidas/influenciadoras-controle.md` (coluna "Criadora") |
| Perfil próprio, site, WhatsApp | nome do lugar (`bio-instagram`, `home_botao-hero`) | não precisa: não é pessoa nem estado de saúde |

Nada de `utm_term` em nenhum link desta entrega — ver 1.1.

---

## 1. Links com UTM, um por canal e peça

Base de todos: `https://appcicloleve.atimoscrm.com.br/baixar.html`
(a página repassa `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` e `utm_term`
para o `referrer` da Play, lista fechada, cada valor cortado em 100 caracteres; sem UTM na
URL ela assume `utm_source=site&utm_medium=baixar`).

Nunca entregar o link direto da Play: a página funciona no desktop (QR mantém a URL com
UTM) e no iPhone (mostra o aviso).

Regra de `utm_content`: **é o nome do arquivo do criativo, sem a extensão**, no padrão
codificado da matriz v2 (`ugc-ia_<p1|p2>_g<nn>_v<n>`). O padrão antigo de `videos.md` seção 5
(`[tipo]_[persona]_[gancho]_[versao]`, exemplo `ugc-ia_carol_atraso_v2`) **não vale mais para
link nenhum**, e a seção 5 daquele arquivo já foi corrigida para o padrão em código.

### 1.1 Google

Dois casos diferentes, e isso muda a medição:

| Caso | Link | Como medir |
|---|---|---|
| **Google App Campaigns (instalação)** | **não aceita URL de destino**: o anúncio leva direto para a ficha da Play | O próprio Google Ads marca o referrer da instalação (parâmetro de clique) e a atribuição aparece no **Google Ads / Firebase / Play Console**, não em `users.origem_*`. Não há link UTM para criar aqui. O que cai no painel admin como origem dessas instalações é **[sem dado]** até a 1ª campanha: conferir `users.origem_bruta` de uma instalação vinda do anúncio no 1º dia |
| **Google Ads de busca em texto (seção 3.4) e qualquer anúncio que leve ao site** | usar os links abaixo | Painel admin › Funil `?origem=google` + Google Ads (gasto e cliques) |

```
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=google&utm_medium=cpc&utm_campaign=fase1-p2&utm_content=busca_p2_g12_v1
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=google&utm_medium=cpc&utm_campaign=fase1-p1&utm_content=busca_p1_g01_v1
```

O primeiro é o grupo de anúncios de período fértil (código `p2_g12`), o segundo o de atraso
(`p1_g01`) — a tradução é a tabela de códigos da matriz v2, não o link. Os nomes antigos
(`busca_dias-ferteis_v1`, `busca_menstruacao-atrasada_v1`) carregavam sintoma e fertilidade
dentro de `utm_content` e caíram.

`[SUPOSIÇÃO]` Anúncio de texto não tem arquivo de criativo; adotei o nome do grupo de
anúncios como `utm_content`, no mesmo código de persona e gancho da matriz.

**Proibido em todo anúncio de busca: `utm_term` com a palavra-chave.** O padrão do Google Ads
é preencher `utm_term={keyword}`; aqui isso escreveria a busca da pessoa ("menstruação
atrasada", "dias férteis", "teste de ovulação") dentro de `users.origem_*`, por conta — a
mesma inferência de saúde que esta rodada veio tirar. O termo de busca fica onde já está, no
relatório de termos do Google Ads, sem vínculo com conta. Nenhum link desta entrega usa
`utm_term`.

### 1.2 Meta · reels (um por criativo da matriz v2)

12 criativos = 12 links. Campanha pelo código de persona do gancho (`fase1-p1` para os ganchos
g01 e g08, `fase1-p2` para o g12), exatamente como a matriz v2 declara na seção 1.

| # | `utm_content` (= nome do arquivo) | Link |
|---|---|---|
| 1 | ugc-ia_p1_g01_v1 | `...?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p1&utm_content=ugc-ia_p1_g01_v1` |
| 2 | ugc-ia_p1_g01_v2 | `...?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p1&utm_content=ugc-ia_p1_g01_v2` |
| 3 | ugc-ia_p1_g01_v3 | `...?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p1&utm_content=ugc-ia_p1_g01_v3` |
| 4 | ugc-ia_p1_g01_v4 | `...?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p1&utm_content=ugc-ia_p1_g01_v4` |
| 5 | ugc-ia_p1_g08_v1 | `...?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p1&utm_content=ugc-ia_p1_g08_v1` |
| 6 | ugc-ia_p1_g08_v2 | `...?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p1&utm_content=ugc-ia_p1_g08_v2` |
| 7 | ugc-ia_p1_g08_v3 | `...?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p1&utm_content=ugc-ia_p1_g08_v3` |
| 8 | ugc-ia_p1_g08_v4 | `...?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p1&utm_content=ugc-ia_p1_g08_v4` |
| 9 | ugc-ia_p2_g12_v1 | `...?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p2&utm_content=ugc-ia_p2_g12_v1` |
| 10 | ugc-ia_p2_g12_v2 | `...?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p2&utm_content=ugc-ia_p2_g12_v2` |
| 11 | ugc-ia_p2_g12_v3 | `...?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p2&utm_content=ugc-ia_p2_g12_v3` |
| 12 | ugc-ia_p2_g12_v4 | `...?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p2&utm_content=ugc-ia_p2_g12_v4` |

Link 1 inteiro, para copiar e conferir o formato:

```
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=meta&utm_medium=reels&utm_campaign=fase1-p1&utm_content=ugc-ia_p1_g01_v1
```

Conferência um por um contra a matriz v2, seção 1: os 12 `utm_content` acima são, na mesma
ordem, as 12 linhas da tabela "Visão geral dos 12" (1 a 4 = `p1_g01_v1..v4`, 5 a 8 =
`p1_g08_v1..v4`, 9 a 12 = `p2_g12_v1..v4`), e as duas campanhas são as duas que a matriz
declara. **12 de 12 casam; nenhuma diferença de grafia.** O que a v1 desta entrega fazia
(quinto campo `rosto-gratis` / `tela-teste7`) não existe mais: na v2 a abertura e o CTA já
estão dentro de `v1..v4` (matriz, seção 0), então o `[SUPOSIÇÃO]` do quinto campo caiu.

### 1.3 Meta · stories e feed

Mesmo criativo, só troca `utm_medium` (`stories` para 9:16 em stories, `post` para 1:1 no
feed). Exemplos com o criativo 1 e o 9:

```
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=meta&utm_medium=stories&utm_campaign=fase1-p1&utm_content=ugc-ia_p1_g01_v1
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=meta&utm_medium=post&utm_campaign=fase1-p1&utm_content=ugc-ia_p1_g01_v1
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=meta&utm_medium=stories&utm_campaign=fase1-p2&utm_content=ugc-ia_p2_g12_v1
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=meta&utm_medium=post&utm_campaign=fase1-p2&utm_content=ugc-ia_p2_g12_v1
```

**Divergência que eu aponto em vez de inventar**: a v1 desta entrega usava um sufixo `_1x1`
no `utm_content` do feed. A matriz v2 trata 9:16 e 1:1 como **exportações do mesmo criativo**
(seção 1, "Exportar 9:16 e 1:1") e **não declara um nome de arquivo por proporção**. Então
aqui o 1:1 usa o mesmo `utm_content` e se separa pelo `utm_medium=post`. Se o Daniel quiser ler
proporção por proporção no `utm_content`, quem declara o nome é a matriz (ex.: sufixo `_1x1`):
é mudança de lá, não invenção daqui.

Para gerar os 36 (12 criativos × 3 posicionamentos) sem digitar, usar a fórmula da aba
campanhas (seção 2.4).

### 1.4 TikTok orgânico

TikTok orgânico não deixa link clicável na legenda: o link mora na bio, então vale um link
por **fase de conteúdo**, não por vídeo, e o vídeo é identificado por `utm_content` só
quando a bio é trocada para ele (ou com link na bio de campanha única).

```
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=tiktok&utm_medium=bio&utm_campaign=lancamento&utm_content=tiktok-bio_lancamento
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=tiktok&utm_medium=post&utm_campaign=lancamento&utm_content=viral_v01
```

O segundo é para quando o vídeo é fixado e a bio aponta só para ele: trocar o número pelo da
ideia correspondente em `marketing/videos.md` seção 3 (`viral_v01` = ideia 1, `viral_v11` =
ideia 11, e assim por diante).

`[SUPOSIÇÃO]` `videos.md` seção 3 numera as 12 ideias mas não fixa nome de arquivo; adotei
`viral_v<nn>` com o número da própria lista. Motivo de ser código e não título: títulos como
"ranking das fases do ciclo" ou "tentante: 3 coisas que eu anoto" são tema de saúde e de
intenção reprodutiva — no link eles viram `users.origem_conteudo` por conta (seção 0.1).

### 1.5 Bio do Instagram

```
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=organico&utm_medium=bio&utm_campaign=lancamento&utm_content=bio-instagram
```

`[SUPOSIÇÃO]` Usei `utm_source=organico` (valor documentado) para a bio do perfil próprio e
deixei `meta` só para tráfego pago, para não misturar os dois no relatório; o perfil fica
identificado em `utm_content` (`bio-instagram`, `bio-tiktok`). Se preferir ver "instagram"
como fonte, é trocar nas duas pontas (link e leitura do painel) de uma vez.

Post orgânico do Instagram com link no sticker de stories:

```
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=organico&utm_medium=stories&utm_campaign=lancamento&utm_content=viral_v11
```

(`viral_v11` = ideia 11 de `videos.md` seção 3, a do cadeado de digital.)

### 1.6 WhatsApp

```
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=whatsapp&utm_medium=post&utm_campaign=lancamento&utm_content=whatsapp_lista-01
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=whatsapp&utm_medium=post&utm_campaign=lancamento&utm_content=whatsapp_lista-02
```

Um `utm_content` por mensagem/lista, para saber qual conversa trouxe gente. Qual lista é cada
número fica fora do link (lista-01 = convite das testadoras, lista-02 = grupo da família):
não é dado de saúde, mas também não precisa estar gravado em conta de usuária, e assim a
planilha segue a mesma regra do resto.

### 1.7 Site

```
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=site&utm_medium=post&utm_campaign=lancamento&utm_content=home_botao-hero
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=site&utm_medium=post&utm_campaign=lancamento&utm_content=home_planos-rodape
```

`[SUPOSIÇÃO]` A lista de `utm_medium` da seção 6.1 não tem um valor para botão interno do
site; usei `post` e deixei a página no `utm_content`. Alternativa sem suposição nenhuma:
apontar os botões do site para `baixar.html` **sem UTM** e aceitar o padrão da própria
página (`utm_source=site&utm_medium=baixar`), perdendo só a informação de qual botão foi.

### 1.8 Modelo para influenciadora

Trocar `<nn>` pelo número da linha da criadora na tabela de
`marketing/saidas/influenciadoras-controle.md` (dois dígitos: `i01` a `i15`). Um link por peça
combinada no briefing:

```
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=influ&utm_medium=bio&utm_campaign=influ-i<nn>&utm_content=i<nn>_bio
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=influ&utm_medium=stories&utm_campaign=influ-i<nn>&utm_content=i<nn>_stories-01
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=influ&utm_medium=reels&utm_campaign=influ-i<nn>&utm_content=i<nn>_reels-01
```

Exemplo preenchido (linha 1 da tabela de controle):

```
https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=influ&utm_medium=stories&utm_campaign=influ-i01&utm_content=i01_stories-01
```

Por que não o @ da criadora, como estava na v1: `utm_campaign` fica gravado em
`users.origem_campanha` **por conta**, e a tabela de controle organiza as criadoras por nicho
— duas das linhas são de nicho "tentante" e "maternidade". `influ-<@ de perfil de tentantes>`
em cada conta vinda dela é inferência de intenção reprodutiva sobre pessoa identificável, o
mesmo problema de `fase1-fernanda`; e, de passagem, o @ da parceira deixa de ir para o
relatório do Google e da Meta. Com o código, a comparação entre influenciadoras continua
inteira: o painel admin › Funil `?origem=influ` abre uma linha por `influ-i<nn>` e a tabela de
controle diz quem é cada número.

`[SUPOSIÇÃO]` Numeração `i01..i15` colada na linha da tabela de
`influenciadoras-controle.md`, que já traz a coluna `Código` (`i01`..`i15`, fixa por linha) e
o link no padrão novo. O motivo da cortesia, `influ:<nome>`, continua valendo porque é interno
do admin.

### 1.9 Resumo por canal (uma linha cada)

| Canal | utm_source | utm_medium | utm_campaign | utm_content | Onde ler o resultado |
|---|---|---|---|---|---|
| Google App Campaigns | — (sem link, atribuição do próprio Google) | — | — | — | Google Ads, Firebase, Play Console (Daniel) |
| Google busca/texto | google | cpc | fase1-p1 / fase1-p2 | `busca_<p>_g<nn>_v<n>` (sem `utm_term`) | Admin › Funil `?origem=google` + Google Ads |
| Meta reels | meta | reels | fase1-p1 / fase1-p2 | `ugc-ia_<p>_g<nn>_v<n>` | Admin › Funil `?origem=meta` + Meta Ads |
| Meta stories | meta | stories | fase1-p1 / fase1-p2 | o mesmo nome do criativo | idem |
| Meta feed (1:1) | meta | post | fase1-p1 / fase1-p2 | o mesmo nome do criativo (1:1 se separa pelo medium) | idem |
| TikTok orgânico | tiktok | bio / post | lancamento | tiktok-bio_lancamento / `viral_v<nn>` | Admin › Funil `?origem=tiktok` |
| Bio do Instagram | organico | bio | lancamento | bio-instagram | Admin › Funil `?origem=organico` |
| WhatsApp | whatsapp | post | lancamento | whatsapp_lista-<nn> | Admin › Funil `?origem=whatsapp` |
| Site | site | post | lancamento | home_<posição> | Admin › Funil `?origem=site` |
| Influenciadora | influ | bio / stories / reels | influ-i<nn> | i<nn>_<peça> | Admin › Funil `?origem=influ` |

---

## 2. Planilha de medição (3 abas, prontas para colar no Sheets)

Colar cada tabela em uma aba própria: **campanhas**, **influenciadoras**, **semanal**.
Fórmulas escritas no padrão pt-BR do Sheets (ponto e vírgula como separador, vírgula
decimal) e todas valem para a **linha 2**: colar na linha 2 e arrastar para baixo.
Formatar as colunas de taxa como porcentagem e as de R$ como moeda.

Os nomes de criativo e de campanha das três abas são os da **v2** (seção 0.1). Nenhuma célula
e nenhuma fórmula aponta para `fase1-carol`, `fase1-fernanda` ou para `utm_content` com
persona, sintoma ou fertilidade — esses valores deixaram de existir.

### 2.1 Aba `campanhas`

| canal | utm_campaign | utm_content | link | inicio | status | gasto R$ | impressoes | cliques | CTR | instalacoes | CPI | cadastros | inst→cad | testes | cad→teste | pagantes | teste→pagante | CAC por pagante | veredito | fonte do numero |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| meta-reels | fase1-p1 | ugc-ia_p1_g01_v1 | link da seção 1.2 | 05/01/2027 | planejado | 0 | [sem dado] | [sem dado] | | [sem dado] | | 0 | | 0 | | 0 | | | aprendendo | gasto/impressão/clique: Meta Ads · instalação: Play Console ou Firebase · cadastro/teste/pagante: Admin › Funil ?origem=meta |

Colunas: A canal · B utm_campaign · C utm_content · D link · E inicio · F status ·
G gasto · H impressoes · I cliques · J CTR · K instalacoes · L CPI · M cadastros ·
N inst→cad · O testes · P cad→teste · Q pagantes · R teste→pagante · S CAC · T veredito ·
U fonte do numero.

As 12 linhas de criativo da fase 1 são as 12 da tabela da seção 1.2, nesta ordem; `utm_campaign`
sai do próprio nome do criativo, para não haver linha com campanha trocada:

```
B2 (utm_campaign)   =SE(C2="";"";SE(ÉNÚM(LOCALIZAR("_p1_";C2));"fase1-p1";"fase1-p2"))
```

(vale para os nomes `ugc-ia_p1_...` / `ugc-ia_p2_...` e `busca_p1_...` / `busca_p2_...`; para
linha que não é de criativo pago — orgânico, WhatsApp, site — escrever `lancamento` à mão.)

Fórmulas (linha 2):

```
J2 (CTR)            =SE(H2=0;"";I2/H2)
L2 (CPI)            =SE(K2=0;"";G2/K2)
N2 (inst→cad)       =SE(K2=0;"";M2/K2)
P2 (cad→teste)      =SE(M2=0;"";O2/M2)
R2 (teste→pagante)  =SE(O2=0;"";Q2/O2)
S2 (CAC por pagante)=SE(Q2=0;"";G2/Q2)
T2 (veredito)       =SE(G2<150;"aprendendo";SE(OU(J2<0,008;L2>8);"pausar";"manter"))
```

O veredito aplica literalmente as regras da seção 5 do plano: só julga depois de R$ 150
gastos no criativo, e manda pausar com CTR < 0,8% ou CPI > R$ 8.

Leitura por eixo do teste (é o que a matriz v2 quer comparar, e funciona só com o nome em
código): abertura = v1/v2 (rosto) contra v3/v4 (tela); CTA = v1/v3 (baixe grátis) contra
v2/v4 (7 dias grátis). Exemplo de soma por eixo, com os nomes na coluna C:

```
gasto das versões "tela"   =SOMARPRODUTO((DIREITA($C$2:$C$49;2)={"v3"\"v4"})*$G$2:$G$49)
cliques do gancho g01      =SOMARPRODUTO(ÉNÚM(LOCALIZAR("_g01_";$C$2:$C$49))*$I$2:$I$49)
```

Linha de total (colocar na última linha, ex.: linha 50, somando 2:49):

```
G50 =SOMA(G2:G49)   K50 =SOMA(K2:K49)   M50 =SOMA(M2:M49)   O50 =SOMA(O2:O49)   Q50 =SOMA(Q2:Q49)
L50 =SE(K50=0;"";G50/K50)     N50 =SE(K50=0;"";M50/K50)
P50 =SE(M50=0;"";O50/M50)     R50 =SE(O50=0;"";Q50/O50)     S50 =SE(Q50=0;"";G50/Q50)
```

### 2.2 Aba `influenciadoras`

A coluna A é o **código** (`i01`..`i15`), não o @. O @ fica em
`marketing/saidas/influenciadoras-controle.md`, que é arquivo de marketing e não toca em conta
de usuária. Se o Daniel quiser o @ na planilha para trabalhar, ele pode ficar em uma coluna
extra na própria aba — o que não pode é entrar no link (seção 1.8).

| codigo | tier | seguidores | formato | utm_campaign | utm_content | link | publicado em | cache R$ | cortesia (dias) | views | cliques no link | cadastros | testes | pagantes | custo por cadastro | cad→teste | teste→pagante | CAC por pagante | #publi conferido | amostra | fonte do numero |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| i01 | nano | [sem dado] | stories | influ-i01 | i01_stories-01 | link da seção 1.8 | [sem dado] | 0 | 30 | [sem dado] | [sem dado] | 0 | 0 | 0 | | | | | não | amostra pequena, não decide | views/cliques: print da influenciadora · cadastro/teste/pagante: Admin › Funil ?origem=influ (campanha influ-i01) · cortesia: Admin › Usuárias |

Colunas: A codigo · B tier · C seguidores · D formato · E utm_campaign · F utm_content · G link ·
H publicado em · I cache · J cortesia · K views · L cliques · M cadastros · N testes ·
O pagantes · P custo por cadastro · Q cad→teste · R teste→pagante · S CAC · T #publi ·
U amostra · V fonte.

Fórmulas (linha 2):

```
E2 (utm_campaign)       =SE(A2="";"";"influ-"&A2)
F2 (utm_content)        =SE(A2="";"";A2&"_"&SE(D2="";"bio";D2)&"-01")
P2 (custo por cadastro) =SE(M2=0;"";I2/M2)
Q2 (cad→teste)          =SE(M2=0;"";N2/M2)
R2 (teste→pagante)      =SE(N2=0;"";O2/N2)
S2 (CAC por pagante)    =SE(O2=0;"";I2/O2)
U2 (amostra)            =SE(M2<20;"amostra pequena, não decide";"n="&M2)
```

Permuta sem cachê dá custo R$ 0 em dinheiro: nesse caso `S2` fica 0 e a comparação entre
influenciadoras é por **cadastros e cad→teste**, não por CAC.

### 2.3 Aba `semanal`

Uma linha por semana × origem. As duas primeiras linhas já vêm preenchidas com os números
reais de hoje (10/12/2026), lidos por `SELECT` com a mesma consulta do painel.

| semana | origem | cadastros | 1o registro | ativacao | testes | cad→teste | pagantes | teste→pagante | elegiveis D1 | voltou D1 | D1 | semana 1 ativa | gasto R$ | instalacoes | CPI | CAC por pagante | Δ cadastros | amostra | fonte do numero |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| acumulado até 10/12/2026 (desde 20/11) | todas (sem origem) | 21 | 11 | 52% | 4 | 19% | 0 | [sem dado] | 21 | 2 | 10% | 20% (1/5) | 0 | [sem dado] | [sem dado] | [sem dado] | — | amostra pequena, não decide | cadastros/registro/teste/pagante: Admin › Funil (coorte "desde o início") · D1 e semana 1: Admin › Retenção · gasto: R$ 0 em dez/2026 · instalações e CPI: Play Console / Google Ads (Daniel) |
| 2026-12-07 (semana corrente, segunda a segunda) | todas (sem origem) | 2 | 0 | 0% | 0 | 0% | 0 | [sem dado] | 2 | 0 | 0% | [sem dado] | 0 | [sem dado] | [sem dado] | [sem dado] | -9 vs 11 da semana 30/11 (-82%) | amostra pequena, não decide | Admin › Funil e › Retenção, coortes semanais |

Colunas: A semana · B origem · C cadastros · D 1o registro · E ativacao · F testes ·
G cad→teste · H pagantes · I teste→pagante · J elegiveis D1 · K voltou D1 · L D1 ·
M semana 1 ativa · N gasto · O instalacoes · P CPI · Q CAC · R Δ cadastros · S amostra ·
T fonte.

A coluna B recebe `utm_source` (`meta`, `google`, `tiktok`, `influ`, `organico`, `whatsapp`,
`site`, `sem origem`) ou a campanha em código (`fase1-p1`, `fase1-p2`, `influ-i01`) quando a
comparação for por campanha. Nunca persona, sintoma nem @ de criadora.

Fórmulas (linha 2, com a semana anterior na linha 3):

```
E2 (ativacao)       =SE(C2=0;"";D2/C2)
G2 (cad→teste)      =SE(C2=0;"";F2/C2)
I2 (teste→pagante)  =SE(F2=0;"";H2/F2)
L2 (D1)             =SE(J2=0;"";K2/J2)
P2 (CPI)            =SE(O2=0;"";N2/O2)
Q2 (CAC por pagante)=SE(H2=0;"";N2/H2)
R2 (Δ cadastros)    =SE(C3=0;"";C2-C3&" ("&TEXTO((C2-C3)/C3;"+0%;-0%")&")")
S2 (amostra)        =SE(C2<20;"amostra pequena, não decide";"n="&C2)
```

Coortes semanais reais, para preencher as linhas de trás (consulta de leitura, só contagens):

| semana de cadastro | cadastros | 1o registro | testes |
|---|---|---|---|
| 2026-11-16 | 2 | 2 | 2 |
| 2026-11-23 | 6 | 4 | 2 |
| 2026-11-30 | 11 | 5 | 0 |
| 2026-12-07 | 2 | 0 | 0 |

Todas as 4 coortes têm n < 20: **amostra pequena, não decide**. E as 21 contas de hoje são
**todas "sem origem"** (`SELECT` em `users.origem_fonte`: 21 nulos), porque a build das
testadoras ainda não lê o referrer da Play — comparação entre canais só começa na próxima
build nativa com o app em produção.

### 2.4 Fórmula que monta o link UTM (vale nas três abas)

Com `utm_source` em A2, `utm_medium` em B2, `utm_campaign` em C2 e `utm_content` em D2:

```
=CONCATENAR("https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=";A2;"&utm_medium=";B2;"&utm_campaign=";C2;"&utm_content=";D2)
```

Para gerar os 36 links da Meta de uma vez (12 criativos × reels/stories/post), colar os 12
nomes de arquivo da seção 1.2 em uma coluna e repetir o bloco trocando só `utm_medium`.
Nenhum `utm_term` entra nesta fórmula, de propósito (seção 1.1).

Conferência antes de subir qualquer link (vale como travinha contra recaída): nenhum dos
valores pode conter persona, sintoma, fertilidade ou nome de pessoa.

```
=SE(SOMARPRODUTO(--ÉNÚM(LOCALIZAR({"carol"\"fernanda"\"tentante"\"ferteis"\"fértil"\"atraso"\"gravidez"\"menstrua"};MINÚSCULA(A2&B2&C2&D2))))>0;"REFAZER: rótulo proibido no UTM";"ok")
```

---

## 3. Números de hoje e de onde cada um vem

| Número | Valor hoje (10/12/2026) | Origem |
|---|---|---|
| Cadastros (desde o início) | 21 | `SELECT` em `users` (`deleted_at IS NULL`), igual ao Admin › Funil |
| Onboarding do ciclo | 21 (100%) | `SELECT` (existe `perfil_ciclo`) |
| 1º registro diário | **11 (52%)** | `SELECT` (existe `registros_diarios`) — contagem, nenhum conteúdo de registro lido |
| Registrou em 3+ dias | 2 (10%) | `SELECT` (dias distintos de registro ≥ 3) |
| Teste grátis iniciado | 4 (19%) | `SELECT` (`trial_usado OR plano_em_teste`) |
| Pagante | 0 | `SELECT` (plano da loja vigente fora do teste; cortesia não conta) |
| D1 | 2/21 = 10% | `SELECT` com a consulta do Admin › Retenção |
| Semana 1 ativa | 1/5 = 20% (n=5) | idem — **amostra pequena, não decide** |
| Gasto em mídia até hoje | R$ 0 | Fase 0: mídia paga não começou (`plano-de-midia.md` seção 2) |
| Instalações, desinstalação em 7 dias, nota na Play | [sem dado] | **Play Console — print ou valor do Daniel**; o app ainda não está em produção |
| `first_open` / `sign_up` por campanha | [sem dado] | **Firebase — print ou valor do Daniel** |
| CPI real | [sem dado] | **Google Ads / Meta Ads — Daniel**, a partir do 1º dia de campanha |
| CAC por pagante | [sem dado] | gasto R$ 0 e 0 pagantes: a conta não existe ainda |

Diferença com o briefing: a tarefa trazia **10** primeiros registros e o
`plano-de-midia.md` também (painel de 09/12). Hoje, 10/12, a consulta devolve **11** —
uma conta a mais fez o primeiro registro desde ontem. Usei 11, que é o número do banco
agora; o 10 segue certo para a foto de 09/12.

Os números desta v2 são os mesmos da v1: foram medidos hoje e esta rodada mexeu só em nome de
link. **Não reconferi por `SELECT` nesta rodada** — o acesso ao `psql` do container foi negado
pelo ambiente desta sessão (usuário do banco não resolvido). Se a releitura for necessária
antes de usar os números, roda-se a mesma consulta do painel; nenhum número foi alterado às
cegas.

---

## 4. Portões da seção 7 · status hoje

Régua usada para classificar (para não haver "perto" a olho):
**atingido** = número alcança o portão · **perto** = ≥ 2/3 do portão · **longe** = abaixo
disso · **sem dado** = a medição não existe hoje ou a amostra mínima do próprio portão não
foi atingida.

### 4.1 Portões de PARAR a mídia paga (qualquer um basta)

| Portão | Hoje | Status | Por quê |
|---|---|---|---|
| 4 semanas de fase 1 e cad→teste < 20% | cad→teste 19% (4/21), fase 1 **não começou** | sem dado | O portão só conta depois de 4 semanas de fase 1; hoje o gasto é R$ 0. Fica de alerta: 19% já está na linha |
| Teste→pagante < 20% com ≥ 20 testes | 0/4 testes | sem dado | 4 testes, abaixo do mínimo de 20 do próprio portão. **Amostra pequena, não decide** |
| D1 < 15% nas coortes pagas | não existe coorte paga; D1 geral 10% (2/21) | sem dado | Nenhuma instalação paga ainda. Sinal de alerta forte: o D1 geral está abaixo de 15% |
| Desinstalação em 7 dias > 50% | [sem dado] | sem dado | Play Console — print do Daniel |

### 4.2 Portões de ESCALAR (fase 2 só com todos abertos)

| Métrica | Portão | Hoje | Status |
|---|---|---|---|
| D1 | ≥ 25% | 10% (2/21) | longe |
| Semana 1 ativa | ≥ 15% | 20% (1/5) | atingido, mas **n=5: amostra pequena, não decide** |
| Cadastro → teste | ≥ 25% | 19% (4/21) | perto |
| Teste → pagante | ≥ 30% (mín. 20 testes) | 0/4 | sem dado |
| CAC por pagante | ≤ R$ 60 | [sem dado] (gasto R$ 0, 0 pagantes) | sem dado |
| Nota na Play | ≥ 4,3 com 30+ avaliações | [sem dado] | sem dado — Play Console, Daniel |

### 4.3 Veredito de portão (uma linha)

Nenhum portão de PARAR foi acionado (nenhum tem dado suficiente para disparar, e a mídia
paga está em R$ 0), e os portões de ESCALAR **não estão todos abertos** — 1 atingido com
amostra pequena, 1 perto, 1 longe e 3 sem dado: não ligar mídia paga em escala; o que o
número manda fazer é produto (D1 e cadastro→teste) e seguir com orgânico e influenciadoras.

---

## 5. Conformidade

Esta entrega **não é peça publicável**: não tem texto de anúncio, criativo, depoimento,
print de tela nem claim; são links de rastreamento e planilha de uso interno. O que foi
corrigido nesta v2 veio da reprovação dos **nomes** pelo `divulgacao-conformidade`.

| # | Item | v1 (reprovada) | v2 |
|---|---|---|---|
| 1 | 12 links de criativo | `ugc-ia_carol_atraso_rosto-gratis_v1` … `ugc-ia_fernanda_tentante_tela-teste7_v1`, campanhas `fase1-carol` / `fase1-fernanda` | os 12 nomes da matriz v2 (`ugc-ia_<p1\|p2>_g<nn>_v<n>`), campanhas `fase1-p1` / `fase1-p2`; conferidos um por um contra a seção 1 da matriz (12/12) |
| 2 | Anúncio de busca | `busca_dias-ferteis_v1`, `busca_menstruacao-atrasada_v1` | `busca_p2_g12_v1`, `busca_p1_g01_v1` |
| 3 | `utm_term` | não usado, mas sem regra escrita | proibido por escrito: `utm_term={keyword}` gravaria a busca de saúde em `users.origem_*` (1.1) |
| 4 | Vídeo orgânico | `viral_ranking-das-fases_v1`, `viral_quem-pega-seu-celular_v1` | `viral_v01`, `viral_v11` (número da ideia em `videos.md` 3) |
| 5 | Influenciadora | `influ-<nome>`, `<nome>_stories-01` | `influ-i<nn>`, `i<nn>_stories-01`; o @ fica na tabela de controle |
| 6 | WhatsApp | `whatsapp_convite-testadoras`, `whatsapp_grupo-familia` | `whatsapp_lista-01` / `lista-02` (sem rótulo nenhum; a legenda fica no texto, fora do link) |
| 7 | Feed 1:1 | sufixo `_1x1` inventado aqui | removido: a matriz não declara nome por proporção; o 1:1 se separa por `utm_medium=post` (1.3) |
| 8 | Planilha | linhas de exemplo e fórmulas com os nomes antigos | abas 2.1, 2.2 e 2.3 nos nomes novos, fórmula que deriva `utm_campaign` do nome do criativo e fórmula de conferência que acusa rótulo proibido (2.4) |
| 9 | `utm_source` / `utm_medium` | `google, meta, tiktok, influ, site, whatsapp, organico` / `cpc, cpi, reels, stories, bio, post` | conferidos: nenhum carrega saúde nem pessoa; mantidos como em 6.1 |
| 10 | `plano-de-midia.md` 6.1 | documentava `fase1-carol` / `fase1-fernanda` e o exemplo `ugc-ia_carol_atraso_v2` | corrigida nesta rodada para o padrão em código, com o motivo escrito (`users.origem_*` por conta) e com `utm_term` fora da lista |

Checagens do checklist do `divulgacao-conformidade` que se aplicam:

- Item 7 (eventos enviados a plataforma): nada novo é enviado. A medição usa referrer da
  Play, Firebase (`first_open`, `sign_up`) e contagens do painel — nenhum evento de sintoma,
  ciclo, fertilidade ou teste, conforme `plano-de-midia.md` seção 6.4.
- LGPD/dado de saúde: todas as consultas foram `SELECT` de contagem (contas, plano, origem,
  datas, existência de registro). Nenhum conteúdo de saúde foi lido, copiado ou exportado;
  nenhum dado individual aparece neste arquivo. **Nenhum `utm_*` desta entrega permite inferir
  estado de saúde, sintoma ou intenção reprodutiva da conta que o carrega** — era o ponto da
  reprovação e é a diferença da v2.
- Nome de pessoa: nenhum. Nem persona, nem @ de criadora, nem nome de testadora.
- Os textos das peças que vão usar estes links (criativos, briefing de influenciadora)
  passam pelo `divulgacao-conformidade` quando forem escritos — não é o caso aqui.

Nenhuma escrita no banco: só `SELECT`. Nenhum acesso a Google Ads, Meta, Play Console ou
painel admin nesta rodada.

Pendências de documentação que **não** são deste arquivo (aponto, não mexo):

1. ~~`marketing/videos.md` seção 5 fixava `[tipo]_[persona]_[gancho]_[versao]` com o exemplo
   `ugc-ia_carol_atraso_v2.mp4`.~~ **Fechada em 10/12/2026**: a seção 5 passou para
   `[tipo]_[persona em codigo]_[gancho em codigo]_[versao].mp4`, exemplo `ugc-ia_p2_g12_v2.mp4`,
   com o motivo escrito (o nome do arquivo viaja para o `utm_content`).
2. ~~`marketing/saidas/influenciadoras-controle.md` instruía `utm_campaign=influ-<nome>` na
   coluna "Link UTM".~~ **Fechada em 10/12/2026**: o controle e a abordagem passaram para
   `influ-i<nn>` / `utm_content=i<nn>_<peça>`, com o código fixo por linha (não renumera) e o @
   só na coluna "Criadora". O motivo da cortesia no admin (`influ:<nome>`) continua: é campo
   interno do painel, não vai para `users.origem_*` de usuária nenhuma.
3. A matriz v2 exemplifica `utm_source=google&utm_medium=cpi` com link de destino; em Google
   App Campaigns não existe URL de destino (a própria matriz diz que a instalação é medida pelo
   Play/Firebase). Para Google com link, o par certo é `cpc` (6.1 e seção 3.4 do plano).

---

## 6. O que fica com o Daniel (passo manual)

1. Colar as três abas no Google Sheets e guardar o link (fecha o item "Planilha de medição"
   da seção 8 do plano).
2. Preencher instalações, CPI, desinstalação em 7 dias e nota da Play com print do Play
   Console / Google Ads / Firebase — são os `[sem dado]` deste arquivo.
3. Ao subir os criativos: nomear o arquivo exportado **exatamente** como na seção 1.2 e colar o
   link da mesma linha; e no Google Ads de busca, não ligar `utm_term={keyword}`.
4. No dia da aprovação em produção: `PLAY.ativo: true` em `site/baixar.html` (linha 102) e
   publicar a build nativa que lê o referrer, senão todo link acima continua sem gravar
   origem.
