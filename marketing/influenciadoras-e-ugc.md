# Influenciadoras e UGC (real e com IA)

Dois caminhos para o mesmo resultado: vídeo de alguém falando do app em primeira
pessoa, com cara de conteúdo e não de anúncio.

- **Influenciadoras reais**: alcance próprio delas + conteúdo que você reaproveita em anúncio
- **UGC com IA**: volume de variações baratas para testar ganchos em mídia paga

O que não muda em nenhum dos dois: regras da seção 4.

---

## 1. Programa de influenciadoras

### 1.1 Tiers e o que esperar

| Tier | Seguidores | Como pagar | Quantas | Para que |
|---|---|---|---|---|
| Nano | 1 mil a 10 mil | Permuta: premium cortesia 1 ano + brinde opcional | 10 a 20 | Volume de conteúdo autêntico, direitos de uso para anúncio |
| Micro | 10 mil a 50 mil | Permuta + cachê pequeno (referência de mercado: R$ 300 a R$ 600 por reels; com direitos de uso, mais) | 5 a 8 | Alcance qualificado no nicho |
| Média | 50 mil a 300 mil | Cachê (R$ 600 a R$ 1.500+, varia muito) | 1 a 2, só na fase 2 | Pico de instalações, prova social |
| Profissionais de saúde (ginecologista, nutricionista) | qualquer | Cachê ou parceria de conteúdo | 1 a 2 | Credibilidade; cuidado com claims (seção 4) |

Fonte das faixas de preço: tabelas públicas de 2026 citadas em `plano-de-midia.md`,
seção Referências. Variam por engajamento, nicho e direitos de uso; negocie por
visualização média, não por seguidor.

### 1.2 Critérios de escolha (vale mais que seguidor)

- Público feminino adulto, Brasil, Android (olhar comentários: quem comenta?)
- Fala de corpo, ciclo, nutrição, treino feminino, maternidade/tentantes, humor de TPM
- Engajamento acima de 3% em reels (comentários reais, não emoji)
- Já fez publi de app? Como ficou? Pareceu natural?
- Não vende curso de "método natural" nem contraceptivo "natural" (anti-persona)
- Nunca fez publi de produto de saúde com promessa médica

### 1.3 Modelos de acordo

**A) Permuta com cortesia (nano e micro)**
1. A influenciadora recebe premium cortesia "sem prazo" na conta dela (admin > Usuárias > cortesia)
2. Grava 1 reels + 3 stories em 2 semanas
3. Suas seguidoras ganham **30 dias de premium**:
   - Hoje: formulário no site (modelo: `site/testadoras.html`) onde a seguidora deixa o
     e-mail cadastrado no app; você aplica a cortesia de 30 dias pelo admin em lote (manual,
     cabe para até ~50 por campanha)
   - Depois: código de indicação no app (melhoria já proposta; reaproveita a cortesia)
4. Direitos de uso do vídeo em anúncio por 90 dias, por escrito

**B) Cachê + direitos (micro e média)**
- Pague metade na entrega e metade na publicação
- Peça o arquivo bruto (sem música licenciada) para usar em anúncio
- Direitos de uso de 90 a 180 dias, especificados por canal (Meta, Google, TikTok)

**C) Afiliada por resultado** (só quando houver código de indicação no app)
- % sobre a primeira assinatura anual ou cortesia estendida por indicação convertida

### 1.4 Briefing (enviar junto com o acesso)

```
Oi, [nome]! Obrigado por entrar. Segue o combinado do vídeo:

O QUE É: CicloLeve, calendário menstrual brasileiro. Prevê a próxima menstruação e o
período fértil e dá uma dica do dia a partir de 4 perguntas (inchaço, fome, humor, sono).

O QUE MOSTRAR (escolha 1 foco, não os 3):
 - "quando vem e se atrasou": tela do calendário com a janela da menstruação
 - "o que fazer hoje": o registro de 1 minuto e a dica do dia que apareceu
 - "dias férteis" (se você fala com tentantes): tela de fertilidade com a chance do dia

COMO FALAR: do seu jeito, em primeira pessoa, mostrando a tela. Fala o que você
achou de verdade, inclusive o que não gostou. Não precisa de roteiro decorado.

PODE DIZER: "prevê", "me avisa", "dica do dia", "em português", "sem anúncio",
"cadeado com digital", "relatório pro médico", "7 dias grátis no anual".

NÃO PODE DIZER: que previne gravidez / é tabelinha / método contraceptivo; que
diagnostica ou trata qualquer coisa; que é "100% preciso"; que substitui o médico.
Se citar fertilidade: "para quem quer engravidar".

OBRIGATÓRIO: #publi ou "parceria paga" visível (regra do CONAR); link na bio para a
Play Store (eu te mando o link certo); frase "não é método contraceptivo" na legenda.

GRAVAÇÃO: use a sua conta (os dados são seus; mostre só o que quiser) ou a conta demo
que eu te passo. Formato vertical 9:16, 20 a 45 segundos.

ENTREGA: me manda o vídeo antes de postar só para eu conferir as frases proibidas.
Não mexo em opinião nem em estilo.
```

### 1.5 Mensagem de abordagem (DM)

```
Oi, [nome]! Sou o Daniel, criador do CicloLeve, um calendário menstrual brasileiro que
está saindo do teste fechado agora. Acompanho seu conteúdo sobre [tema específico dela]
e acho que suas seguidoras iam gostar: o app prevê a menstruação e o período fértil e
dá uma dica prática por dia, em português, sem anúncio.

Proposta: premium vitalício pra você, 30 dias de premium pras suas seguidoras e
[cachê de R$ X / permuta] por 1 reels + 3 stories. Posso te mandar o acesso hoje pra
você testar uma semana antes de decidir. Faz sentido?
```

Mande para 3 vezes mais criadoras do que precisa; a taxa de resposta em DM fria fica
em torno de 20 a 30%.

### 1.6 Como medir cada influenciadora

- Link exclusivo da Play Store com UTM (`utm_source=influ&utm_campaign=nome`), ver
  `plano-de-midia.md` seção 6; o Firebase lê o referrer do Play automaticamente
- Cortesias aplicadas pelo admin com motivo `influ:nome` (campo "motivo" da cortesia),
  para contar depois
- Planilha: criadora, data, alcance, cliques, cadastros (UTM), cortesias, custo → custo por cadastro

---

## 2. UGC com IA

### 2.1 Para que serve (e para que não)

Serve: produzir 10 a 20 variações de um roteiro de 15 a 30 s por semana, com
apresentadoras diferentes, para descobrir em mídia paga **qual gancho** funciona antes
de gastar com criadora real ou produção.

Não serve: substituir depoimento. Um avatar dizendo "eu uso há 3 meses e minha TPM
melhorou" é depoimento falso: fere o CONAR (veracidade e identificação), a política de
anúncios da Meta e do Google (conteúdo enganoso) e a confiança do público que mais
importa (saúde da mulher). O avatar **apresenta e demonstra**; não testemunha.

### 2.2 Ferramentas (preços de referência, confirmar no site)

| Ferramenta | Uso | Referência de preço (2026) |
|---|---|---|
| Arcads | Avatares estilo UGC, mais realistas | Sem preço público; relatos em torno de US$ 110/mês por ~10 vídeos |
| Creatify | Volume de variações a partir de link/roteiro | A partir de ~US$ 39/mês |
| HeyGen | Apresentadora falando PT-BR, tom explicativo | A partir de ~US$ 29/mês |
| ElevenLabs | Voz PT-BR para narração do institucional | Plano inicial baixo; usar voz com sotaque brasileiro |
| CapCut | Legendas, cortes, montagem com gravação de tela | Grátis/Pro |
| Veo / geração de vídeo | B-roll genérico (cozinha, caminhada, calendário na mesa) | Varia |

Comece com **uma** ferramenta de avatar (Creatify ou HeyGen pelo preço) e o CapCut.
Arcads só se a mídia paga mostrar que o formato UGC puro converte melhor que
apresentação + tela.

### 2.3 Fluxo de produção (1 roteiro → 10 variações)

1. Escolha 1 gancho de `ganchos-e-mensagens.md` e 1 ganho
2. Roteiro de 20 a 30 s em `videos.md` (estrutura gancho → problema → tela → CTA)
3. Gere o avatar falando o roteiro em PT-BR (3 a 5 apresentadoras diferentes, mesma fala)
4. Grave a tela do app na **conta demo** (nunca conta real) mostrando o ganho
5. Monte no CapCut: avatar 2 s → tela 10 s → avatar 3 s → CTA; legendas grandes
6. Adicione o selo "Vídeo criado com IA" (seção 4) e a frase legal na legenda
7. Exporte 9:16 e 1:1; nomeie `ugc-ia_[gancho]_[avatar]_[v].mp4`
8. Suba como 1 criativo por variação na campanha de teste (ver `plano-de-midia.md` seção 5)

Meta: 2 roteiros por semana × 5 avatares = 10 criativos/semana, custo de ferramenta
menor que um reels de micro influenciadora.

### 2.4 Variações que valem testar primeiro

- Gancho dor (atraso) × gancho curiosidade (fome dia 22) × gancho tentante
- Avatar falando no início vs. tela do app no início (0 a 2 s)
- Com e sem a frase "feito no Brasil, em português"
- CTA "baixe grátis" vs. "7 dias grátis no anual"

---

## 3. UGC real (testadoras)

As 12 testadoras são a fonte mais barata de depoimento verdadeiro.

- Pedir por WhatsApp, individualmente: "você gravaria 20 segundos contando o que mais
  usa no app?" Oferecer premium cortesia de 1 ano como agradecimento
- Autorização por escrito (mensagem no WhatsApp com "autorizo o uso da minha imagem e
  voz em divulgação do CicloLeve" já serve como início; formalizar por e-mail)
- Primeiro nome ou só voz, como ela preferir; nunca mostrar a tela dela (dado de saúde),
  mostrar a conta demo por cima
- Nenhum roteiro: 3 perguntas ("o que você usa mais?", "o que mudou na sua rotina?",
  "pra quem você indicaria?")

---

## 4. Regras (CONAR, Meta/Google, LGPD)

1. **Identificação publicitária**: toda peça paga ou com permuta leva #publi / "parceria
   paga" visível desde o primeiro segundo. Guia do CONAR para influenciadores (edição de
   maio/2026, em vigor desde 01/06/2026).
2. **IA declarada**: conteúdo gerado ou alterado por IA, avatares e influenciadoras
   virtuais devem ser apresentados com transparência (mesmo guia). Na prática: selo
   "Criado com IA" no vídeo e na legenda; no Meta e no TikTok, marcar a opção de conteúdo
   gerado por IA ao subir.
3. **Veracidade**: IA não reduz responsabilidade pelo conteúdo. Avatar não testemunha;
   números só os que existem; sem "antes e depois".
4. **Sem rosto real sem autorização**: não gerar avatar parecido com pessoa real
   (influenciadora, atriz, usuária).
5. **Saúde**: nenhuma peça (real ou IA) usa as frases proibidas de
   `ganchos-e-mensagens.md` seção 6. Profissional de saúde em vídeo fala de ciclo, não
   endossa "eficácia".
6. **LGPD**: gravação de tela só com conta demo; depoimento real com autorização;
   nenhuma lista de seguidoras sai da influenciadora para você sem consentimento (a
   seguidora se cadastra sozinha no formulário).
7. **Direitos de uso**: por escrito, com prazo e canais. Sem isso, o vídeo da criadora
   não pode virar anúncio.

---

## 5. Checklist antes de publicar qualquer vídeo

- [ ] Um gancho, um ganho, um CTA
- [ ] Nenhuma frase da lista proibida
- [ ] "Não é método contraceptivo" na legenda
- [ ] #publi (se parceria) e "Criado com IA" (se IA)
- [ ] Tela gravada na conta demo
- [ ] Link da Play Store com UTM certo
- [ ] Autorização de imagem (se pessoa real) e direitos de uso (se for virar anúncio)
