import { createHmac, timingSafeEqual } from 'crypto';
import express, { Request, Response, Router } from 'express';
import {
  AdminErro, bloquear, darCortesia, desbloquear, detalheUsuaria, DIAS_CORTESIA, listarAcoes, listarUsuarias,
  removerCortesia, sincronizarLoja, verificarEmail,
} from '../services/admin.service';
import { cortesiaAtiva } from '../services/assinatura.service';
import { data, dataHora, h, iniciais, layout, selo } from '../utils/admin-html';

// Gestao de contas no painel admin (montado dentro de /admin, que ja exige a senha):
//   GET  /admin/usuarias            busca e lista
//   GET  /admin/usuarias/:id        detalhe + acoes
//   POST /admin/usuarias/:id/<acao> cortesia, remover-cortesia, verificar-email, bloquear, desbloquear, sincronizar
//   GET  /admin/acoes               historico de tudo o que foi feito no painel

const router = Router();
// Com escopo no proprio caminho: sem o '/usuarias' este parser pegaria o corpo de todo POST
// em /admin/* (os routers sao montados em serie) e o limite de 10 kB valeria para rotas de
// outro router, como a decisao do quadro de divulgacao, que manda o arquivo inteiro.
router.use('/usuarias', express.urlencoded({ extended: false, limit: '10kb' }));

const BASE = '/api/v1/admin';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Usuario do painel que fez a requisicao (do HTTP Basic, ja validado). */
export function adminDaRequisicao(req: Request) {
  const basic = Buffer.from((req.headers.authorization ?? '').slice(6), 'base64').toString('utf8');
  return basic.split(':')[0] || 'admin';
}

// CSRF: o navegador reenvia o HTTP Basic sozinho, entao um site de fora poderia postar um
// formulario para ca. Todo POST precisa deste token (derivado da senha, que o site de fora nao sabe).
export function tokenCsrf(admin: string) {
  return createHmac('sha256', process.env.ADMIN_SENHA ?? '').update(`csrf-admin:${admin}`).digest('hex');
}

export function csrfValido(req: Request) {
  if (req.get('sec-fetch-site') === 'cross-site') return false;
  const recebido = Buffer.from(String(req.body?._csrf ?? ''));
  const esperado = Buffer.from(tokenCsrf(adminDaRequisicao(req)));
  return recebido.length === esperado.length && timingSafeEqual(recebido, esperado);
}

// Mensagens depois de uma acao (?ok=codigo / ?erro=codigo): so textos fixos, nada vindo da URL vai para a tela
const MSG_OK: Record<string, string> = {
  cortesia: 'Premium cortesia ativado.',
  'remover-cortesia': 'Cortesia removida.',
  'verificar-email': 'E-mail marcado como verificado.',
  bloquear: 'Conta bloqueada. O app dela sai da conta em até 1 minuto.',
  desbloquear: 'Conta desbloqueada.',
  sincronizar: 'Plano da loja atualizado pelo RevenueCat.',
};

function aviso(req: Request) {
  const ok = MSG_OK[String(req.query.ok ?? '')];
  if (ok) return `<div class="msg ok">${h(ok)}</div>`;
  if (req.query.erro) return `<div class="msg erro">${h(ERROS[String(req.query.erro)] ?? 'Não foi possível concluir a ação.')}</div>`;
  return '';
}

const ERROS: Record<string, string> = {
  prazo: 'Escolha um prazo válido.',
  motivo: 'Escreva o motivo do bloqueio.',
  csrf: 'Formulário expirado. Recarregue a página e tente de novo.',
  loja: 'Não foi possível consultar o RevenueCat agora.',
};

// ---------- Lista ----------

const NOME_FILTRO: Record<string, string> = {
  todas: 'Todas', premium: 'Premium', cortesia: 'Cortesia', free: 'Gratuitas', bloqueadas: 'Bloqueadas', excluidas: 'Excluídas',
};

type Conta = {
  plano: string; planoExpiraEm: Date | null; planoEmTeste: boolean; cortesia: boolean; cortesiaAte: Date | null;
  bloqueadoEm: Date | null; deletedAt: Date | null; emailVerificado: boolean;
};

function selos(u: Conta, agora = new Date()) {
  const s: string[] = [];
  const loja = u.plano !== 'FREE' && (!u.planoExpiraEm || u.planoExpiraEm > agora);
  if (loja) s.push(selo(u.planoEmTeste ? `${u.plano} (teste)` : u.plano, 'acc'));
  if (cortesiaAtiva(u, agora)) s.push(selo(u.cortesiaAte ? `Cortesia até ${data(u.cortesiaAte)}` : 'Cortesia sem prazo', 'acc'));
  if (!loja && !cortesiaAtiva(u, agora)) s.push(selo('Gratuito'));
  if (u.bloqueadoEm) s.push(selo('Bloqueada', 'ruim'));
  if (u.deletedAt) s.push(selo('Excluída', 'ruim'));
  if (!u.emailVerificado) s.push(selo('E-mail não verificado', 'aviso'));
  return s.join('');
}

router.get('/usuarias', async (req: Request, res: Response) => {
  const r = await listarUsuarias({ busca: String(req.query.q ?? ''), filtro: String(req.query.filtro ?? ''), pagina: Number(req.query.pagina) });

  const opcoes = Object.entries(NOME_FILTRO)
    .map(([id, nome]) => `<option value="${id}"${id === r.filtro ? ' selected' : ''}>${nome}</option>`)
    .join('');
  const linhas = r.itens
    .map(
      (u) => `<tr><td><a href="${BASE}/usuarias/${u.id}">${h(u.nomeCompleto)}</a><div class="sub">${h(u.email)}</div></td>
<td>${selos(u)}</td><td>${data(u.createdAt)}</td><td>${dataHora(u.ultimoAcesso)}</td></tr>`,
    )
    .join('');
  const link = (p: number) => `${BASE}/usuarias?${new URLSearchParams({ q: r.busca, filtro: r.filtro, pagina: String(p) })}`;

  res.type('html').send(
    layout('Usuárias', 'usuarias', `<h1>Usuárias</h1><div class="sub">${r.total.toLocaleString('pt-BR')} ${r.total === 1 ? 'conta' : 'contas'}</div>
<form class="busca" method="get" action="${BASE}/usuarias">
<input type="search" name="q" value="${h(r.busca)}" placeholder="Buscar por e-mail ou nome" autofocus>
<select name="filtro">${opcoes}</select><button class="prim" type="submit">Buscar</button></form>
${
  r.itens.length
    ? `<div class="rolar"><table class="tab"><thead><tr><th>Conta</th><th>Situação</th><th>Cadastro</th><th>Último uso</th></tr></thead><tbody>${linhas}</tbody></table></div>`
    : '<p class="sub">Nenhuma conta encontrada.</p>'
}
<div class="pag">${r.pagina > 1 ? `<a href="${h(link(r.pagina - 1))}">← Anterior</a>` : ''}
<span class="sub">Página ${r.pagina} de ${r.paginas}</span>
${r.pagina < r.paginas ? `<a href="${h(link(r.pagina + 1))}">Próxima →</a>` : ''}</div>`),
  );
});

// ---------- Detalhe ----------

const NOME_ACAO: Record<string, string> = {
  CORTESIA_DAR: 'Deu premium cortesia',
  CORTESIA_REMOVER: 'Removeu a cortesia',
  EMAIL_VERIFICAR: 'Marcou o e-mail como verificado',
  BLOQUEAR: 'Bloqueou a conta',
  DESBLOQUEAR: 'Desbloqueou a conta',
  LOJA_SINCRONIZAR: 'Sincronizou com a loja',
};

function descreverAcao(a: { acao: string; detalhes: unknown }) {
  const d = (a.detalhes ?? {}) as Record<string, unknown>;
  const partes: string[] = [];
  if (a.acao === 'CORTESIA_DAR') partes.push(d.ate ? `até ${data(String(d.ate))}` : 'sem prazo');
  if (a.acao === 'LOJA_SINCRONIZAR' && d.plano) partes.push(`plano ${d.plano}`);
  if (d.motivo) partes.push(`motivo: ${d.motivo}`);
  return `${h(NOME_ACAO[a.acao] ?? a.acao)}${partes.length ? ` <span class="sub">(${h(partes.join(' · '))})</span>` : ''}`;
}

const ROTULO_DIAS: Record<number, string> = { 7: '7 dias', 30: '30 dias', 90: '3 meses', 365: '1 ano', 0: 'Sem prazo' };

router.get('/usuarias/:id', async (req: Request, res: Response) => {
  if (!UUID.test(req.params.id)) return res.status(404).type('html').send(layout('Não encontrada', 'usuarias', '<h1>Conta não encontrada</h1>'));
  const u = await detalheUsuaria(req.params.id);
  if (!u) return res.status(404).type('html').send(layout('Não encontrada', 'usuarias', '<h1>Conta não encontrada</h1>'));

  const csrf = `<input type="hidden" name="_csrf" value="${tokenCsrf(adminDaRequisicao(req))}">`;
  const acao = (nome: string) => `${BASE}/usuarias/${u.id}/${nome}`;
  const sim = (v: boolean, quando?: Date | null) => (v ? `${selo('Sim', 'ok')} ${quando ? dataHora(quando) : ''}` : selo('Não', 'aviso'));

  const pagamentos = u.pagamentos.length
    ? `<div class="rolar"><table class="tab"><thead><tr><th>Data</th><th>Plano</th><th>Valor</th><th>Status</th><th>Origem</th></tr></thead><tbody>${u.pagamentos
        .map(
          (p) => `<tr><td>${dataHora(p.pagoEm ?? p.createdAt)}</td><td>${h(p.plano ?? '—')}</td>
<td>${(p.valorCentavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: p.moeda ?? 'BRL' })}</td><td>${h(p.status)}</td><td>${h(p.gateway)}</td></tr>`,
        )
        .join('')}</tbody></table></div>`
    : '<p class="sub">Nenhum pagamento registrado.</p>';

  const historico = u.acoes.length
    ? `<div class="rolar"><table class="tab"><thead><tr><th>Quando</th><th>Quem</th><th>O quê</th></tr></thead><tbody>${u.acoes
        .map((a) => `<tr><td>${dataHora(a.createdAt)}</td><td>${h(a.admin)}</td><td>${descreverAcao(a)}</td></tr>`)
        .join('')}</tbody></table></div>`
    : '<p class="sub">Nenhuma ação do painel nesta conta.</p>';

  const opcoesDias = DIAS_CORTESIA.map((d) => `<option value="${d}"${d === 30 ? ' selected' : ''}>${ROTULO_DIAS[d]}</option>`).join('');

  res.type('html').send(
    layout(u.nomeCompleto, 'usuarias', `<div class="sub"><a href="${BASE}/usuarias">← Usuárias</a></div>
<div class="card cabeca" style="margin-top:12px"><div class="avatar">${h(iniciais(u.nomeCompleto))}</div>
<div><h1 style="margin:0">${h(u.nomeCompleto)}</h1><div class="sub">${h(u.email)}</div><div style="margin-top:8px">${selos(u)}</div></div></div>
${aviso(req)}

<h2>Conta</h2><div class="card"><dl>
<dt>Cadastro</dt><dd>${dataHora(u.createdAt)}</dd>
<dt>Último login</dt><dd>${dataHora(u.ultimoLogin)}</dd>
<dt>Último uso do app</dt><dd>${dataHora(u.ultimoAcesso)}</dd>
<dt>E-mail verificado</dt><dd>${sim(u.emailVerificado)}</dd>
<dt>Origem</dt><dd>${
      u.origemFonte || u.origemCampanha
        ? h([u.origemFonte, u.origemMeio, u.origemCampanha, u.origemConteudo].filter(Boolean).join(' · '))
        : '<span class="sub">sem origem registrada</span>'
    }</dd>
<dt>Perfil do ciclo</dt><dd>${u.perfilCiclo ? 'Preenchido' : selo('Não preenchido', 'aviso')}</dd>
<dt>Uso</dt><dd>${u._count.registrosDiarios} registros diários · ${u._count.historicoMenstrual} ciclos no histórico${u.ultimoRegistroEm ? ` · último registro em ${dataHora(u.ultimoRegistroEm)}` : ''}</dd>
${u.bloqueadoEm ? `<dt>Bloqueada em</dt><dd>${dataHora(u.bloqueadoEm)} · ${h(u.bloqueioMotivo ?? '')}</dd>` : ''}
${u.deletedAt ? `<dt>Excluída em</dt><dd>${dataHora(u.deletedAt)}</dd>` : ''}
<dt>ID</dt><dd class="sub">${u.id}</dd>
</dl></div>

<h2>Assinatura</h2><div class="card"><dl>
<dt>Plano da loja</dt><dd>${h(u.plano)}${u.planoEmTeste ? ' (teste grátis)' : ''}${u.planoExpiraEm ? ` · até ${dataHora(u.planoExpiraEm)}` : ''}</dd>
<dt>Teste grátis já usado</dt><dd>${u.trialUsado ? 'Sim' : 'Não'}</dd>
<dt>Cortesia</dt><dd>${
      u.cortesiaAtiva
        ? `${selo('Ativa', 'ok')} ${u.cortesiaAte ? `até ${dataHora(u.cortesiaAte)}` : 'sem prazo'}${u.cortesiaMotivo ? ` · ${h(u.cortesiaMotivo)}` : ''}`
        : u.cortesia
          ? `${selo('Vencida', 'aviso')} em ${dataHora(u.cortesiaAte)}`
          : 'Não'
    }</dd>
</dl></div>

<h2>Ações</h2><div class="acoes">
<form class="card" method="post" action="${acao('cortesia')}">${csrf}
<div class="t">${u.cortesiaAtiva ? 'Trocar o prazo da cortesia' : 'Dar premium cortesia'}</div>
<div class="sub">Libera todo o Premium sem cobrança, a partir de hoje. Não mexe no plano da loja.</div>
<select name="dias">${opcoesDias}</select>
<input type="text" name="motivo" maxlength="200" placeholder="Motivo (ex.: testadora, parceria)">
<button class="prim" type="submit">Dar cortesia</button></form>
${
  u.cortesia
    ? `<form class="card" method="post" action="${acao('remover-cortesia')}">${csrf}<div class="t">Remover cortesia</div>
<div class="sub">Ela volta para o plano da loja (ou gratuito).</div><button class="perigo" type="submit">Remover cortesia</button></form>`
    : ''
}
${
  u.emailVerificado
    ? ''
    : `<form class="card" method="post" action="${acao('verificar-email')}">${csrf}<div class="t">Verificar e-mail</div>
<div class="sub">Use quando ela confirmou o e-mail por outro canal.</div><button type="submit">Marcar como verificado</button></form>`
}
<form class="card" method="post" action="${acao('sincronizar')}">${csrf}<div class="t">Sincronizar com a loja</div>
<div class="sub">Consulta o RevenueCat e atualiza o plano pago dela.</div><button type="submit">Sincronizar</button></form>
${
  u.bloqueadoEm
    ? `<form class="card" method="post" action="${acao('desbloquear')}">${csrf}<div class="t">Desbloquear conta</div>
<div class="sub">Ela volta a conseguir entrar no app.</div><button class="prim" type="submit">Desbloquear</button></form>`
    : `<form class="card" method="post" action="${acao('bloquear')}">${csrf}<div class="t">Bloquear conta</div>
<div class="sub">Ela sai do app e não consegue entrar de novo. Os dados não são apagados.</div>
<input type="text" name="motivo" maxlength="200" required placeholder="Motivo (obrigatório)">
<button class="perigo" type="submit">Bloquear</button></form>`
}
</div>

<h2>Consentimentos (LGPD)</h2><div class="card"><dl>
<dt>Termos e Privacidade</dt><dd>${sim(u.consentimentoLgpd, u.consentimentoData)}</dd>
<dt>Dados de saúde sexual</dt><dd>${sim(u.consentimentoSaudeSexual, u.consentimentoSaudeSexualData)}</dd>
</dl></div>

<h2>Pagamentos</h2>${pagamentos}
<h2>Histórico do painel</h2>${historico}`),
  );
});

// ---------- Acoes ----------

type Executor = (admin: string, id: string, body: Record<string, unknown>) => Promise<unknown>;

const ACOES: Record<string, Executor> = {
  cortesia: (admin, id, b) => darCortesia(admin, id, Number(b.dias), b.motivo),
  'remover-cortesia': (admin, id) => removerCortesia(admin, id),
  'verificar-email': (admin, id) => verificarEmail(admin, id),
  bloquear: (admin, id, b) => bloquear(admin, id, b.motivo),
  desbloquear: (admin, id) => desbloquear(admin, id),
  sincronizar: (admin, id) => sincronizarLoja(admin, id),
};

router.post('/usuarias/:id/:acao', async (req: Request, res: Response) => {
  const { id, acao } = req.params;
  const executar = ACOES[acao];
  if (!UUID.test(id) || !executar) return res.status(404).send('Não encontrado');

  const voltar = (q: string) => res.redirect(303, `${BASE}/usuarias/${id}?${q}`);
  if (!csrfValido(req)) return voltar('erro=csrf');

  try {
    await executar(adminDaRequisicao(req), id, req.body ?? {});
    return voltar(`ok=${acao}`);
  } catch (e) {
    if (e instanceof AdminErro) {
      const codigo = /prazo/i.test(e.message) ? 'prazo' : /motivo/i.test(e.message) ? 'motivo' : 'falha';
      if (/não encontrada/i.test(e.message)) return res.status(404).send('Conta não encontrada');
      return voltar(`erro=${codigo}`);
    }
    if (acao === 'sincronizar') {
      console.error('[admin] falha ao sincronizar com a loja:', (e as Error)?.message);
      return voltar('erro=loja');
    }
    throw e;
  }
});

// ---------- Historico geral ----------

router.get('/acoes', async (_req: Request, res: Response) => {
  const acoes = await listarAcoes(200);
  const linhas = acoes
    .map(
      (a) => `<tr><td>${dataHora(a.createdAt)}</td><td>${h(a.admin)}</td>
<td>${a.userId ? `<a href="${BASE}/usuarias/${a.userId}">${h(a.user?.email ?? a.userId)}</a>` : '<span class="sub">conta apagada</span>'}</td>
<td>${descreverAcao(a)}</td></tr>`,
    )
    .join('');
  res.type('html').send(
    layout('Histórico de ações', 'acoes', `<h1>Histórico de ações</h1><div class="sub">Últimas 200 alterações feitas pelo painel</div>
${
  acoes.length
    ? `<div class="rolar"><table class="tab"><thead><tr><th>Quando</th><th>Quem</th><th>Conta</th><th>O quê</th></tr></thead><tbody>${linhas}</tbody></table></div>`
    : '<p class="sub">Nenhuma ação ainda.</p>'
}`),
  );
});

export { router as adminUsuariasRoutes };
