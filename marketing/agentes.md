# Agentes de divulgação

Seis agentes em `.claude/agents/` executam a frente de divulgação dentro do Claude Code.
Painel visual das ações: ver link no final deste arquivo.

## Como rodar

- `/divulgacao` → briefing do dia com as tarefas numeradas para aprovar
- `/divulgacao semana` → o mesmo para a semana
- `APROVADO 2` ou `APROVADO tudo` → o gerente despacha as tarefas da fila na hora
- `Use o agente <nome> para: <tarefa>. APROVADO.` → executa uma tarefa específica

## O gatilho é a palavra APROVADO

O hook `.claude/hooks/aprovado.py` (registrado em `.claude/settings.json`) lê toda mensagem
sua. Quando encontra `APROVADO`, injeta a ordem de execução autônoma:

1. O agente certo é escolhido pelo nome, pelo número da tarefa ou pelo assunto.
2. Ele vai até o fim na mesma resposta, sem perguntar escopo nem devolver plano. Insumo que
   falta vira `[SUPOSIÇÃO]` registrada no arquivo.
3. Toda peça publicável passa sozinha pelo `divulgacao-conformidade`; se reprovar, o agente
   corrige e revisa de novo, até 2 rodadas.
4. A entrega é gravada em `marketing/saidas/` e registrada em
   `marketing/saidas/log-aprovacoes.md`.

Sem a palavra `APROVADO`, nada executa: o agente só propõe.

## O quadro no painel admin

https://apicicloleve.atimoscrm.com.br/api/v1/admin/divulgacao — quatro colunas:

| Coluna | O que cai nela |
|---|---|
| Rodando | agentes trabalhando agora, com o passo atual |
| Em revisão | tudo que o agente escreveu em `marketing/saidas/` e você ainda não decidiu |
| Devolvidas | o que você reprovou ou editou, esperando o computador aplicar |
| Aprovadas | fechadas |

Clicando no cartão você lê o conteúdo inteiro, **copia**, **edita** no próprio campo,
escreve um comentário e decide: **Aprovar**, **Salvar alteração** ou **Reprovar**.

A decisão fica guardada no banco e volta para cá com o comando `/decisoes`:

- aprovada → registra no `log-aprovacoes.md`
- alterada → grava o texto que você editou por cima do arquivo
- reprovada → chama o agente dono para refazer seguindo o seu comentário

O quadro sobrevive a reinício da API (tabela `divulgacao_entregas`). Já a faixa de
atividade ao vivo (quem está rodando, passos, relatórios) fica em memória e zera.

## Como saber se um agente está trabalhando

Enquanto roda, o agente aparece como uma linha de tarefa no chat, que você pode abrir para
ver o que ele está fazendo. Fora do chat, cada ferramenta que ele usa vira um **passo**
(`Read persona.md`, `Write criativos.md`), e é isso que mostra que ele está andando: passo
novo = andando; nenhum passo há 3 minutos = ou um passo longo, ou parou. Ao terminar, o
texto que ele devolveu é gravado como relatório. As provas:

| Onde | O que mostra |
|---|---|
| Painel admin, de qualquer lugar: https://apicicloleve.atimoscrm.com.br/api/v1/admin/divulgacao | quem está trabalhando agora, **o passo em que está** (a última ferramenta que usou e há quanto tempo), o relatório de cada agente que terminou e os 40 últimos eventos. Avisa quando fica 3 min sem passo novo ou 15 min sem terminar. Recarrega sozinha a cada 20 s. Pede a senha do admin; abre no celular |
| Painel ao vivo (`./marketing/abrir-painel.sh`, depois http://127.0.0.1:8787/painel-divulgacao.html) | faixa no topo com ponto pulsando: quem está trabalhando, em que tarefa, desde que horas, e aviso se passar de 15 minutos. Atualiza sozinha a cada 5 s |
| `marketing/saidas/atividade.log` | uma linha `COMECOU` e uma `TERMINOU` por agente, com hora e tarefa. `COMECOU` sem `TERMINOU` = ainda rodando (ou a sessão caiu) |
| `marketing/saidas/` | o arquivo da entrega, com data e hora |
| `marketing/saidas/relatorios/` | o **output** do agente: o texto que ele devolveu ao terminar, um arquivo por execução |
| `marketing/saidas/log-aprovacoes.md` | tarefa, agente, arquivo, veredito da conformidade e o que ficou com você |

O comando `/status-divulgacao` lê os três de uma vez e responde: quem está rodando, o que
entregou e o que está pendente com você. `git status` também denuncia: entrega feita é
arquivo novo no working tree.

O envio para o admin depende de `.claude/hooks/atividade.config.json` (URL e token, fora do
Git) ou das variáveis `CICLOLEVE_ATIVIDADE_URL` e `CICLOLEVE_ATIVIDADE_TOKEN`. Sem isso, o
hook só escreve os arquivos locais. A lista do admin fica na memória da API: zera quando ela
reinicia, e o histórico completo continua no `atividade.log`.

O painel publicado no claude.ai roda em sandbox e não enxerga o seu disco: lá a faixa diz
isso e ensina a abrir o local. Os dois são o mesmo arquivo, `marketing/painel-divulgacao.html`.

O log é escrito pelo hook `.claude/hooks/registro-agente.py` (PreToolUse e PostToolUse do
Task), não pelo agente. Ou seja: o registro não depende da boa vontade do modelo.

## Quem faz o quê

| Agente | Entrega | Precisa de você para |
|---|---|---|
| `divulgacao-gerente` | Briefing do dia/semana, o que está atrasado, próxima decisão, fila de tarefas para aprovar | Aprovar cada tarefa |
| `divulgacao-criativos` | Roteiros, legendas, títulos e descrições de anúncio, matriz de 12 criativos, nomes de arquivo, prompts de UGC com IA | Gravar voz/tela, subir nas plataformas |
| `divulgacao-influenciadoras` | Lista de criadoras, DMs personalizadas, briefings, termo de autorização, controle de permuta | Enviar as DMs, conceder a cortesia no admin |
| `divulgacao-medicao` | Links com UTM, planilha de medição, funil e retenção por origem, CAC, status dos portões | Print do Play Console, Firebase e Google Ads |
| `divulgacao-loja` | Ficha, ASO, ordem das capturas, respostas a avaliações, checklist de produção | Colar no Play Console e publicar |
| `divulgacao-conformidade` | Veredito CONAR/LGPD/Play por peça, com a frase que quebra a regra e a reescrita | Nada: é só leitura. Rode antes de publicar qualquer peça |

## O que nenhum agente faz

- Gastar dinheiro, ligar ou pausar campanha
- Publicar, postar, enviar DM, responder avaliação na loja
- Entrar no Play Console, no Google Ads, na Meta ou no painel admin
- Escrever no banco (medição é `SELECT` apenas)
- Ler ou exportar dado de saúde de usuária real para qualquer peça de divulgação
- Executar tarefa sem você escrever `APROVADO`
