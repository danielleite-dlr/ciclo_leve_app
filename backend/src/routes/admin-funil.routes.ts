import { Router } from 'express';
import { calcularFunil, EtapasCoorte, EtapasOrigem, Funil, pct } from '../services/funil.service';
import { filtroOrigem, FonteContagem, listarFontes } from '../services/origem.service';
import { dataHora, h, layout, seletorOrigem } from '../utils/admin-html';

// Funil de conversao: GET /api/v1/admin/funil (a senha e exigida no admin.routes).
// Mostra, por coorte de cadastro, quantas chegaram a cada etapa ate virar pagante,
// e os eventos de assinatura enviados pelo RevenueCat (webhook).
// ?origem=<utm_source> (ou "sem") restringe a quem veio daquele canal.

const router = Router();
const CAMINHO = '/api/v1/admin/funil';

router.get('/funil', async (req, res) => {
  const origem = filtroOrigem(req.query.origem);
  const [funil, fontes] = await Promise.all([calcularFunil(new Date(), origem), listarFontes()]);
  if (req.query.formato === 'json') return res.json(funil);
  res.type('html').send(pagina(funil, fontes));
});

const num = (n: number) => n.toLocaleString('pt-BR');

// Nomes dos eventos do RevenueCat (gravados pelo webhook como loja_<type>)
const EVENTOS_LOJA: Record<string, string> = {
  loja_initial_purchase: 'Primeira compra',
  loja_renewal: 'Renovação',
  loja_cancellation: 'Cancelamento',
  loja_uncancellation: 'Cancelamento desfeito',
  loja_expiration: 'Assinatura expirou',
  loja_billing_issue: 'Problema de cobrança',
  loja_product_change: 'Troca de plano',
  loja_transfer: 'Transferência de conta',
  loja_test: 'Teste do webhook',
};
const nomeEvento = (evento: string) => EVENTOS_LOJA[evento] ?? evento.replace(/^loja_/, '');

const PERIODOS: Record<string, string> = { TRIAL: 'teste grátis', NORMAL: 'pago', INTRO: 'preço de entrada' };

interface Etapa {
  nome: string;
  nota?: string;
  valor: (c: EtapasCoorte) => number;
  base?: (c: EtapasCoorte) => number; // padrao: cadastros da coorte
}

const ETAPAS: Etapa[] = [
  { nome: 'Cadastrou', valor: (c) => c.cadastros },
  { nome: 'Completou o cadastro do ciclo', valor: (c) => c.onboarding },
  { nome: 'Fez o 1º registro diário', valor: (c) => c.fezRegistro },
  { nome: 'Registrou em 3+ dias', nota: 'criou o hábito', valor: (c) => c.registrou3Dias },
  { nome: 'Voltou depois de 7 dias', nota: 'só quem tem 7+ dias de conta', valor: (c) => c.retida7d, base: (c) => c.elegiveis7d },
  { nome: 'Começou o teste grátis', valor: (c) => c.iniciouTeste },
  { nome: 'Pagante', nota: 'plano da loja fora do teste', valor: (c) => c.pagante },
];

function celula(etapa: Etapa, c: EtapasCoorte) {
  const n = etapa.valor(c);
  const base = (etapa.base ?? ((x: EtapasCoorte) => x.cadastros))(c);
  return `<td>${num(n)} <span class="n">· ${pct(n, base)}%</span></td>`;
}

/** Barras horizontais do funil (coorte "desde o início"), sem a etapa de retenção (base diferente). */
function barras(c: EtapasCoorte) {
  return ETAPAS.filter((e) => !e.base)
    .map((e) => {
      const n = e.valor(c);
      const p = pct(n, c.cadastros);
      return `<div class="fl"><span class="fn">${h(e.nome)}</span><div class="ft"><div class="fb" style="width:${Math.max(p, 1)}%"></div></div><span class="fv">${num(n)} · ${p}%</span></div>`;
    })
    .join('');
}

const ESTILO_FUNIL = `<style>
.fl{display:flex;align-items:center;gap:12px;margin:6px 0}
.fn{width:220px;font-size:13px;font-weight:600;color:var(--text-light);text-align:right}
.ft{flex:1;background:var(--bg);border-radius:999px;height:22px;overflow:hidden}
.fb{height:100%;background:var(--primary);border-radius:999px}
.fv{width:110px;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}
@media (max-width:640px){.fn{width:130px}}
</style>`;

function cartao(titulo: string, valor: number, nota = '', destaque = false) {
  return `<div class="card${destaque ? ' destaque' : ''}"><div class="t">${h(titulo)}</div><div class="v">${num(valor)}</div>${nota ? `<div class="n">${h(nota)}</div>` : ''}</div>`;
}

/** Tabela "por origem": cada linha e uma fonte/meio/campanha, com a taxa sobre os cadastros da linha. */
function linhaOrigem(o: EtapasOrigem) {
  const taxa = (n: number) => `${num(n)} <span class="n">· ${pct(n, o.cadastros)}%</span>`;
  const sem = '<span class="sub">—</span>';
  return `<tr><td>${o.fonte ? h(o.fonte) : '<span class="sub">sem origem</span>'}</td><td>${o.meio ? h(o.meio) : sem}</td><td>${o.campanha ? h(o.campanha) : sem}</td>` +
    `<td>${num(o.cadastros)}</td><td>${taxa(o.fezRegistro)}</td><td>${taxa(o.iniciouTeste)}</td><td>${taxa(o.pagante)}</td></tr>`;
}

function pagina(f: Funil, fontes: FonteContagem[]) {
  const linhas = ETAPAS.map(
    (e) =>
      `<tr><td>${h(e.nome)}${e.nota ? ` <span class="n">(${h(e.nota)})</span>` : ''}</td>` +
      `${celula(e, f.coortes['7d'])}${celula(e, f.coortes['30d'])}${celula(e, f.coortes.tudo)}</tr>`
  ).join('');

  const eventos30d = f.loja.eventos30d.length
    ? `<div class="grid">${f.loja.eventos30d.map((e) => cartao(nomeEvento(e.evento), e.qtd)).join('')}</div>`
    : `<p class="sub">Nenhum evento da loja nos últimos 30 dias. Eles aparecem aqui quando o webhook do RevenueCat recebe compras, renovações e cancelamentos.</p>`;

  const ultimos = f.loja.ultimos.length
    ? `<div class="rolar"><table class="tab"><thead><tr><th>Quando</th><th>Evento</th><th>Produto</th><th>Período</th><th>Ambiente</th></tr></thead><tbody>${f.loja.ultimos
        .map((e) => {
          const p = (e.propriedades ?? {}) as Record<string, unknown>;
          const periodo = PERIODOS[String(p.periodo)] ?? (p.periodo ? String(p.periodo) : '—');
          return `<tr><td>${dataHora(e.createdAt)}</td><td>${h(nomeEvento(e.evento))}</td><td>${h(p.produto ?? '—')}</td><td>${h(periodo)}</td><td>${h(p.ambiente ?? '—')}</td></tr>`;
        })
        .join('')}</tbody></table></div>`
    : '';

  const comOrigem = f.porOrigem.some((o) => o.fonte !== null);
  const porOrigem = comOrigem
    ? `<div class="rolar"><table class="tab num"><thead><tr><th>Fonte</th><th>Meio</th><th>Campanha</th><th>Cadastros</th><th>1º registro</th><th>Teste grátis</th><th>Pagante</th></tr></thead><tbody>${f.porOrigem
        .map(linhaOrigem)
        .join('')}</tbody></table></div>
<p class="sub">Desde o início; a porcentagem é sobre os cadastros da linha. Use para comparar orgânico, anúncio e influenciadora antes de aumentar o gasto em um canal.</p>`
    : '';

  const rotuloOrigem = f.origem ? ` · origem: ${f.origem === 'sem' ? 'sem origem' : f.origem}` : '';

  return layout(
    'Funil',
    'funil',
    `${ESTILO_FUNIL}<h1>Funil de conversão</h1>
<div class="sub">Atualizado em ${dataHora(f.geradoEm)} · do cadastro até a assinatura paga · cortesias não contam como pagantes${h(rotuloOrigem)}</div>
${seletorOrigem(CAMINHO, fontes, f.origem ?? undefined)}
<h2>Assinaturas agora</h2><div class="grid">
${cartao('Pagantes', f.assinaturas.pagantes, 'plano da loja fora do teste', true)}
${cartao('Em teste grátis', f.assinaturas.emTeste)}
${cartao('Cortesias ativas', f.assinaturas.cortesias)}
${cartao('Testou e não assina', f.assinaturas.testouSemAssinar, 'não converteu ou cancelou')}
</div>
<h2>Desde o início</h2><div class="card">${barras(f.coortes.tudo)}</div>
<h2>Por coorte de cadastro</h2>
<div class="rolar"><table class="tab num"><thead><tr><th>Etapa</th><th>Últimos 7 dias</th><th>Últimos 30 dias</th><th>Desde o início</th></tr></thead><tbody>${linhas}</tbody></table></div>
<p class="sub">Cada coluna acompanha só quem se cadastrou naquele período; a porcentagem é sobre os cadastros da coluna (retenção é sobre quem já tem 7+ dias de conta).</p>
${comOrigem ? '<h2>Por origem da instalação</h2>' : ''}
${porOrigem}
<h2>Eventos da loja (30 dias)</h2>
${eventos30d}
${ultimos}
`,
    { atualizar: 300 }
  );
}

export { router as adminFunilRoutes };
