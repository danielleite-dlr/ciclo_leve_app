import { Router } from 'express';
import { calcularRetencao, Coorte, MAX_SEMANAS, pct, Retencao } from '../services/retencao.service';
import { filtroOrigem, FonteContagem, listarFontes } from '../services/origem.service';
import { dataHora, h, layout, seletorOrigem } from '../utils/admin-html';

// Retencao: GET /api/v1/admin/retencao (a senha e exigida no admin.routes).
// Mostra quem volta depois de se cadastrar (coortes por semana) e o movimento
// das assinaturas mes a mes. ?origem=<utm_source> (ou "sem") restringe a um canal.

const router = Router();
const CAMINHO = '/api/v1/admin/retencao';

router.get('/retencao', async (req, res) => {
  const origem = filtroOrigem(req.query.origem);
  const [dados, fontes] = await Promise.all([calcularRetencao(new Date(), origem), listarFontes()]);
  if (req.query.formato === 'json') return res.json(dados);
  res.type('html').send(pagina(dados, fontes));
});

const num = (n: number) => n.toLocaleString('pt-BR');

/** Semana de cadastro no formato "24 nov". */
function rotuloCoorte(dia: string) {
  const [a, m, d] = dia.split('-').map(Number);
  return new Date(Date.UTC(a!, m! - 1, d!)).toLocaleDateString('pt-BR', {
    timeZone: 'UTC', day: 'numeric', month: 'short',
  });
}

/** Fundo da celula: quanto maior a retencao, mais forte o rose. */
function fundo(p: number) {
  if (p <= 0) return '';
  const alpha = Math.min(0.14 + (p / 100) * 0.66, 0.8);
  return ` style="background:rgba(227,124,150,${alpha.toFixed(2)});${p >= 55 ? 'color:#fff;' : ''}"`;
}

function cartao(titulo: string, ativas: number, elegiveis: number, nota: string) {
  const valor = elegiveis > 0 ? `${pct(ativas, elegiveis)}%` : '—';
  const detalhe = elegiveis > 0 ? `${num(ativas)} de ${num(elegiveis)} · ${nota}` : `ainda sem dados · ${nota}`;
  return `<div class="card"><div class="t">${h(titulo)}</div><div class="v">${valor}</div><div class="n">${h(detalhe)}</div></div>`;
}

function linhaCoorte(c: Coorte) {
  const celulas = c.semanas
    .map((s) => {
      if (!s.disponivel) return '<td class="vazia">—</td>';
      const p = pct(s.ativas, s.elegiveis);
      const titulo = `${num(s.ativas)} de ${num(s.elegiveis)} que já viveram a semana ${s.semana}`;
      return `<td${fundo(p)} title="${h(titulo)}">${p}%<span class="n"> · ${num(s.ativas)}/${num(s.elegiveis)}</span></td>`;
    })
    .join('');
  return `<tr><th scope="row">${h(rotuloCoorte(c.coorte))}</th><td>${num(c.tamanho)}</td>${celulas}</tr>`;
}

const ESTILO = `<style>
.coortes td{text-align:center;font-variant-numeric:tabular-nums;white-space:nowrap}
.coortes th[scope=row]{text-align:left;font-weight:800;text-transform:none;font-size:14px;color:var(--text)}
.coortes td.vazia{color:#cfc7ca}
.coortes .n{font-size:11px;opacity:.75}
.legenda{color:var(--text-light);font-size:13px;margin:10px 4px 0}
</style>`;

function pagina(d: Retencao, fontes: FonteContagem[]) {
  const rotuloOrigem = d.origem ? ` · origem: ${d.origem === 'sem' ? 'sem origem' : d.origem}` : '';
  const colunas = Array.from({ length: MAX_SEMANAS }, (_, i) => `<th>Sem ${i}</th>`).join('');
  const linhas = d.coortes.length
    ? d.coortes.map(linhaCoorte).join('')
    : `<tr><td colspan="${MAX_SEMANAS + 2}">Ainda sem cadastros.</td></tr>`;

  const assinaturas = d.assinaturas.length
    ? `<div class="rolar"><table class="tab num"><thead><tr><th>Mês</th><th>Novas</th><th>Renovações</th><th>Cancelamentos</th><th>Expirações</th></tr></thead><tbody>${d.assinaturas
        .map((m) => `<tr><td>${h(m.mes)}</td><td>${num(m.novas)}</td><td>${num(m.renovacoes)}</td><td>${num(m.cancelamentos)}</td><td>${num(m.expiracoes)}</td></tr>`)
        .join('')}</tbody></table></div>`
    : `<p class="sub">Nenhum evento de assinatura ainda. Esta tabela se preenche sozinha conforme o webhook do RevenueCat recebe compras, renovações e cancelamentos.</p>`;

  return layout(
    'Retenção',
    'retencao',
    `${ESTILO}<h1>Retenção</h1>
<div class="sub">Atualizado em ${dataHora(d.geradoEm)} · "ativa" = fez um registro diário no período${h(rotuloOrigem)}</div>
${seletorOrigem(CAMINHO, fontes, d.origem ?? undefined)}

<h2>Voltam depois de se cadastrar</h2><div class="grid">
${cartao('No dia seguinte', d.resumo.dia1.ativas, d.resumo.dia1.elegiveis, 'quem já tem 1+ dia de conta')}
${cartao('Na semana 2', d.resumo.semana2.ativas, d.resumo.semana2.elegiveis, 'quem já tem 13+ dias de conta')}
${cartao('No mês 2', d.resumo.mes2.ativas, d.resumo.mes2.elegiveis, 'quem já tem 59+ dias de conta')}
</div>

<h2>Coortes por semana de cadastro</h2>
<div class="rolar"><table class="tab coortes"><thead><tr><th>Cadastrou em</th><th>Contas</th>${colunas}</tr></thead><tbody>${linhas}</tbody></table></div>
<p class="legenda">Cada linha acompanha quem se cadastrou naquela semana, e a "Sem 0" é a semana do próprio cadastro.
A porcentagem de cada célula é sobre quem já viveu aquela semana inteira (o "x/y" ao lado), não sobre a coorte toda:
quem se cadastrou ontem não derruba a semana 4. O traço aparece enquanto ninguém da coorte completou a semana.<br>
<b>O que olhar:</b> não o número de uma célula, e sim se a linha para de cair. Uma curva que estabiliza
significa que esse grupo fica — é a sua base pagante. Uma curva que vai a zero significa que divulgação
traria gente para um balde furado.</p>

<h2>Assinaturas mês a mês</h2>
${d.origem ? '<p class="sub">Os eventos da loja não filtram por origem: é o movimento geral do webhook.</p>' : ''}
${assinaturas}
`,
    { atualizar: 300 }
  );
}

export { router as adminRetencaoRoutes };
