---
description: Busca no painel admin o que eu aprovei, reprovei ou editei, e aplica
allowed-tools: Bash(python3:*), Bash(curl:*), Bash(date:*), Bash(cat:*), Bash(sed:*), Bash(grep:*), Bash(ls:*), Read, Write, Edit, Task
---

Decisões tomadas no quadro do painel e ainda não aplicadas aqui:

!`python3 -c "
import json,urllib.request
cfg=json.load(open('.claude/hooks/atividade.config.json'))
base=cfg['url'][:-len('/atividade')] if cfg['url'].endswith('/atividade') else cfg['url']
r=urllib.request.Request(base+'/decisoes',headers={'x-divulgacao-token':cfg['token']})
print(json.dumps(json.load(urllib.request.urlopen(r,timeout=8)),ensure_ascii=False,indent=1))
"`

Contrato completo em `marketing/pos-aprovacao.md`. Leia a tabela "O que roda por tipo de
entrega" antes de começar. Lista vazia: responda "nenhuma decisão pendente" e pare.

Para cada decisão, aplique agora, sem me perguntar, nesta ordem. Eu já decidi: o seu trabalho
é executar até o fim, não propor.

## 1. `reprovada`

Chame pelo Task o agente dono (campo `agente`) com `APROVADO` e o `comentario` literal, para
refazer o arquivo em `arquivo`. Depois chame `divulgacao-conformidade` sobre o arquivo; se
reprovar, o dono corrige e o revisor olha de novo (até 2 rodadas). Registre no log. O cartão
volta ao quadro sozinho (o hook manda o arquivo novo). Nada mais roda para essa entrega.

## 2. `alterada`

Grave o campo `texto` por cima de `arquivo`, exatamente como veio. Depois siga o passo 3 como
se fosse `aprovada` (a sua edição vale como aprovação do seu texto), anotando no log que a
versão é a sua.

## 3. `aprovada`

a. **Derivada?** Se `arquivo` casa com `-pacote-`, `-kit-` ou `-links-`: só registre no log e
   marque aplicada. Pare aqui para essa decisão.

b. **Conformidade fechada?** Abra `marketing/saidas/log-aprovacoes.md` e veja se a versão
   atual de `arquivo` tem veredito **APROVADO** ou **APROVADO COM AJUSTES** assinado por
   `divulgacao-conformidade` (não vale autoverificação do autor nem veredito de versão
   anterior). Se não tem, chame `divulgacao-conformidade` agora sobre `arquivo`. REPROVADO:
   chame o agente dono com `APROVADO` para corrigir, depois o revisor de novo (até 2 rodadas).
   Ainda reprovado: registre no log com as frases apontadas e pare; o cartão volta pendente
   sozinho quando o arquivo mudar. Não gere pacote de peça reprovada.

c. **Pacote**, conforme o agente dono (veja a tabela em `marketing/pos-aprovacao.md`). Dispare
   os Tasks abaixo **em paralelo, na mesma mensagem**, cada um com `APROVADO` no prompt e com o
   caminho de `arquivo`:

   - `divulgacao-criativos` → peça o **kit de produção** em `marketing/saidas/AAAA-MM-DD-kit-<peça>.md`,
     e em paralelo `divulgacao-medicao` → **links e linhas da planilha** por `utm_content` em
     `marketing/saidas/AAAA-MM-DD-links-<peça>.md`.
   - `divulgacao-influenciadoras` → **pacote de envio** por código `i<nn>` em
     `marketing/saidas/AAAA-MM-DD-pacote-influenciadoras.md`, e em paralelo `divulgacao-medicao`
     → link por código e CSV da aba influenciadoras em `marketing/saidas/AAAA-MM-DD-links-influenciadoras.md`.
   - `divulgacao-loja` → **pacote Play Console** em `marketing/saidas/AAAA-MM-DD-pacote-play-console.md`.
   - `divulgacao-medicao` → **pacote planilha** (abas em CSV + links) em
     `marketing/saidas/AAAA-MM-DD-pacote-planilha.md`.

   Quando saírem dois arquivos (kit + links), junte-os você mesmo em
   `marketing/saidas/AAAA-MM-DD-pacote-<peça>.md`: primeiro a lista numerada do que só o Daniel
   faz (ordem de execução, bloco pronto para copiar em cada passo, tempo estimado), depois o kit,
   depois os links e o CSV. Use `date +%F` para a data; nunca invente número ou link que não
   esteja nos arquivos dos agentes.

d. Registre no log duas linhas: a decisão (o que era, veredito da conformidade) e o pacote
   (arquivo, o que ficou com o Daniel).

## 4. Marcar como aplicada

Depois de aplicar cada uma (mesmo as que pararam na conformidade):

```bash
python3 -c "
import json,urllib.request
cfg=json.load(open('.claude/hooks/atividade.config.json'))
base=cfg['url'][:-len('/atividade')] if cfg['url'].endswith('/atividade') else cfg['url']
req=urllib.request.Request(base+'/decisoes/<ID>/aplicada',data=b'',method='POST',headers={'x-divulgacao-token':cfg['token']})
urllib.request.urlopen(req,timeout=8).close()
"
```

Termine com uma linha por decisão: o que era, o que rodou (agentes e arquivos), veredito da
conformidade, e o que ficou comigo. Nenhuma pergunta.
