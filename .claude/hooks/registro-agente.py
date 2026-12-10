#!/usr/bin/env python3
"""Registra a atividade dos agentes a cada inicio e fim de Task, em tres lugares:

  marketing/saidas/atividade.log   legivel por pessoa
  marketing/saidas/atividade.json  lido ao vivo pelo painel local
  POST na API                      painel admin em /api/v1/admin/divulgacao

O envio para a API so acontece com .claude/hooks/atividade.config.json (ou as variaveis
CICLOLEVE_ATIVIDADE_URL e CICLOLEVE_ATIVIDADE_TOKEN). Falha de rede e ignorada.

Ligado em PreToolUse e PostToolUse do Task. Nunca bloqueia nada: sai sempre em 0."""
import json, os, sys, urllib.error, urllib.request
from datetime import datetime

PASTA = "marketing/saidas"
LIMITE = 100  # eventos guardados no json


def envia_para_api(raiz, agente, tipo, tarefa):
    """POST na API, melhor esforco: 2,5 s de limite e qualquer erro e engolido."""
    url = os.environ.get("CICLOLEVE_ATIVIDADE_URL")
    token = os.environ.get("CICLOLEVE_ATIVIDADE_TOKEN")
    if not url or not token:
        try:
            with open(os.path.join(raiz, ".claude/hooks/atividade.config.json"), encoding="utf-8") as f:
                cfg = json.load(f)
            url = url or cfg.get("url")
            token = token or cfg.get("token")
        except Exception:
            return
    if not url or not token:
        return
    corpo = json.dumps({"agente": agente, "tipo": tipo, "tarefa": tarefa}).encode()
    req = urllib.request.Request(
        url, data=corpo, method="POST",
        headers={"Content-Type": "application/json", "x-divulgacao-token": token},
    )
    try:
        urllib.request.urlopen(req, timeout=2.5).close()
    except Exception:
        pass


def main():
    try:
        d = json.load(sys.stdin)
    except Exception:
        return
    if d.get("tool_name") != "Task":
        return

    entrada = d.get("tool_input") or {}
    agente = entrada.get("subagent_type") or "agente"
    tarefa = (entrada.get("description") or entrada.get("prompt") or "")[:90].replace("\n", " ").strip()
    evento = d.get("hook_event_name")
    agora = datetime.now()

    if evento == "PreToolUse":
        tipo, rotulo, detalhe = "inicio", "COMECOU ", tarefa
    elif evento == "PostToolUse":
        resp = d.get("tool_response")
        tam = len(json.dumps(resp, ensure_ascii=False)) if resp is not None else 0
        tipo, rotulo, detalhe = "fim", "TERMINOU", f"relatorio de {tam} caracteres"
    else:
        return

    raiz = d.get("cwd") or os.getcwd()
    pasta = os.path.join(raiz, PASTA)
    try:
        os.makedirs(pasta, exist_ok=True)
    except Exception:
        return

    # log de texto
    try:
        with open(os.path.join(pasta, "atividade.log"), "a", encoding="utf-8") as f:
            f.write(f"{agora:%d/%m %H:%M} | {rotulo} | {agente:28} | {detalhe}\n")
    except Exception:
        pass

    # json para o painel
    caminho = os.path.join(pasta, "atividade.json")
    try:
        with open(caminho, encoding="utf-8") as f:
            dados = json.load(f)
        eventos = dados.get("eventos", []) if isinstance(dados, dict) else []
    except Exception:
        eventos = []
    eventos.append({
        "quando": agora.isoformat(timespec="seconds"),
        "tipo": tipo,
        "agente": agente,
        "tarefa": tarefa if tipo == "inicio" else detalhe,
    })
    eventos = eventos[-LIMITE:]
    try:
        tmp = caminho + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump({"atualizado": agora.isoformat(timespec="seconds"), "eventos": eventos},
                      f, ensure_ascii=False, indent=1)
        os.replace(tmp, caminho)
    except Exception:
        pass

    envia_para_api(raiz, agente, tipo, tarefa if tipo == "inicio" else detalhe)


main()
