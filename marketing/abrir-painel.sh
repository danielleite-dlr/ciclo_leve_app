#!/usr/bin/env bash
# Abre o painel de divulgação ao vivo, lendo marketing/saidas/atividade.json do disco.
# Só escuta em 127.0.0.1: nada fica exposto na rede.
set -euo pipefail
cd "$(dirname "$0")"
PORTA="${1:-8787}"
echo "Painel ao vivo: http://127.0.0.1:${PORTA}/painel-divulgacao.html"
echo "Ctrl+C para parar."
exec python3 -m http.server "$PORTA" --bind 127.0.0.1
