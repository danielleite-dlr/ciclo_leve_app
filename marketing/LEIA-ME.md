# CicloLeve: divulgação e aquisição de pagantes

Pasta de trabalho da frente de divulgação. Roda em paralelo com a frente de
produto (ativação e retenção, acompanhadas no painel admin em Funil e Retenção).

## Princípio que organiza tudo

Divulgação só vira pagante se o app segurar quem entra. Hoje (09/12/2026) o painel
mostra 21 cadastros, 10 primeiros registros, 4 testes grátis e 0 pagantes; 2 de 21
voltaram no dia seguinte. Por isso o plano tem **duas velocidades**:

| Agora, no teste fechado (até 17/12) | Depois, com o app em produção |
|---|---|
| Preparar: persona, mensagens, roteiros, vídeos, influenciadoras, contas de anúncio, rastreamento | Rodar: orgânico e influenciadoras primeiro; mídia paga em orçamento de teste |
| Custo em mídia: R$ 0 | Escalar mídia **só** quando os portões do `plano-de-midia.md` abrirem |

Preparar não depende da retenção melhorar. Gastar depende.

## Documentos

| Arquivo | O que tem | Quando usar |
|---|---|---|
| `persona.md` | Quem compra (2 personas + anti-persona), dores, gatilhos, objeções, onde está | Antes de escrever qualquer peça |
| `ganchos-e-mensagens.md` | Posicionamento, ganhos por módulo, 30 ganchos por ângulo, matriz ganho × canal, objeções, o que nunca dizer | Ao criar anúncio, post, roteiro, resposta a comentário |
| `influenciadoras-e-ugc.md` | Programa de influenciadoras (tiers, critérios, permuta com cortesia, briefing, abordagem) e UGC com IA (ferramentas, fluxo, regras CONAR) | Semana que vem, recrutamento |
| `videos.md` | Roteiro institucional (60 s), 3 roteiros UGC (20 a 30 s), 12 ideias de vídeo viral, fórmulas de gancho, checklist de gravação | Produção dos vídeos |
| `plano-de-midia.md` | Economia unitária (quanto pode custar uma instalação), fases, canais, orçamento de teste, matriz de criativos, medição, portões de escala, LGPD e restrições da Meta | Antes de ligar qualquer campanha |
| `cronograma.md` | Dia a dia até 17/12 e semanas seguintes, as duas frentes lado a lado | Todo dia |

## O que já existe e este plano reaproveita

- Ficha da Play Store e ASO prontos: `loja/google-play/ficha.md` e `aso.md`
- Capturas com legenda: `loja/google-play/prints/01..05.png`
- Site com página de download, FAQ e planos: `site/index.html`, `site/baixar.html`
- Página de inscrição de testadoras (modelo para captação): `site/testadoras.html`
- Premium cortesia pelo admin (7d, 30d, 3m, 1 ano, sem prazo): base para permuta com influenciadoras
- Firebase Analytics já no app: captura automaticamente a campanha (UTM) do link da Play Store no Android, sem código novo
- Aviso legal da ficha (não é dispositivo médico nem método contraceptivo): vale para toda peça de divulgação

## Regras que valem para toda a divulgação

1. Nenhum dado de saúde sai do app para plataforma de anúncio. Eventos para Meta,
   Google Ads ou TikTok ficam em instalação e cadastro, nunca sintoma, ciclo ou fertilidade.
2. Nenhuma gravação de tela usa conta real. Só a conta de demonstração com dados fictícios.
3. Nenhum depoimento inventado. Avatar de IA apresenta e demonstra; quem fala "eu usei
   e aconteceu X" é testadora real, com autorização por escrito.
4. Nenhuma promessa médica ou contraceptiva. Lista completa em `ganchos-e-mensagens.md`.
5. Toda peça de influenciadora leva identificação de publicidade (#publi) e, se tiver IA,
   diz que tem.
