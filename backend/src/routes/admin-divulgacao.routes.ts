import { Request, Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  EventoAgente,
  ingestaoLigada,
  registrar,
  tokenValido,
  trabalhando,
  ultimoEvento,
  ultimos,
} from '../services/divulgacao.service';
import { h, layout, selo } from '../utils/admin-html';

// Divulgacao: GET /api/v1/admin/divulgacao (a senha e exigida no admin.routes).
// Mostra, ao vivo, quais agentes do Claude Code estao trabalhando na divulgacao.
//
// O hook local (.claude/hooks/registro-agente.py) manda cada inicio e fim para
// POST /api/v1/admin/divulgacao/atividade com o cabecalho x-divulgacao-token.
// Esse POST nao usa a senha do painel: por isso fica fora do exigirAdmin.

const TIPOS = ['inicio', 'fim', 'entrega'] as const;
const FUSO = 'America/Sao_Paulo';
const hora = (d: Date) => d.toLocaleTimeString('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' });
const dia = (d: Date) => d.toLocaleDateString('pt-BR', { timeZone: FUSO, day: '2-digit', month: '2-digit' });

/** Recebe os eventos do hook. Autentica por token; sem token no .env, nao existe. */
export const adminDivulgacaoIngestao = Router();

adminDivulgacaoIngestao.post(
  '/divulgacao/atividade',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }),
  (req: Request, res: Response) => {
    if (!ingestaoLigada()) return res.status(404).json({ error: 'Não encontrado' });
    if (!tokenValido(req.headers['x-divulgacao-token'])) return res.status(401).json({ error: 'Token inválido' });

    const corpo = (req.body ?? {}) as { agente?: unknown; tipo?: unknown; tarefa?: unknown };
    const agente = typeof corpo.agente === 'string' ? corpo.agente.trim() : '';
    const tipo = TIPOS.find((t) => t === corpo.tipo);
    if (!agente || !tipo) return res.status(400).json({ error: 'Informe agente e tipo (inicio, fim ou entrega)' });

    registrar({ agente, tipo, tarefa: typeof corpo.tarefa === 'string' ? corpo.tarefa : '' });
    res.status(204).end();
  },
);

/** Pagina do painel. */
export const adminDivulgacaoRoutes = Router();

adminDivulgacaoRoutes.get('/divulgacao', (req, res) => {
  const dados = { trabalhando: trabalhando(), eventos: ultimos(40) };
  if (req.query.formato === 'json') return res.json(dados);
  res.type('html').send(pagina(dados.trabalhando, dados.eventos));
});

function cartaoTrabalhando(a: ReturnType<typeof trabalhando>[number]) {
  const desde = `desde as ${hora(a.em)} · ${a.minutos < 1 ? 'menos de 1 min' : `${a.minutos} min`}`;
  const aviso = a.travado
    ? '<div class="n" style="color:var(--error-dark)">Passou de 15 minutos: pode ter travado ou a sessão do Claude Code caiu.</div>'
    : '';
  return `<div class="card destaque">
<div class="t">Trabalhando agora</div>
<div class="v" style="font-size:19px">${h(a.agente)}</div>
<div class="n">${h(a.tarefa || 'sem descrição')}</div>
<div class="n">${h(desde)}</div>${aviso}</div>`;
}

function pagina(ativos: ReturnType<typeof trabalhando>, eventos: EventoAgente[]) {
  const ultimo = ultimoEvento();

  const estado = ativos.length
    ? `<div class="grid">${ativos.map(cartaoTrabalhando).join('')}</div>`
    : `<div class="card"><div class="t">Nenhum agente rodando</div><div class="v" style="font-size:19px">Parado</div>
<div class="n">${
        ultimo
          ? `Último: ${h(ultimo.agente)} ${ultimo.tipo === 'fim' ? 'terminou' : 'registrou'} às ${hora(ultimo.em)} de ${dia(ultimo.em)}.`
          : 'Nenhum evento recebido desde que a API subiu.'
      }</div></div>`;

  const linhas = eventos
    .map((e) => {
      const marca =
        e.tipo === 'inicio' ? selo('começou', 'acc') : e.tipo === 'fim' ? selo('terminou', 'ok') : selo('entrega', 'sub');
      return `<tr><td>${h(dia(e.em))} ${h(hora(e.em))}</td><td>${marca}</td><td>${h(e.agente)}</td><td>${h(e.tarefa)}</td></tr>`;
    })
    .join('');

  const tabela = eventos.length
    ? `<table class="tab"><thead><tr><th>Quando</th><th>Evento</th><th>Agente</th><th>Tarefa</th></tr></thead><tbody>${linhas}</tbody></table>`
    : `<div class="card"><div class="n">Nada ainda. O primeiro evento chega quando um agente de divulgação rodar com a palavra APROVADO.</div></div>`;

  const ligado = ingestaoLigada();
  const aviso = ligado
    ? `<div class="card"><div class="t">Como esta lista é alimentada</div>
<div class="n">O hook <code>.claude/hooks/registro-agente.py</code>, no computador onde o Claude Code roda, envia um evento no início e no fim de cada agente. A lista fica na memória da API: zera quando ela reinicia, e o histórico completo continua em <code>marketing/saidas/atividade.log</code>.</div></div>`
    : `<div class="card"><div class="t">Envio desligado</div>
<div class="n">Defina <code>DIVULGACAO_TOKEN</code> no <code>deploy/.env</code> e suba a API de novo para esta página receber eventos.</div></div>`;

  return layout(
    'Divulgação',
    'divulgacao',
    `<h1>Divulgação</h1><div class="sub">Agentes do Claude Code · recarrega sozinha a cada 20 s</div>
<h2>Agora</h2>${estado}
<h2>Últimos eventos</h2>${tabela}
<h2>Sobre</h2>${aviso}`,
    { atualizar: 20 },
  );
}
