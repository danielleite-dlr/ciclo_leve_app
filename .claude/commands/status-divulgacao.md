---
description: Mostra se algum agente de divulgação está rodando, o que já entregou e o que ficou comigo
allowed-tools: Bash(tail:*), Bash(ls:*), Bash(cat:*), Bash(find:*)
---

Atividade dos agentes (as 20 últimas linhas):

!`tail -n 20 marketing/saidas/atividade.log 2>/dev/null || echo "nenhum agente rodou ainda"`

Entregas em marketing/saidas/, da mais nova para a mais velha:

!`ls -lt --time-style=+'%d/%m %H:%M' marketing/saidas/ 2>/dev/null | tail -n +2`

Log de aprovações:

!`cat marketing/saidas/log-aprovacoes.md 2>/dev/null`

Com isso, me diga em poucas linhas:

- Se há algum agente com `COMECOU` sem o `TERMINOU` correspondente, ou seja, ainda trabalhando
- O que foi entregue desde ontem, com o nome do arquivo
- O que está pendente comigo (Daniel), vindo da coluna do log
- Se o log de atividade e as entregas não baterem (arquivo novo sem linha no log, ou o contrário), aponte

Não execute nenhuma tarefa nova aqui: esta chamada é só leitura.
