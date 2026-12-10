---
description: Briefing de divulgação do dia (ou da semana) com tarefas prontas para aprovar
argument-hint: [hoje | semana | <assunto>]
---

Use o agente `divulgacao-gerente` para montar o briefing de divulgação do CicloLeve.

Escopo pedido: $ARGUMENTS (vazio = hoje).

Regras desta chamada:

- Comece conferindo a data real e a linha de hoje em `marketing/cronograma.md`.
- Devolva no máximo 3 ações para hoje, cada uma com dono (`[você]` ou `[agente: nome]`).
- Ao final, liste as tarefas que um agente pode executar agora, numeradas, cada uma com
  o comando pronto para eu aprovar.
- Não execute nenhuma delas nesta resposta: esta chamada é só o briefing.
- Quando eu responder `APROVADO <número>` (um, vários ou `APROVADO tudo`), despache os
  agentes na hora, em paralelo quando as tarefas forem independentes, e deixe cada um ir
  até o fim sem me perguntar nada.
