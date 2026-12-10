#!/usr/bin/env bash
#
# Vigia do quadro de divulgacao. A cada disparo do timer (deploy/cicloleve-decisoes.timer):
#   1. pergunta a API se ha decisao do Daniel ainda nao aplicada (GET /admin/divulgacao/decisoes)
#   2. se houver, roda o Claude Code em modo headless com o comando /decisoes, que aplica a
#      decisao e executa o pos-aprovacao (marketing/pos-aprovacao.md): conformidade + pacote
#   3. guarda o que o Claude respondeu em marketing/saidas/relatorios/ e anota no atividade.log
#
# Sem decisao pendente nao gasta nada: e so uma chamada HTTP. Um lock impede duas rodadas ao
# mesmo tempo. Para desligar: systemctl disable --now cicloleve-decisoes.timer
set -euo pipefail

REPO=/root/ciclo_leve_app
LOCK=/run/lock/cicloleve-decisoes.lock
LOG=$REPO/marketing/saidas/atividade.log
RELATORIOS=$REPO/marketing/saidas/relatorios
LIMITE=50m

cd "$REPO"

pendentes=$(python3 - <<'PY'
import json, urllib.request
cfg = json.load(open('.claude/hooks/atividade.config.json'))
base = cfg['url'][:-len('/atividade')] if cfg['url'].endswith('/atividade') else cfg['url']
req = urllib.request.Request(base + '/decisoes', headers={'x-divulgacao-token': cfg['token']})
try:
    print(len(json.load(urllib.request.urlopen(req, timeout=8))))
except Exception:
    print(0)
PY
)
[ "${pendentes:-0}" -gt 0 ] || exit 0

exec 9>"$LOCK"
flock -n 9 || exit 0

# O binario: o da linha de comando, se instalado para o root; senao o da extensao do VS Code
BIN=$(command -v claude || true)
if [ -z "$BIN" ]; then
  BIN=$(ls -d /root/.vscode-server/extensions/anthropic.claude-code-*/resources/native-binary/claude 2>/dev/null | sort -V | tail -1 || true)
fi
if [ -z "$BIN" ] || [ ! -x "$BIN" ]; then
  echo "$(date '+%d/%m %H:%M') | VIGIA    | decisoes-watch               | claude nao encontrado; ${pendentes} decisao(oes) esperando" >> "$LOG"
  exit 1
fi

mkdir -p "$RELATORIOS"
saida="$RELATORIOS/$(date +%Y-%m-%d-%H%M)-vigia-decisoes.md"
echo "$(date '+%d/%m %H:%M') | VIGIA    | decisoes-watch               | ${pendentes} decisao(oes) no quadro: rodando /decisoes" >> "$LOG"

# Ferramentas liberadas: as mesmas dos agentes de divulgacao. Nada de docker compose, git push ou rede.
set +e
timeout "$LIMITE" "$BIN" -p "/decisoes" \
  --permission-mode acceptEdits \
  --allowedTools "Read,Write,Edit,Glob,Grep,Task,WebSearch,Bash(python3:*),Bash(curl:*),Bash(date:*),Bash(cat:*),Bash(sed:*),Bash(grep:*),Bash(ls:*),Bash(head:*),Bash(tail:*),Bash(wc:*),Bash(find:*),Bash(docker exec:*)" \
  --output-format text --max-turns 120 > "$saida" 2>&1
codigo=$?
set -e

if [ "$codigo" -eq 0 ]; then
  echo "$(date '+%d/%m %H:%M') | VIGIA    | decisoes-watch               | terminou; relatorio em relatorios/$(basename "$saida")" >> "$LOG"
else
  echo "$(date '+%d/%m %H:%M') | VIGIA    | decisoes-watch               | falhou (codigo $codigo); ver relatorios/$(basename "$saida")" >> "$LOG"
fi
exit "$codigo"
