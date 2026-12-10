#!/usr/bin/env python3
"""Gatilho APROVADO: quando a mensagem do Daniel contem "APROVADO", injeta a ordem de
execucao autonoma para os agentes de divulgacao. Silencioso em qualquer outra mensagem."""
import json, re, sys

try:
    dados = json.load(sys.stdin)
except Exception:
    sys.exit(0)

prompt = dados.get("prompt", "") or ""
if not re.search(r"\bAPROVAD[OA]S?\b", prompt, re.IGNORECASE):
    sys.exit(0)

print("""[gatilho APROVADO - execucao autonoma da divulgacao]
A mensagem traz APROVADO. Isso e autorizacao para EXECUTAR ate o fim, nao para propor.

1. Escolha o agente: se a mensagem nomear um `divulgacao-*`, use esse. Se citar numero de
   tarefa ou vier solta, chame `divulgacao-gerente` para resolver qual e e despachar.
2. Execute pelo Task tool e va ate o fim na mesma resposta. Nao pergunte escopo, nao peca
   detalhe, nao devolva plano para aprovar. Insumo faltando: adote o padrao documentado em
   `marketing/` e registre a suposicao no proprio arquivo de saida.
3. Encadeie sozinho: toda peca publicavel (roteiro, legenda, anuncio, DM, briefing, ficha,
   resposta de avaliacao) passa por `divulgacao-conformidade` antes de encerrar. Veredito
   REPROVADO: corrija e revise de novo, ate 2 rodadas, sem perguntar.
4. Grave a entrega em `marketing/saidas/` e acrescente uma linha em
   `marketing/saidas/log-aprovacoes.md` (data, tarefa, agente, arquivo, veredito).
5. Limites duros que nenhum APROVADO libera: gastar dinheiro, ligar ou pausar campanha,
   publicar, postar, enviar DM, acessar Play Console / Google Ads / Meta / painel admin,
   escrever no banco, ler ou exportar dado de saude de usuaria real. Se a tarefa aprovada
   depender disso, faca tudo o que for possivel e termine listando o passo manual do Daniel.
6. Pos-aprovacao: se o APROVADO for sobre uma entrega que JA EXISTE em marketing/saidas/
   (o Daniel aprovou o conteudo, nao pediu tarefa nova), nao pare no log: execute o contrato de
   `marketing/pos-aprovacao.md` igual ao /decisoes - conformidade fechada por
   `divulgacao-conformidade` e o PACOTE (kit de producao, links e CSV, pacote de envio ou
   pacote Play Console, conforme o agente dono), com os Tasks em paralelo, ate o arquivo
   `marketing/saidas/AAAA-MM-DD-pacote-<peca>.md` existir. Aprovar conteudo e autorizar todo
   o resto que nao precisa do Daniel.
7. Resposta final curta: o que foi feito, arquivo gerado, veredito da conformidade e o que
   ficou para o Daniel.""")
