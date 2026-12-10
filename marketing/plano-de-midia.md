# Plano de mídia

Quanto pode custar uma instalação, por onde comprar, quanto gastar em cada fase, como
medir e quando parar ou escalar. Números do produto são reais (painel admin em
09/12/2026); referências de mercado estão marcadas como tal e precisam ser
confirmadas nos primeiros dias de campanha.

---

## 1. Economia unitária: quanto uma instalação pode custar

### Receita por assinatura

| Plano | Preço | Taxa do Google Play | Líquido |
|---|---|---|---|
| Anual (7 dias grátis) | R$ 89,90 | 15% [CONFIRMAR inscrição no programa de taxa reduzida para receita < US$ 1 mi/ano; sem ela, 30%] | **R$ 76,42** |
| Mensal (sem teste) | R$ 14,90 | 15% | R$ 12,67/mês |

### Funil real hoje (coorte "tudo", 21 cadastros)

| Etapa | Nº | Taxa |
|---|---|---|
| Cadastro | 21 | |
| Onboarding do ciclo | 21 | 100% |
| Primeiro registro diário | 10 | 48% |
| Teste grátis iniciado | 4 | 19% dos cadastros |
| Pagante | 0 | 0% |

Falta uma etapa que o painel ainda não tem: **instalação → cadastro**. Vem do Play
Console (instalações) cruzado com cadastros. Suposição inicial: 60% [AJUSTAR].

### Quanto cada instalação vale

Receita esperada por instalação = instalação→cadastro × cadastro→teste × teste→pagante × líquido.

| Cenário | inst→cad | cad→teste | teste→pag | Receita / instalação | CPI máximo para pagar em 12 meses |
|---|---|---|---|---|---|
| Hoje (teste→pag estimado) | 60% | 19% | 35%* | **R$ 3,05** | ~R$ 3 |
| Ativação melhorou | 60% | 30% | 35% | R$ 4,81 | ~R$ 4,80 |
| Alvo da fase 2 | 70% | 30% | 40% | R$ 6,42 | ~R$ 6,40 |

\* teste→pagante de 30 a 40% é referência de mercado para apps de saúde com teste de 7
dias; o CicloLeve ainda tem 0 pagantes, então o número real pode ser bem menor.

Renovação no ano 2 (referência: 30 a 45% em saúde) acrescenta R$ 1 a 2 por instalação
ao longo do tempo. Não conta para decidir hoje.

### Referências de custo por instalação (CPI) no Brasil

- CPI mediano no Brasil, misturando plataformas, perto de US$ 5,84 em 2026, com faixa
  de US$ 0,30 a US$ 12 (Superads); Android global em torno de US$ 0,76 no 1º tri/2026
  (Singular). Em reais, Android no Brasil costuma ficar entre **R$ 2 e R$ 8** por
  instalação em campanhas de app do Google, variando com o criativo [AJUSTAR com os
  primeiros 7 dias de campanha].
- 93% do investimento em aquisição de apps no Brasil vai para Android (AppsFlyer).

### Conclusão que organiza o plano

Com o funil de hoje, uma instalação vale cerca de R$ 3 e custa, em mídia, de R$ 2 a
R$ 8. **Comprar instalação em escala hoje perde dinheiro.** O que muda a conta não é
negociar CPI; é cadastro→teste e teste→pagante, que são produto (ativação, paywall,
relatório para o médico como ganho concreto).

Então:
- **Mídia paga na fase 1 é laboratório**: descobre qual gancho e qual persona respondem,
  com orçamento pequeno e critérios de parada. Não tem meta de lucro.
- **Crescimento vem de orgânico + influenciadoras + ASO + indicação**, que custam tempo
  e cortesia, não CPI.
- **Escala paga só na fase 2**, quando os portões da seção 7 abrirem.

---

## 2. Fases

| Fase | Quando | Mídia paga | Foco |
|---|---|---|---|
| **0 · Preparar** | 09/12 → 17/12 (teste fechado) | R$ 0 | Contas, rastreamento, conta demo, criativos, 10+ influenciadoras abordadas, 6 virais agendados |
| **1 · Lançar e aprender** | Aprovação em produção (a partir de ~17/12) → 4 semanas | R$ 2.000 a R$ 3.000 no total [AJUSTAR] | Orgânico + influenciadoras no ar; mídia paga em teste de criativos; medir inst→cad e cad→teste |
| **2 · Escalar** | Só quando os portões abrirem | 50 a 70% da receita líquida do mês anterior + fixo [AJUSTAR] | Dobrar o que funcionou; TikTok; influenciadoras médias |

Sobre o calendário: de 24/12 a 01/01 o custo por mil (CPM) sobe e a atenção cai.
Janeiro é o melhor mês do ano para app de saúde ("esse ano eu vou me cuidar"). Se a
produção for aprovada até 20/12: orgânico e influenciadoras já em dezembro; mídia paga
a partir de **05/01/2027**.

### Uso da receita (fase 2)

Regra simples: a cada mês, metade a dois terços da receita líquida do mês anterior
volta para mídia e influenciadoras enquanto CAC ≤ portão; o resto cobre servidor,
ferramentas (IA, edição) e reserva para a conta Apple quando chegar a hora do iOS.

---

## 3. Canais, em ordem

### 3.1 Google App Campaigns (Google Ads para apps Android) · primeiro

Por quê primeiro: instalação medida direto pelo Play (sem SDK extra), eventos do
Firebase Analytics já no app, anúncio aparece na busca da Play Store (intenção alta:
"calendário menstrual", "menstruação atrasada", "período fértil"), YouTube e Discover.

- Objetivo: **instalações** (tCPI) nas 2 primeiras semanas; depois **ações no app** com
  evento `cadastro` (ou `sign_up`) do Firebase. Nunca otimizar por evento de saúde.
- Lance inicial: tCPI R$ 5 [AJUSTAR]; orçamento R$ 50/dia
- Ativos: 5 títulos (ganchos 1, 2, 7, 12, 28), 5 descrições, 20 imagens (capturas
  da loja + frases), 3 a 5 vídeos (institucional 30 s e UGC)
- Deixar rodar 7 dias sem mexer (aprendizado)
- Política: saúde é categoria sensível na publicidade personalizada; o anúncio fala do
  tema, nunca da pessoa ("você que está grávida" é proibido); público 18+

### 3.2 Meta (Instagram/Facebook) · segundo

Sem SDK da Meta no app (por decisão de LGPD e porque a Meta restringe eventos de
fontes de saúde: "Core setup" / restrições por evento / restrição total, e a API de
Conversões não contorna isso). Então:

- Objetivo: **tráfego** para a página da Play Store (ou **instalações de app** com
  medição só pelo Play/Firebase via UTM, sem evento de volta para a Meta)
- Público: mulheres 18–45, Brasil, Android; interesses amplos (bem-estar, nutrição,
  maternidade) ou **Advantage+ sem interesses**, deixando o criativo segmentar
- Criativos: os UGC (IA e reais) em reels e stories; 1:1 para feed
- Orçamento: R$ 30/dia em um conjunto de anúncios com 6 a 10 criativos
- Se um dia houver pixel no site, esperar que a Meta classifique o domínio como saúde
  e aceite só "Core setup"; nunca enviar eventos personalizados com termos de saúde
- Em cada anúncio, marcar conteúdo gerado por IA quando houver

### 3.3 TikTok Ads · fase 2

Mesma lógica da Meta (tráfego, sem SDK). Só depois que o orgânico no TikTok mostrar
qual vídeo prende. Conteúdo gerado por IA deve ser sinalizado na plataforma.

### 3.4 Busca do Google (texto) · fase 2, para a Fernanda

Palavras de alta intenção: "calculadora de ovulação", "dias férteis", "app período
fértil". CPC mais alto, conversão maior. Landing: `site/baixar.html` com UTM.

### 3.5 O que não fazer

- Comprar seguidores ou avaliações (viola Play e CONAR; destrói o sinal do painel)
- Rede de display genérica, campanhas "awareness" sem CTA, outdoor
- Qualquer campanha para menores de 18

---

## 4. Orçamento da fase 1 (4 semanas) [AJUSTAR]

| Item | Valor | Observação |
|---|---|---|
| Google App Campaigns | R$ 1.400 (R$ 50/dia) | 60% |
| Meta tráfego | R$ 840 (R$ 30/dia) | 40% |
| Ferramenta de UGC com IA | R$ 200 a 600 | 1 mês de Creatify ou HeyGen |
| Influenciadoras nano/micro | R$ 0 a 1.200 | Permuta com cortesia; cachê só em 1 ou 2 micro |
| **Total** | **R$ 2.400 a 4.000** | |

O que esse orçamento compra, com CPI de R$ 2 a 8: 300 a 1.100 instalações pagas.
Suficiente para ler inst→cad e cad→teste com algum sinal; insuficiente para ler
teste→pagante (poucos pagantes). Esse último número vem mais do orgânico e das
influenciadoras no mesmo período.

---

## 5. Matriz de criativos para teste

3 ganchos × 2 aberturas × 2 CTAs = 12 criativos, todos UGC com IA + tela da conta demo.

| Eixo | Variações |
|---|---|
| Gancho | dor/atraso (Carol) · curiosidade/fome (Carol) · tentante (Fernanda) |
| Abertura 0–2 s | rosto falando · tela do app |
| CTA | "baixe grátis" · "7 dias grátis no anual" |

Regras de leitura (por criativo, após R$ 150 gastos):
- CTR < 0,8% → pausar
- CPI > R$ 8 → pausar
- Melhores 3 → gerar 3 variações de cada (novo avatar, nova primeira frase) na semana seguinte
- O gancho vencedor vira briefing das influenciadoras e roteiro do próximo viral

---

## 6. Medição

### 6.1 Links com UTM (padrão único)

Formato do link da Play Store:

```
https://play.google.com/store/apps/details?id=com.cicloleve.app&referrer=utm_source%3D{fonte}%26utm_medium%3D{meio}%26utm_campaign%3D{campanha}%26utm_content%3D{peca}
```

| Campo | Valores |
|---|---|
| utm_source | google, meta, tiktok, influ, site, whatsapp, organico |
| utm_medium | cpc, cpi, reels, stories, bio, post |
| utm_campaign | fase1-p1, fase1-p2, influ-i{nn}, lancamento |
| utm_content | nome do arquivo do criativo, em código (ex.: ugc-ia_p1_g01_v1) |
| utm_term | não usar (nunca `{keyword}` do Google Ads) |

**O rótulo não pode ir no link.** O `utm_*` não é só nome de relatório: o referrer da Play é
lido pelo app e gravado **por conta** em `users.origem_fonte / origem_meio / origem_campanha /
origem_conteudo` (6.3), e o mesmo valor aparece no Google Ads, na Meta e no Firebase. Um
`utm_campaign=fase1-fernanda` ("persona tentante") ou um `utm_content` com sintoma
("menstruacao-atrasada"), fertilidade ("dias-ferteis") ou `utm_term` com a palavra-chave
buscada guardaria uma **inferência de saúde sobre pessoa identificável** — proibido em 6.4
("nem como evento personalizado, nem como nome de público") e em AGENTS.md ("Sem dados de
saúde no painel"). Mesma regra para nome de pessoa: `influ-i{nn}` em vez do @ da criadora.

Então o link leva **código** e a tradução fica em arquivo de marketing, sem vínculo com conta:

| Código | Significa | Onde está a tradução |
|---|---|---|
| `p1` / `p2` | persona do gancho | `marketing/saidas/2026-12-10-matriz-12-criativos.md` seção 0 |
| `g{nn}` | gancho da seção 3.1 | mesma tabela |
| `v1`..`v4` | abertura (rosto/tela) × CTA | mesma tabela |
| `i{nn}` | criadora | `marketing/saidas/influenciadoras-controle.md` (linha `nn`) |
| `viral_v{nn}` | vídeo orgânico | `marketing/videos.md` seção 3 (número da ideia) |

O Firebase Analytics no Android lê o referrer da Play Store sozinho: instalações e
eventos (`first_open`, `sign_up`) aparecem por campanha sem código novo. O Play Console
também mostra aquisições por canal com UTM. A página `site/baixar.html` repassa os
`utm_*` da própria URL para o `referrer` do link da Play (só esses parâmetros, cortados a
100 caracteres); sem UTM na URL, marca `utm_source=site&utm_medium=baixar`. O link da
Play fica atrás de `PLAY.ativo` no script da página: ligar no dia da aprovação em
produção.

Então, para divulgar, basta mandar as pessoas para a página com os UTMs:
`https://appcicloleve.atimoscrm.com.br/baixar.html?utm_source=influ&utm_medium=bio&utm_campaign=influ-i01`.
Vantagem sobre o link direto da Play: funciona também para quem abre no computador
(QR code mantém a URL com UTM) e para quem está no iPhone (vê o aviso).

### 6.2 O que olhar, com que frequência

| Frequência | Onde | O quê |
|---|---|---|
| Diário (fase 1) | Google Ads, Meta | gasto, CTR, CPI por criativo; aplicar regras da seção 5 |
| Diário | Play Console | instalações, desinstalações, nota |
| 2× por semana | Admin › Funil (coorte 7d) | cadastros, primeiro registro, teste, pagante |
| Semanal | Admin › Retenção | D1 e semana 1 da coorte da semana anterior |
| Semanal | Firebase | `first_open` e `sign_up` por utm_campaign → inst→cad por canal |
| Mensal | Planilha | CAC por pagante, receita líquida, decisão de fase |

### 6.3 Origem no painel

O app lê o referrer da Play na primeira abertura e manda no cadastro; o painel guarda
fonte, meio, campanha e conteúdo em cada conta. Com isso:

- **Funil** e **Retenção** têm um seletor "origem" no topo (todas, cada fonte, sem origem)
- o Funil mostra a tabela "Por origem da instalação": cadastros, 1º registro, teste e
  pagante por fonte / meio / campanha, para comparar orgânico × pago × influenciadora
- o detalhe da conta em Usuárias mostra a origem

Vale a partir da **próxima build nativa** (a leitura do referrer é código nativo; a
build atual das testadoras não envia origem, e essas contas aparecem como "sem origem").

### 6.4 Dados de saúde e plataformas de anúncio (não negociável)

Nenhum evento de sintoma, ciclo, fertilidade, gravidez ou teste sai do app para Google
Ads, Meta ou TikTok, nem como evento personalizado, nem como nome de público. Eventos
permitidos para otimização: `first_open`, `sign_up`/`cadastro`, `in_app_purchase`
(valor, sem detalhe do módulo). O Firebase Analytics já está configurado com o ID de
publicidade bloqueado (ficha, Segurança dos dados): manter.

---

## 7. Portões: quando parar, quando escalar

### Parar a mídia paga (qualquer um basta)

- 4 semanas de fase 1 e cad→teste abaixo de 20%
- Teste→pagante abaixo de 20% com pelo menos 20 testes iniciados
- D1 (voltou no dia seguinte) abaixo de 15% nas coortes pagas
- Desinstalação em 7 dias acima de 50%

Parar não é desistir: é voltar para produto (ativação, paywall) com os dados na mão e
manter orgânico + influenciadoras rodando.

### Abrir a fase 2 (todos juntos, lidos no Admin › Funil e › Retenção)

| Métrica | Hoje | Portão |
|---|---|---|
| D1 | ~10% (2/21) | ≥ 25% |
| Semana 1 ativa | 0 a 33% por coorte | ≥ 15% |
| Cadastro → teste | 19% | ≥ 25% |
| Teste → pagante | 0/4 | ≥ 30% (mín. 20 testes) |
| CAC por pagante (mídia + cachês ÷ pagantes atribuídos) | n/d | ≤ R$ 60 |
| Nota na Play | n/d | ≥ 4,3 com 30+ avaliações |

Referências de D1 e semana 1 vêm de apps de saúde com uso diário; são alvos, não
médias do CicloLeve.

---

## 8. Checklist da fase 0 (até 17/12)

- [ ] Conta Google Ads criada e vinculada ao Play Console e ao projeto Firebase
- [ ] Evento `sign_up` (ou `cadastro`) marcado como conversão no Firebase/Google Ads
- [ ] Meta Business Suite: página, Instagram profissional, conta de anúncios, método de pagamento
- [ ] Conta demo com dados fictícios e cortesia sem prazo (também serve para o Google)
- [ ] Padrão de UTM da seção 6.1 documentado e 1 link por canal gerado
- [x] `site/baixar.html` repassando UTM para a Play Store (falta só ligar `PLAY.ativo` na aprovação)
- [ ] 12 criativos da matriz (seção 5) prontos e nomeados
- [ ] Institucional 60 s + 2 cortes de 30 s
- [ ] 10 a 15 influenciadoras abordadas; 5 com acesso em mãos
- [ ] 6 virais gravados e agendados para a semana de lançamento
- [ ] Planilha de medição com as abas: campanhas, influenciadoras, semanal
- [ ] Programa de taxa reduzida do Play (15%) confirmado

---

## Referências

- CPI Brasil e Android 2026: [Superads, custo por instalação no Brasil](https://www.superads.ai/facebook-ads-costs/cost-per-app-install/brazil); [Singular, relatório trimestral 2026 Q1](https://www.singular.net/pt/quarterly-report-2026-q1/); [AppsFlyer, app marketing no Brasil](https://www.appsflyer.com/pt/resources/reports/gated/report-app-marketing-brazil/)
- Restrições da Meta para fontes de saúde: [Stape, data sharing restrictions healthcare](https://stape.io/news/meta-data-sharing-restrictions-healthcare); [Search Engine Land](https://searchengineland.com/meta-ads-restrictions-health-wellness-campaigns-453094); [Freshpaint](https://freshpaint.io/blog/meta-data-restrictions)
- Preços de influenciadoras no Brasil 2026: [Influee](https://influee.co/br/blog/instagram-influencer-pricing); [CreatorsJet](https://www.creatorsjet.com/pt-BR/blog/taxas-de-influenciadores-por-plataforma-e-numero-de-seguidores-baseado-em-12000-campanhas); [Shopify BR](https://www.shopify.com/pt/blog/precos-de-influencers)
- Ferramentas de UGC com IA: [Creatify, 8 best AI UGC tools 2026](https://creatify.ai/pt/blog/the-8-best-ai-ugc-ad-tools-in-2026); [Predis, Arcads alternatives](https://predis.ai/resources/?p=90634)
- Guia CONAR 2026 (influenciadores e IA): [Migalhas](https://www.migalhas.com.br/depeso/456124/guia-conar-2026-o-que-todo-influenciador-precisa-saber-agora); [Propmark](https://propmark.com.br/digital/conar-atualiza-guia-de-publicidade-com-influenciadores-e-inclui-regras-sobre-ia/); [Mundo do Marketing](https://mundodomarketing.com.br/marketing-de-influencia-entra-na-era-do-compliance-apos-novo-guia-do-conar)
