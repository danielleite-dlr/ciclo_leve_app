# Depois que você aprova: o que roda sozinho

Aprovar no quadro (ou escrever `APROVADO`) não é o fim do trabalho do agente: é o começo da
parte que não precisa de você. Este arquivo é o contrato do que acontece **sozinho** depois de
cada aprovação, e do que de fato ainda é seu. O `/decisoes` executa isto; o vigia da VPS
(`deploy/decisoes-watch.sh`) chama o `/decisoes` sozinho quando há decisão nova no quadro.

## Regra geral

1. **Conformidade fecha antes de qualquer coisa.** Se a versão aprovada não tem veredito do
   `divulgacao-conformidade` (ou o veredito é de uma versão anterior), ele roda agora. Reprovou:
   o agente dono corrige, revisa de novo (até 2 rodadas). Ainda reprovado: a peça volta ao quadro
   como pendente com o motivo, e nada dela segue adiante. Aprovação sua não derruba regra de
   CONAR, LGPD ou Play.
2. **Tudo que é texto, link, planilha, prompt ou checklist é feito pelos agentes, agora**, sem
   voltar para você aprovar de novo. A saída se chama **pacote** e vai para a coluna Aprovadas
   do quadro já marcada como derivada (não pede decisão).
3. **O pacote termina com a lista do que só você faz**, em ordem, com o bloco pronto para copiar
   em cada passo e o tempo estimado. Nada nessa lista é "escrever" ou "pensar": é conta, upload,
   gravação, dinheiro ou conversa com gente.
4. **Edição sua no quadro ("Salvar alteração") vale como aprovação do seu texto**: o arquivo é
   reescrito com a sua versão, passa pela conformidade e segue o mesmo caminho. Se a sua edição
   tiver frase proibida, o pacote não sai e o cartão volta com a frase apontada.
5. **Reprovação sua**: o agente dono refaz seguindo o seu comentário, passa pela conformidade e
   o cartão volta ao quadro como pendente. Nada mais roda até você decidir de novo.

## O que roda por tipo de entrega

| Entrega aprovada | Quem roda, em paralelo | O que sai (pacote) |
|---|---|---|
| **Criativos** (matriz, roteiro, legenda, anúncio) — `divulgacao-criativos` | `divulgacao-criativos` → kit de produção; `divulgacao-medicao` → links e linhas da planilha | `AAAA-MM-DD-pacote-<peça>.md`: por criativo, o **prompt completo** para a ferramenta de avatar (fala em PT-BR, duração, tom, enquadramento, o que o avatar não diz), a **folha de montagem** (ordem das cenas, tempos, texto na tela, selo IA, export 9:16 e 1:1, nome do arquivo), a **legenda final por plataforma** e o texto de apoio, as **configurações de upload** (público 18+, marcar IA, link com UTM do criativo), e o **bloco CSV** da aba campanhas com uma linha por `utm_content` |
| **Influenciadoras** (abordagem, DMs, briefing, termo) — `divulgacao-influenciadoras` | `divulgacao-influenciadoras` → pacote de envio; `divulgacao-medicao` → link por código `i<nn>` e CSV da aba influenciadoras | `AAAA-MM-DD-pacote-influenciadoras.md`: por código, **DM final** (só `[@]` e `[GANCHO DELA]` em aberto), **link UTM** pronto, **instrução da cortesia** no admin (caminho, prazo, motivo `influ:<nome>`), briefing a anexar, **follow-ups** D+3 e D+7 prontos, termo de imagem e voz, e a linha da planilha |
| **Loja** (ficha, ASO, respostas a avaliações) — `divulgacao-loja` | `divulgacao-loja` → pacote Play Console | `AAAA-MM-DD-pacote-play-console.md`: **campo por campo** do Console (caminho de menu, texto, contagem de caracteres), ordem das capturas, e as respostas a avaliações indexadas por nota e caso |
| **Medição** (links, planilha, relatório) — `divulgacao-medicao` | ninguém mais | `AAAA-MM-DD-pacote-planilha.md`: as abas em **CSV** prontas para importar no Sheets e a lista de links; se for relatório semanal, o veredito de portão em uma linha |
| **Pacote**, kit ou links (arquivo `*-pacote-*`, `*-kit-*`, `*-links-*`) | ninguém | É derivado: só entra no log. Aprovar um pacote não gera outro pacote |

## O que continua sendo seu (e por quê)

| Passo | Por que o agente não faz |
|---|---|
| Criar a conta demo com dados fictícios no app | É uma conta no app, e o roteiro dela está em `videos.md` seção 0; o agente não escreve no banco |
| Gravar as telas, gerar o avatar na ferramenta, montar no CapCut | Precisa de celular, ferramenta paga e conta sua. Com chave de API da ferramenta de avatar (HeyGen/Creatify/ElevenLabs), a geração do vídeo pode virar passo do agente: é a próxima fronteira de autonomia, se você quiser contratar |
| Subir no Google Ads, na Meta, no TikTok; ligar orçamento | Conta de anúncio, dinheiro e política da plataforma. Sem API aprovada, é manual |
| Enviar DM, responder criadora, conceder cortesia no admin | Conversa com gente e ação no painel com a sua senha |
| Colar no Play Console; responder avaliação | Conta de desenvolvedor; a resposta pública leva o seu nome |
| Build nativa, `PLAY.ativo`, deploy do site | Infra e loja |

Tudo isso chega para você **pronto para copiar**, no pacote, na ordem certa. O seu trabalho
depois de aprovar passa a ser executar uma lista, não decidir nem escrever.

## Onde acompanhar

- Quadro: https://apicicloleve.atimoscrm.com.br/api/v1/admin/divulgacao — o pacote aparece na
  coluna **Aprovadas** com o selo "derivada", sem pedir clique
- `marketing/saidas/log-aprovacoes.md` — linha da decisão e linha do pacote, com o que ficou
  com você
- `marketing/saidas/atividade.log` — `COMECOU`/`TERMINOU` de cada agente; o vigia da VPS
  escreve `VIGIA` quando dispara o `/decisoes` sozinho
