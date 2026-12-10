import express, { Request, Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  acharEntrega,
  AgenteAtivo,
  decidir,
  decisoesPendentes,
  ehDerivada,
  EventoAgente,
  ingestaoLigada,
  listarEntregas,
  marcarAplicada,
  registrar,
  registrarEntrega,
  Relatorio,
  StatusEntrega,
  tokenValido,
  trabalhando,
  ultimoEvento,
  ultimos,
  ultimosRelatorios,
} from '../services/divulgacao.service';
import { adminDaRequisicao, csrfValido, tokenCsrf } from './admin-usuarias.routes';
import { h, layout, selo } from '../utils/admin-html';

// Divulgacao: quadro de trabalho dos agentes do Claude Code.
//   GET  /api/v1/admin/divulgacao                 quadro (colunas) + quem esta rodando
//   GET  /api/v1/admin/divulgacao/entrega/:id     cartao aberto: ler, copiar, decidir, editar
//   POST /api/v1/admin/divulgacao/entrega/:id/:acao   aprovar | reprovar | salvar (senha + CSRF)
//
// O computador conversa por token (x-divulgacao-token), sem a senha do painel:
//   POST /divulgacao/atividade            inicio, passo, fim, relatorio
//   POST /divulgacao/entrega              o arquivo que o agente escreveu
//   GET  /divulgacao/decisoes             o que foi decidido aqui e ainda nao foi aplicado
//   POST /divulgacao/decisoes/:id/aplicada

const BASE = '/api/v1/admin/divulgacao';
const TIPOS = ['inicio', 'fim', 'entrega', 'passo', 'relatorio'] as const;
const FUSO = 'America/Sao_Paulo';
const hora = (d: Date) => d.toLocaleTimeString('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' });
const dia = (d: Date) => d.toLocaleDateString('pt-BR', { timeZone: FUSO, day: '2-digit', month: '2-digit' });
const quando = (min: number) => (min < 1 ? 'agora há pouco' : min === 1 ? 'há 1 min' : `há ${min} min`);

// ---------------------------------------------------------------- ingestao (token)

export const adminDivulgacaoIngestao = Router();

adminDivulgacaoIngestao.use(
  '/divulgacao',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 1200, standardHeaders: true, legacyHeaders: false }),
);

function exigirToken(req: Request, res: Response): boolean {
  if (!ingestaoLigada()) {
    res.status(404).json({ error: 'Não encontrado' });
    return false;
  }
  if (!tokenValido(req.headers['x-divulgacao-token'])) {
    res.status(401).json({ error: 'Token inválido' });
    return false;
  }
  return true;
}

adminDivulgacaoIngestao.post('/divulgacao/atividade', (req, res) => {
  if (!exigirToken(req, res)) return;
  const corpo = (req.body ?? {}) as { agente?: unknown; tipo?: unknown; tarefa?: unknown };
  const agente = typeof corpo.agente === 'string' ? corpo.agente.trim() : '';
  const tipo = TIPOS.find((t) => t === corpo.tipo);
  if (!agente || !tipo) return res.status(400).json({ error: 'Informe agente e tipo' });
  registrar({ agente, tipo, tarefa: typeof corpo.tarefa === 'string' ? corpo.tarefa : '' });
  res.status(204).end();
});

adminDivulgacaoIngestao.post(
  '/divulgacao/entrega',
  express.json({ limit: '1mb' }),
  (erro: Error & { type?: string }, _req: Request, res: Response, proximo: express.NextFunction) =>
    erro?.type === 'entity.too.large'
      ? res.status(413).json({ error: 'Arquivo grande demais: o limite é 1 MB' })
      : proximo(erro),
  async (req: Request, res: Response) => {
    if (!exigirToken(req, res)) return;
    const corpo = (req.body ?? {}) as { agente?: unknown; arquivo?: unknown; texto?: unknown };
    const arquivo = typeof corpo.arquivo === 'string' ? corpo.arquivo.trim() : '';
    const texto = typeof corpo.texto === 'string' ? corpo.texto : '';
    if (!arquivo || !texto.trim()) return res.status(400).json({ error: 'Informe arquivo e texto' });
    const e = await registrarEntrega({
      agente: typeof corpo.agente === 'string' ? corpo.agente : 'agente',
      arquivo,
      texto,
    });
    res.status(201).json({ id: e.id, status: e.status });
  },
);

adminDivulgacaoIngestao.get('/divulgacao/decisoes', async (req, res) => {
  if (!exigirToken(req, res)) return;
  const lista = await decisoesPendentes();
  res.json(
    lista.map((e) => ({
      id: e.id,
      arquivo: e.arquivo,
      agente: e.agente,
      status: e.status,
      comentario: e.comentario,
      decididaEm: e.decididaEm,
      texto: e.status === 'alterada' ? e.texto : undefined,
    })),
  );
});

adminDivulgacaoIngestao.post('/divulgacao/decisoes/:id/aplicada', async (req, res) => {
  if (!exigirToken(req, res)) return;
  await marcarAplicada(String(req.params.id));
  res.status(204).end();
});

// ---------------------------------------------------------------- painel (senha)

export const adminDivulgacaoRoutes = Router();

// O formulario de decisao devolve o texto inteiro da entrega na textarea, e com acento o
// url-encode quase triplica o tamanho (um arquivo de 54 kB vira ~75 kB). O limite acompanha o
// da ingestao; acima dele, 413 com recado legivel em vez de 500.
adminDivulgacaoRoutes.use('/divulgacao', express.urlencoded({ extended: false, limit: '1mb' }));
adminDivulgacaoRoutes.use(
  '/divulgacao',
  (erro: Error & { type?: string }, _req: Request, res: Response, proximo: express.NextFunction) =>
    erro?.type === 'entity.too.large'
      ? res.status(413).send('Entrega grande demais para salvar pelo painel: o limite é 1 MB.')
      : proximo(erro),
);

/** Botao Copiar: a CSP do helmet nao deixa script inline, entao vem deste arquivo. */
adminDivulgacaoRoutes.get('/divulgacao/painel.js', (_req, res) => {
  res.type('application/javascript').send(`
document.addEventListener('click', function (ev) {
  var botao = ev.target.closest('[data-copiar]');
  if (!botao) return;
  var campo = document.getElementById(botao.getAttribute('data-copiar'));
  if (!campo) return;
  var texto = campo.value !== undefined ? campo.value : campo.textContent;
  var antes = botao.textContent;
  function avisa(msg) { botao.textContent = msg; setTimeout(function () { botao.textContent = antes; }, 1800); }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto).then(function () { avisa('Copiado'); }, function () { campo.select(); avisa('Selecione e copie'); });
  } else { campo.select(); avisa('Selecione e copie'); }
});
`);
});

const MSG: Record<string, string> = {
  aprovar: 'Entrega aprovada. O agente fica sabendo no próximo /decisoes.',
  reprovar: 'Entrega reprovada. O agente refaz com o seu comentário no próximo /decisoes.',
  salvar: 'Alteração salva. O arquivo no computador é atualizado no próximo /decisoes.',
  csrf: 'Formulário expirado. Recarregue a página e tente de novo.',
  nada: 'Entrega não encontrada.',
};

adminDivulgacaoRoutes.get('/divulgacao', async (req, res) => {
  const [ativos, entregas] = await Promise.all([Promise.resolve(trabalhando()), listarEntregas()]);
  const dados = { trabalhando: ativos, entregas, eventos: ultimos(40), relatorios: ultimosRelatorios() };
  if (req.query.formato === 'json') return res.json(dados);
  res.type('html').send(quadro(ativos, entregas, ultimos(25), ultimosRelatorios(), String(req.query.ok ?? '')));
});

adminDivulgacaoRoutes.get('/divulgacao/entrega/:id.txt', async (req, res) => {
  const e = await acharEntrega(String(req.params.id));
  if (!e) return res.status(404).type('text/plain').send('Entrega não encontrada');
  res.type('text/plain; charset=utf-8').send(e.texto);
});

adminDivulgacaoRoutes.get('/divulgacao/entrega/:id', async (req, res) => {
  const e = await acharEntrega(String(req.params.id));
  if (!e) return res.status(404).type('html').send(layout('Entrega', 'divulgacao', `<h1>Entrega não encontrada</h1><p><a href="${BASE}">Voltar ao quadro</a></p>`));
  res.type('html').send(cartaoAberto(e, tokenCsrf(adminDaRequisicao(req)), String(req.query.ok ?? '')));
});

adminDivulgacaoRoutes.post('/divulgacao/entrega/:id/:acao', async (req, res) => {
  const id = String(req.params.id);
  const acao = String(req.params.acao);
  if (!csrfValido(req)) return res.redirect(`${BASE}/entrega/${id}?ok=csrf`);
  const status: StatusEntrega | undefined =
    acao === 'aprovar' ? 'aprovada' : acao === 'reprovar' ? 'reprovada' : acao === 'salvar' ? 'alterada' : undefined;
  if (!status) return res.redirect(BASE);
  const corpo = (req.body ?? {}) as { texto?: string; comentario?: string };
  const feito = await decidir(id, { status, comentario: corpo.comentario, texto: corpo.texto });
  if (!feito) return res.redirect(`${BASE}?ok=nada`);
  res.redirect(acao === 'salvar' ? `${BASE}/entrega/${id}?ok=salvar` : `${BASE}?ok=${acao}`);
});

// ---------------------------------------------------------------- telas

type Entrega = Awaited<ReturnType<typeof listarEntregas>>[number];

const SELO_STATUS: Record<string, [string, 'ok' | 'ruim' | 'aviso' | 'acc' | 'sub']> = {
  pendente: ['em revisão', 'aviso'],
  aprovada: ['aprovada', 'ok'],
  reprovada: ['reprovada', 'ruim'],
  alterada: ['alterada por você', 'acc'],
};

function cartao(e: Entrega) {
  const [texto, tipo] = SELO_STATUS[e.status] ?? ['—', 'sub'];
  const espera = e.aplicada ? '' : '<div class="n">aguardando o computador aplicar</div>';
  // Pacote/kit/links: saiu sozinho depois da aprovacao, nao pede clique
  const derivada = ehDerivada(e.arquivo) ? ` ${selo('derivada', 'sub')}` : '';
  return `<a class="kcard" href="${BASE}/entrega/${e.id}">
<div class="ktit">${h(e.titulo)}</div>
<div class="kmeta">${h(e.agente)} · ${h(dia(e.recebidaEm))} ${h(hora(e.recebidaEm))}</div>
<div class="kmeta"><code>${h(e.arquivo)}</code></div>
<div>${selo(texto, tipo)}${derivada}</div>${espera}</a>`;
}

function cartaoAgente(a: AgenteAtivo) {
  const passo = a.passo
    ? `<div class="kmeta" style="color:var(--accent-dark);font-weight:700">↻ ${h(a.passo)} · ${h(quando(a.passoMinutos ?? 0))}</div>`
    : '<div class="kmeta">ainda sem passo registrado</div>';
  const aviso = a.travado
    ? `<div class="n" style="color:var(--error-dark)">15+ min sem terminar</div>`
    : a.semSinal
      ? `<div class="n" style="color:var(--warn-dark)">3+ min sem passo novo</div>`
      : '';
  return `<div class="kcard rodando">
<div class="ktit">${h(a.agente)}</div>
<div class="kmeta">${h(a.tarefa || 'sem descrição')}</div>
${passo}
<div class="kmeta">começou às ${h(hora(a.em))}</div>${aviso}</div>`;
}

function coluna(titulo: string, cor: string, cartoes: string[]) {
  return `<div class="kcol">
<div class="kcolt"><span class="kponto" style="background:${cor}"></span>${h(titulo)}<span class="kqtd">${cartoes.length}</span></div>
${cartoes.join('') || '<div class="kvazio">nada aqui</div>'}
</div>`;
}

function quadro(ativos: AgenteAtivo[], entregas: Entrega[], eventos: EventoAgente[], relatorios: Relatorio[], ok: string) {
  const aviso = ok && MSG[ok] ? `<div class="card" style="background:var(--accent-light);margin-bottom:12px"><div class="t" style="color:var(--accent-dark)">${h(MSG[ok]!)}</div></div>` : '';
  const porStatus = (s: string) => entregas.filter((e) => e.status === s).map(cartao);

  const colunas = [
    coluna('Rodando', 'var(--primary)', ativos.map(cartaoAgente)),
    coluna('Em revisão', 'var(--warn-dark)', porStatus('pendente')),
    coluna('Devolvidas', 'var(--error)', [...porStatus('reprovada'), ...porStatus('alterada')]),
    coluna('Aprovadas', 'var(--accent)', porStatus('aprovada')),
  ].join('');

  const ultimo = ultimoEvento();
  const linha = ativos.length
    ? `${ativos.length} agente(s) trabalhando agora`
    : ultimo
      ? `Parado. Último: ${h(ultimo.agente)} às ${h(hora(ultimo.em))} de ${h(dia(ultimo.em))}`
      : 'Parado. Nenhum evento desde que a API subiu';

  const eventosHtml = eventos.length
    ? `<table class="tab"><thead><tr><th>Quando</th><th>Evento</th><th>Agente</th><th>Tarefa</th></tr></thead><tbody>${eventos
        .map((e) => {
          const marca = e.tipo === 'inicio' ? selo('começou', 'acc') : e.tipo === 'fim' ? selo('terminou', 'ok') : selo('entrega', 'sub');
          return `<tr><td>${h(dia(e.em))} ${h(hora(e.em))}</td><td>${marca}</td><td>${h(e.agente)}</td><td>${h(e.tarefa)}</td></tr>`;
        })
        .join('')}</tbody></table>`
    : '<div class="card"><div class="n">Nenhum evento ainda.</div></div>';

  const relatoriosHtml = relatorios.length
    ? relatorios
        .map(
          (r) => `<details class="card" style="margin-bottom:10px"><summary style="cursor:pointer;font-weight:700">${h(r.agente)} · ${h(dia(r.em))} ${h(hora(r.em))}</summary>
<pre class="pre">${h(r.texto)}</pre></details>`,
        )
        .join('')
    : '<div class="card"><div class="n">Nenhum relatório ainda. Quando um agente termina, o texto que ele devolveu aparece aqui.</div></div>';

  return layout(
    'Divulgação',
    'divulgacao',
    `<h1>Divulgação</h1><div class="sub">${linha} · a página recarrega sozinha a cada 20 s</div>
${aviso}
<h2>Quadro</h2><div class="kboard">${colunas}</div>
<h2>Relatórios dos agentes</h2>${relatoriosHtml}
<h2>Linha do tempo</h2>${eventosHtml}`,
    { atualizar: 20 },
  );
}

function cartaoAberto(e: Entrega, csrf: string, ok: string) {
  const [textoSelo, tipo] = SELO_STATUS[e.status] ?? ['—', 'sub'];
  const aviso = ok && MSG[ok] ? `<div class="card" style="background:var(--accent-light);margin-bottom:12px"><div class="t" style="color:var(--accent-dark)">${h(MSG[ok]!)}</div></div>` : '';
  const comentario = e.comentario
    ? `<div class="card" style="margin-bottom:12px"><div class="t">Seu comentário</div><div class="n">${h(e.comentario)}</div></div>`
    : '';
  const decidida = e.decididaEm ? ` · decidida em ${h(dia(e.decididaEm))} ${h(hora(e.decididaEm))}` : '';

  return layout(
    e.titulo,
    'divulgacao',
    `<div class="sub"><a href="${BASE}">← Quadro</a></div>
<h1>${h(e.titulo)}</h1>
<div class="sub">${h(e.agente)} · <code>${h(e.arquivo)}</code> · recebida em ${h(dia(e.recebidaEm))} ${h(hora(e.recebidaEm))}${decidida} · ${selo(textoSelo, tipo)}</div>
${aviso}${comentario}
<div class="linha-acoes">
  <button type="button" data-copiar="texto-${h(e.id)}">Copiar</button>
  <a class="botao-link" href="${BASE}/entrega/${h(e.id)}.txt">Abrir em texto puro</a>
  ${e.aplicada ? '' : '<span class="n">decisão ainda não aplicada no computador</span>'}
</div>
<form method="post" action="${BASE}/entrega/${h(e.id)}/salvar">
  <input type="hidden" name="_csrf" value="${h(csrf)}">
  <textarea class="ta" id="texto-${h(e.id)}" name="texto" rows="22" spellcheck="false">${h(e.texto)}</textarea>
  <label class="rot" for="comentario">Comentário para o agente (vai junto com a decisão)</label>
  <textarea class="ta baixa" id="comentario" name="comentario" rows="3" placeholder="Ex.: trocar o gancho 2 pelo da fome e encurtar o CTA">${h(e.comentario)}</textarea>
  <div class="linha-acoes">
    <button class="prim" type="submit" formaction="${BASE}/entrega/${h(e.id)}/aprovar">Aprovar</button>
    <button type="submit" formaction="${BASE}/entrega/${h(e.id)}/salvar">Salvar alteração</button>
    <button class="perigo" type="submit" formaction="${BASE}/entrega/${h(e.id)}/reprovar">Reprovar</button>
  </div>
</form>
<script src="${BASE}/painel.js"></script>`,
  );
}
