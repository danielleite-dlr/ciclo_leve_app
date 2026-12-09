# Cronograma: as duas frentes lado a lado

Frente **Produto** = ativação, retenção, loja, acesso à produção.
Frente **Divulgação** = tudo desta pasta. Mídia paga em R$ 0 até a produção aprovada.

Datas fixas: teste fechado completa 14 dias em **17/12/2026**; mídia paga começa em
**05/01/2027** (evitar a semana de 24/12 a 01/01, CPM alto e atenção baixa).

---

## Semana 1 · 09 a 15/12 (teste fechado, dias 6 a 12)

| Dia | Produto | Divulgação |
|---|---|---|
| Ter 09 | Build nativa (ativa o pedido de avaliação); webhook do RevenueCat apontado para a API | Ler `persona.md` e `ganchos-e-mensagens.md`; marcar o que não bate com o que você ouve das testadoras |
| Qua 10 | Colar textos novos da ficha e reordenar capturas (02 primeiro) no Play Console | Criar conta demo com dados fictícios + cortesia sem prazo; gravar as 6 telas base (calendário, registro, dica, fertilidade, histórico, relatório) |
| Qui 11 | Resolver os 2 `[AJUSTAR]` de `acesso-producao.md`; preencher Data Safety | Abrir Google Ads vinculado ao Play e ao Firebase; Meta Business Suite; definir UTMs |
| Sex 12 | Verificar Crashlytics da versão atual; confirmar programa de taxa de 15% | Listar 30 criadoras (nano/micro/tentantes); enviar 15 DMs com a mensagem de `influenciadoras-e-ugc.md` |
| Sáb 13 | **Olhar Admin › Retenção: coorte 07/12, primeira com o fluxo novo** (D1 e começo da semana 1) | Gravar institucional 60 s (narração) e montar 2 cortes de 30 s |
| Dom 14 | Pedir às testadoras 20 s de depoimento (3 com cortesia 1 ano) | Assinar 1 ferramenta de UGC com IA; gerar UGC 1 em 5 avatares |
| Seg 15 | Ler Funil (coorte 7d): primeiro registro subiu dos 48%? | Gerar UGC 2 e 3 em 5 avatares cada; montar os 12 criativos da matriz |

**Decisão de sábado 13/12**: se a coorte de 07/12 mostrar D1 ≥ 20%, a ativação está
funcionando e a fase 1 segue como planejada. Se continuar perto de 10%, a fase 1 começa
só com orgânico e influenciadoras, e a mídia paga espera a próxima rodada de produto
(paywall pelo relatório para o médico, e-mails de ciclo de vida que ficaram para depois).

## Semana 2 · 16 a 22/12 (dia 14 e pedido de produção)

| Dia | Produto | Divulgação |
|---|---|---|
| Ter 16 | Checklist final de `acesso-producao.md`; conta demo testada no login | Gravar 6 virais (ideias 1, 3, 4, 8, 11, 12 de `videos.md`); legendar |
| **Qua 17** | **Solicitar acesso à produção** (12 testadoras ainda dentro) | Fechar com 5 influenciadoras: acesso + briefing; combinar postagem para a semana da aprovação |
| Qui 18 | Acompanhar revisão do Google (pode levar dias) | Agendar os 6 virais (1 por dia útil a partir da aprovação); perfil do Instagram com bio, link e destaques |
| Sex 19 | Conferir no Admin › Funil que a build nova já envia origem (tabela "Por origem da instalação") | Planilha de medição pronta (campanhas, influenciadoras, semanal) |
| 20 a 22 | Se aprovado: publicar em produção; ligar `PLAY.ativo` em `site/baixar.html` e rodar `deploy/atualizar-site.sh`; monitorar Crashlytics e nota | Se aprovado: ligar orgânico (virais) e avisar influenciadoras; mídia paga ainda não |

## 23/12 a 04/01 · entre o Natal e a volta

- Produto: observar Funil e Retenção das primeiras coortes orgânicas de produção; corrigir o que o Crashlytics mostrar; responder avaliações na loja em 24 h
- Divulgação: virais rodando, influenciadoras postando, cortesias de 30 dias aplicadas pelo admin para quem se cadastrar no formulário; nenhum real em mídia
- Preparar: campanhas montadas e pausadas no Google Ads e na Meta, criativos subidos, para ligar no dia 05/01

## Fase 1 · 05/01 a 01/02/2027 (4 semanas de laboratório)

| Semana | Mídia | Leitura | Produto em paralelo |
|---|---|---|---|
| 1 (05–11/01) | Google tCPI R$ 50/dia + Meta R$ 30/dia; 12 criativos; não mexer | CTR e CPI por criativo (regras da seção 5 do plano) | Nada que mude o funil (para a leitura ser limpa) |
| 2 (12–18/01) | Pausar perdedores; 3 variações dos 3 melhores | inst→cad por canal (Firebase); Funil coorte 7d | Paywall pelo relatório para o médico (se o Funil mostrar teste→pagante fraco) |
| 3 (19–25/01) | Gancho vencedor vira briefing de influenciadoras e novo viral | D1 e semana 1 das coortes pagas vs. orgânicas | E-mails de ciclo de vida (adiados) se a retenção pedir |
| 4 (26/01–01/02) | Manter; nenhum aumento de orçamento | **Decisão de fase**: portões da seção 7 do plano | Código de indicação (cortesia) se as influenciadoras estiverem convertendo |

**Decisão de 01/02/2027**: fase 2 (escalar) ou voltar para produto com orgânico rodando.

---

## O que é seu e o que posso fazer

**Só você**: Play Console (ficha, acesso à produção, conta demo), build nativa com EAS,
contas de anúncio e pagamento, contratar ferramentas, falar com influenciadoras e
testadoras, gravar voz ou aparecer.

**Posso fazer**: `site/baixar.html` com repasse de UTM; origem (utm) no cadastro e filtro
por canal no Funil e na Retenção; código de indicação reaproveitando a cortesia;
paywall reordenado pelos ganhos; roteiros extras por gancho vencedor; planilha de
medição; conferência de qualquer peça contra a lista de frases proibidas.
