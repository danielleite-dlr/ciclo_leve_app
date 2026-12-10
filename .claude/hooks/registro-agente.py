#!/usr/bin/env python3
"""Acompanha os agentes do Claude Code e responde a uma pergunta: esta andando ou nao?

Registra em tres lugares:
  marketing/saidas/atividade.log         legivel por pessoa (inicio, passos e fim)
  marketing/saidas/atividade.json        lido ao vivo pelo painel local
  marketing/saidas/relatorios/*.md       o output do agente, o texto que ele devolveu
  POST na API                            painel admin em /api/v1/admin/divulgacao

Eventos enviados:
  inicio     PreToolUse do Task
  passo      PostToolUse de qualquer ferramenta enquanto um Task esta aberto (batimento)
  fim        PostToolUse do Task
  relatorio  o texto final do agente, junto com o fim

O envio para a API depende de .claude/hooks/atividade.config.json (ou das variaveis
CICLOLEVE_ATIVIDADE_URL e CICLOLEVE_ATIVIDADE_TOKEN). Falha de rede e ignorada.
Nunca bloqueia nada: sai sempre em 0.
"""
import json, os, re, sys, urllib.request
from datetime import datetime

PASTA = "marketing/saidas"
LIMITE_EVENTOS = 100
SEGUNDOS_ENTRE_PASSOS = 8      # nao inundar a API: um passo enviado a cada 8 s
TAMANHO_RELATORIO = 6000


# ----------------------------------------------------------------- utilidades

def estado(caminho):
    try:
        with open(caminho, encoding="utf-8") as f:
            d = json.load(f)
        return d if isinstance(d, dict) else {}
    except Exception:
        return {}


def grava_estado(caminho, dados):
    try:
        tmp = caminho + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(dados, f, ensure_ascii=False, indent=1)
        os.replace(tmp, caminho)
    except Exception:
        pass


def agentes_abertos(eventos):
    """Agentes cujo ultimo inicio/fim foi um inicio: ainda rodando."""
    ultimo = {}
    for e in eventos:
        if e.get("tipo") in ("inicio", "fim"):
            ultimo[e.get("agente")] = e.get("tipo")
    return [a for a, t in ultimo.items() if t == "inicio"]


def descreve_passo(tool, entrada):
    """Uma linha curta do que o agente acabou de fazer."""
    if not isinstance(entrada, dict):
        return tool
    for campo in ("file_path", "path", "notebook_path"):
        if entrada.get(campo):
            return f"{tool} {os.path.basename(str(entrada[campo]))}"
    if entrada.get("command"):
        return f"{tool}: " + re.sub(r"\s+", " ", str(entrada["command"]))[:70]
    for campo in ("pattern", "query", "url", "description", "prompt", "skill"):
        if entrada.get(campo):
            return f"{tool}: " + re.sub(r"\s+", " ", str(entrada[campo]))[:70]
    return tool


def texto_do_relatorio(resp):
    """O que o agente devolveu, em texto, seja qual for o formato da resposta."""
    if isinstance(resp, str):
        return resp
    if isinstance(resp, dict):
        for campo in ("text", "result", "output", "content", "response"):
            if campo in resp:
                return texto_do_relatorio(resp[campo])
        return json.dumps(resp, ensure_ascii=False, indent=1)
    if isinstance(resp, list):
        partes = []
        for item in resp:
            if isinstance(item, dict) and isinstance(item.get("text"), str):
                partes.append(item["text"])
            else:
                partes.append(texto_do_relatorio(item))
        return "\n".join(p for p in partes if p)
    return "" if resp is None else str(resp)


def configuracao(raiz):
    """(base, token) da API, ou (None, None). base termina em /divulgacao."""
    url = os.environ.get("CICLOLEVE_ATIVIDADE_URL")
    token = os.environ.get("CICLOLEVE_ATIVIDADE_TOKEN")
    if not url or not token:
        try:
            with open(os.path.join(raiz, ".claude/hooks/atividade.config.json"), encoding="utf-8") as f:
                cfg = json.load(f)
            url = url or cfg.get("url")
            token = token or cfg.get("token")
        except Exception:
            return None, None
    if not url or not token:
        return None, None
    base = url[: -len("/atividade")] if url.endswith("/atividade") else url.rstrip("/")
    return base, token


def manda(raiz, caminho, corpo):
    """POST na API, melhor esforco: 3 s de limite e qualquer erro e engolido."""
    base, token = configuracao(raiz)
    if not base:
        return
    req = urllib.request.Request(
        base + caminho, data=json.dumps(corpo).encode(), method="POST",
        headers={"Content-Type": "application/json", "x-divulgacao-token": token},
    )
    try:
        urllib.request.urlopen(req, timeout=3).close()
    except Exception:
        pass


def envia(raiz, agente, tipo, tarefa):
    manda(raiz, "/atividade", {"agente": agente, "tipo": tipo, "tarefa": tarefa})


def envia_entrega(raiz, agente, caminho_arquivo):
    """Manda para o quadro do painel o arquivo que o agente acabou de escrever em marketing/saidas/."""
    try:
        rel = os.path.relpath(caminho_arquivo, raiz)
    except Exception:
        return
    rel = rel.replace(os.sep, "/")
    if not rel.startswith("marketing/saidas/"):
        return
    nome = os.path.basename(rel)
    if rel.startswith("marketing/saidas/relatorios/") or nome.startswith("atividade."):
        return
    try:
        with open(caminho_arquivo, encoding="utf-8") as f:
            texto = f.read(200_000)
    except Exception:
        return
    if not texto.strip():
        return
    manda(raiz, "/entrega", {"agente": agente, "arquivo": rel, "texto": texto})


def anota_log(pasta, rotulo, agente, detalhe):
    try:
        with open(os.path.join(pasta, "atividade.log"), "a", encoding="utf-8") as f:
            f.write(f"{datetime.now():%d/%m %H:%M} | {rotulo:8} | {agente:28} | {detalhe}\n")
    except Exception:
        pass


def salva_relatorio(pasta, agente, texto):
    """Grava o output do agente em marketing/saidas/relatorios/. Devolve o nome do arquivo."""
    if not texto.strip():
        return None
    destino = os.path.join(pasta, "relatorios")
    nome = f"{datetime.now():%Y-%m-%d-%H%M}-{re.sub(r'[^a-z0-9-]+', '-', agente.lower())}.md"
    try:
        os.makedirs(destino, exist_ok=True)
        with open(os.path.join(destino, nome), "w", encoding="utf-8") as f:
            f.write(f"# {agente} · {datetime.now():%d/%m/%Y %H:%M}\n\n{texto}\n")
        return nome
    except Exception:
        return None


# ----------------------------------------------------------------------- main

def main():
    try:
        d = json.load(sys.stdin)
    except Exception:
        return

    evento = d.get("hook_event_name")
    tool = d.get("tool_name") or ""
    raiz = d.get("cwd") or os.getcwd()
    pasta = os.path.join(raiz, PASTA)
    caminho = os.path.join(pasta, "atividade.json")
    try:
        os.makedirs(pasta, exist_ok=True)
    except Exception:
        return

    dados = estado(caminho)
    eventos = dados.get("eventos") if isinstance(dados.get("eventos"), list) else []
    entrada = d.get("tool_input") or {}
    agora = datetime.now()

    # --- um agente comeca ---
    if tool == "Task" and evento == "PreToolUse":
        agente = entrada.get("subagent_type") or "agente"
        tarefa = str(entrada.get("description") or entrada.get("prompt") or "")[:90].replace("\n", " ").strip()
        eventos.append({"quando": agora.isoformat(timespec="seconds"), "tipo": "inicio", "agente": agente, "tarefa": tarefa})
        anota_log(pasta, "COMECOU", agente, tarefa)
        grava_estado(caminho, {"atualizado": agora.isoformat(timespec="seconds"), "eventos": eventos[-LIMITE_EVENTOS:]})
        envia(raiz, agente, "inicio", tarefa)
        return

    # --- um agente termina: guarda o relatorio (o output) ---
    if tool == "Task" and evento == "PostToolUse":
        agente = entrada.get("subagent_type") or "agente"
        texto = texto_do_relatorio(d.get("tool_response"))
        arquivo = salva_relatorio(pasta, agente, texto)
        detalhe = f"relatorio em relatorios/{arquivo}" if arquivo else "sem relatorio"
        eventos.append({"quando": agora.isoformat(timespec="seconds"), "tipo": "fim", "agente": agente, "tarefa": detalhe})
        anota_log(pasta, "TERMINOU", agente, detalhe)
        grava_estado(caminho, {"atualizado": agora.isoformat(timespec="seconds"), "eventos": eventos[-LIMITE_EVENTOS:]})
        if texto.strip():
            envia(raiz, agente, "relatorio", texto[:TAMANHO_RELATORIO])
        envia(raiz, agente, "fim", detalhe)
        return

    # --- batimento: ferramenta usada enquanto algum agente esta aberto ---
    if evento == "PostToolUse":
        abertos = agentes_abertos(eventos)
        if not abertos:
            return
        agente = abertos[-1]
        passo = descreve_passo(tool, entrada)
        dados["passo"] = {"quando": agora.isoformat(timespec="seconds"), "agente": agente, "texto": passo}
        dados["eventos"] = eventos[-LIMITE_EVENTOS:]
        dados["atualizado"] = agora.isoformat(timespec="seconds")

        anterior = dados.get("ultimo_envio_passo")
        manda_passo = True
        if anterior:
            try:
                manda_passo = (agora - datetime.fromisoformat(anterior)).total_seconds() >= SEGUNDOS_ENTRE_PASSOS
            except Exception:
                manda_passo = True
        if manda_passo:
            dados["ultimo_envio_passo"] = agora.isoformat(timespec="seconds")
        grava_estado(caminho, dados)
        anota_log(pasta, "passo", agente, passo)
        if manda_passo:
            envia(raiz, agente, "passo", passo)

        if tool in ("Write", "Edit", "MultiEdit", "NotebookEdit"):
            alvo = entrada.get("file_path") or entrada.get("notebook_path")
            if alvo:
                caminho_alvo = alvo if os.path.isabs(str(alvo)) else os.path.join(raiz, str(alvo))
                envia_entrega(raiz, agente, caminho_alvo)


main()
