---
description: Busca no painel admin o que eu aprovei, reprovei ou editei, e aplica
allowed-tools: Bash(python3:*), Bash(curl:*), Read, Write, Edit, Task
---

Decisões tomadas no quadro do painel e ainda não aplicadas aqui:

!`python3 -c "
import json,urllib.request
cfg=json.load(open('.claude/hooks/atividade.config.json'))
base=cfg['url'][:-len('/atividade')] if cfg['url'].endswith('/atividade') else cfg['url']
r=urllib.request.Request(base+'/decisoes',headers={'x-divulgacao-token':cfg['token']})
print(json.dumps(json.load(urllib.request.urlopen(r,timeout=8)),ensure_ascii=False,indent=1))
"`

Para cada decisão da lista, aplique agora, sem me perguntar:

- **aprovada** — nada a refazer. Registre a linha em `marketing/saidas/log-aprovacoes.md`.
- **alterada** — o campo `texto` é a versão que eu editei no painel. Grave esse texto por
  cima do arquivo em `arquivo`, exatamente como veio, e registre no log.
- **reprovada** — chame o agente dono daquela entrega (pelo campo `agente`) para refazer o
  arquivo seguindo o `comentario`. Deixe ele ir até o fim e passe pela conformidade.

Depois de aplicar cada uma, marque como aplicada:

```bash
python3 -c "
import json,urllib.request
cfg=json.load(open('.claude/hooks/atividade.config.json'))
base=cfg['url'][:-len('/atividade')] if cfg['url'].endswith('/atividade') else cfg['url']
req=urllib.request.Request(base+'/decisoes/<ID>/aplicada',data=b'',method='POST',headers={'x-divulgacao-token':cfg['token']})
urllib.request.urlopen(req,timeout=8).close()
"
```

Termine com uma linha por decisão: o que era, o que você fez, e o que ficou comigo.
