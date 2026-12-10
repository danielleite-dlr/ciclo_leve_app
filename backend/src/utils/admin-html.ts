// Pecas de HTML do painel admin (paginas geradas no servidor, sem JavaScript:
// a CSP do helmet bloqueia script inline, entao tudo e link e formulario).

import { FonteContagem, SEM_ORIGEM } from '../services/origem.service';

/** Escapa texto para HTML, inclusive dentro de atributos. */
export const h = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const FUSO = 'America/Sao_Paulo';

export const dataHora = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleString('pt-BR', { timeZone: FUSO, dateStyle: 'short', timeStyle: 'short' }) : '—';

export const data = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleDateString('pt-BR', { timeZone: FUSO }) : '—';

// Mesmo design system do app (mobile/constants/Colors.ts e components/ui): fonte Roboto,
// fundo rose-claro, cartoes brancos arredondados, botoes em pilula, titulos de secao em caixa alta.
export const ESTILO = `
:root{
  --primary:#E37C96;--primary-light:#F9DCE4;--primary-dark:#C85A77;
  --accent:#14B8A6;--accent-light:#CCF2EC;--accent-dark:#0F766E;
  --bg:#f6f3f4;--surface:#FFFFFF;--text:#111813;--text-light:#7f7f7f;--border:#e0e0e0;
  --error:#EF4444;--error-light:#FDE4E4;--error-dark:#B91C1C;--warn-light:#FDF1DC;--warn-dark:#9A5B00;
  --input-bg:#F9FAFB;--input-border:#E5E7EB;
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.45 Roboto,system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:960px;margin:0 auto;padding:8px 16px 48px}
a{color:var(--primary-dark);font-weight:700;text-decoration:none}a:hover{text-decoration:underline}
h1{font-size:22px;font-weight:900;margin:8px 0 2px}
h2{font-size:12px;font-weight:800;color:var(--text-light);text-transform:uppercase;letter-spacing:.06em;margin:28px 4px 10px}
.sub{color:var(--text-light);font-size:13px}

/* Topo */
.topo{position:sticky;top:0;z-index:5;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--border)}
.topo .in{max-width:960px;margin:0 auto;padding:10px 16px;display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.topo svg{height:34px;width:auto;display:block}.topo .tag{font-size:11px;font-weight:800;color:var(--primary-dark);background:var(--primary-light);border-radius:999px;padding:3px 10px;text-transform:uppercase;letter-spacing:.05em}
nav{display:flex;gap:6px;flex-wrap:wrap;margin-left:auto}
nav a{color:var(--text);font-weight:700;font-size:14px;padding:8px 14px;border-radius:999px}
nav a:hover{background:var(--bg);text-decoration:none}nav a.atual{background:var(--primary-light);color:var(--primary-dark)}

/* Cartoes e metricas */
.card{background:var(--surface);border-radius:20px;padding:16px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
.t{color:var(--text-light);font-size:13px;font-weight:600}
.v{font-size:28px;font-weight:900;margin-top:2px;font-variant-numeric:tabular-nums}
.n{color:var(--text-light);font-size:12px;margin-top:2px}
.destaque{background:var(--primary-light)}.destaque .t,.destaque .n{color:var(--primary-dark)}.destaque .v{color:var(--primary-dark)}
.chart{background:var(--surface);border-radius:20px;padding:16px 12px 10px;display:flex;gap:4px;height:190px;align-items:flex-end}
.col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}
.bar{width:100%;max-width:28px;background:var(--primary);border-radius:6px 6px 0 0;min-height:3px}
.q{font-size:11px;color:var(--text-light);font-weight:700}.d{font-size:10px;color:var(--text-light);margin-top:4px;white-space:nowrap}

/* Tabelas */
.tab{width:100%;background:var(--surface);border-radius:20px;border-collapse:separate;border-spacing:0;overflow:hidden;font-variant-numeric:tabular-nums}
.tab th,.tab td{padding:12px 16px;text-align:left;border-top:1px solid #f0ebed;vertical-align:top}
.tab th{border-top:0;color:var(--text-light);font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.04em}
.tab tbody tr:hover td{background:#fcf8f9}
.tab.num td+td,.tab.num th+th{text-align:right}.tab.num{margin-top:12px}
.rolar{overflow-x:auto;border-radius:20px}.rolar .tab{min-width:560px}

/* Selos (mesmo estilo dos chips do app) */
.selo{display:inline-block;font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;margin:0 4px 4px 0;white-space:nowrap;background:#f0eef0;color:var(--text-light)}
.selo.acc{background:var(--primary-light);color:var(--primary-dark)}
.selo.ok{background:var(--accent-light);color:var(--accent-dark)}
.selo.ruim{background:var(--error-light);color:var(--error-dark)}
.selo.aviso{background:var(--warn-light);color:var(--warn-dark)}

/* Formularios (Input e Button do app) */

/* Quadro (colunas tipo kanban) */
.kboard{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;align-items:start}
.kcol{background:#efeced;border-radius:20px;padding:12px;display:flex;flex-direction:column;gap:10px;min-width:0}
.kcolt{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--text-light);padding:2px 4px}
.kponto{width:9px;height:9px;border-radius:50%;display:inline-block;flex:none}
.kqtd{margin-left:auto;background:var(--surface);border-radius:999px;padding:1px 9px;font-size:12px;color:var(--text-light)}
.kcard{display:block;background:var(--surface);border-radius:16px;padding:12px 14px;text-decoration:none;color:var(--text);font-weight:400}
.kcard:hover{box-shadow:0 2px 10px rgba(0,0,0,.07);text-decoration:none}
.kcard.rodando{border-left:4px solid var(--primary)}
.ktit{font-weight:800;font-size:14px;line-height:1.35;margin-bottom:4px}
.kmeta{font-size:12px;color:var(--text-light);line-height:1.5;word-break:break-word}
.kmeta code{font-size:11px}
.kvazio{font-size:12.5px;color:var(--text-light);padding:10px 4px}
@media (max-width:860px){.kboard{grid-template-columns:1fr 1fr}}
@media (max-width:560px){.kboard{grid-template-columns:1fr}}

/* Cartao aberto: conteudo, edicao e decisao */
.ta{width:100%;background:var(--surface);border:1px solid var(--input-border);border-radius:16px;padding:14px;font:13px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--text);resize:vertical}
.ta.baixa{font-family:Roboto,system-ui,sans-serif;font-size:14px}
.rot{display:block;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--text-light);margin:16px 4px 8px}
.linha-acoes{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:14px 0}
.botao-link{display:inline-flex;align-items:center;font-weight:800;font-size:15px;border-radius:999px;padding:11px 20px;background:var(--surface);border:1px solid var(--border);color:var(--primary-dark);text-decoration:none}
.botao-link:hover{background:var(--bg);text-decoration:none}
.pre{white-space:pre-wrap;word-break:break-word;font:13px/1.6 Roboto,system-ui,sans-serif;margin:10px 0 0}

input,select,button{font:inherit;color:var(--text)}
input,select{background:var(--input-bg);border:1px solid var(--input-border);border-radius:12px;padding:11px 14px;outline:none}
input:focus,select:focus{border-color:var(--primary);box-shadow:0 0 0 3px var(--primary-light)}
input[type=search],input[type=text]{flex:1;min-width:180px}
button{cursor:pointer;font-weight:800;font-size:15px;border-radius:999px;padding:11px 20px;background:var(--surface);border:1px solid var(--border);color:var(--primary-dark)}
button:hover{background:var(--bg)}
button.prim{background:var(--primary);border-color:var(--primary);color:#fff}button.prim:hover{background:var(--primary-dark);border-color:var(--primary-dark)}
button.perigo{color:var(--error);border-color:#f7c4c4}button.perigo:hover{background:var(--error-light)}
form.busca{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}

.acoes{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}
.acoes form{display:flex;flex-direction:column;gap:10px}.acoes form button{margin-top:auto}
.acoes .t{font-weight:800;color:var(--text);font-size:15px}

.msg{padding:12px 16px;border-radius:16px;margin:16px 0;font-weight:700}
.msg.ok{background:var(--accent-light);color:var(--accent-dark)}.msg.erro{background:var(--error-light);color:var(--error-dark)}
dl{display:grid;grid-template-columns:max-content 1fr;gap:10px 20px;margin:0}dt{color:var(--text-light);font-size:13px;font-weight:600}dd{margin:0}
.pag{display:flex;gap:12px;align-items:center;justify-content:center;margin-top:14px;font-size:14px}
.cabeca{display:flex;align-items:center;gap:14px}
.avatar{width:56px;height:56px;border-radius:28px;background:var(--primary-light);color:var(--primary-dark);display:grid;place-items:center;font-size:20px;font-weight:900;flex-shrink:0}
`;

/** Logo do CicloLeve (mesmo SVG de mobile/components/Marca.tsx). */
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="38 274 536 244"><g> <g> <polygon fill="#F2BDCD" points="185.23,275.37 189.5,313.72 237.66,303.98 "/> <polygon fill="#EF7496" points="185.39,275.37 198.32,390.23 133.62,371.79 148.92,291.08 "/> <polygon fill="#DC5279" points="140.84,335.54 134.13,373.09 84.52,357.92 38.95,298.78 "/> <polygon fill="#15A99D" points="198.32,390.23 114.94,413.12 41.89,345.52 "/> <polygon fill="#F4BDCD" points="198.32,390.23 89.89,516.63 114.94,413.12 "/> </g> <g> <path fill="#DC5278" d="M240.9,363.76c0-28,21.49-47.66,50.78-47.66c17.84,0,31.9,6.51,40.89,18.23l-19.4,17.32 c-5.34-6.77-11.72-10.68-19.92-10.68c-12.76,0-21.36,8.85-21.36,22.79c0,13.93,8.59,22.79,21.36,22.79 c8.2,0,14.58-3.91,19.92-10.68l19.4,17.32c-8.99,11.72-23.05,18.23-40.89,18.23C262.38,411.42,240.9,391.76,240.9,363.76z"/> <path fill="#DC5278" d="M334.64,317.4c0-8.46,6.9-14.97,17.71-14.97c10.81,0,17.71,5.99,17.71,14.45c0,8.99-6.9,15.5-17.71,15.5 C341.55,332.38,334.64,325.87,334.64,317.4z M337.64,338.11h29.43v71.23h-29.43V338.11z"/> <path fill="#DC5278" d="M373.44,373.66c0-21.62,17.45-36.85,42.06-36.85c17.32,0,30.34,7.94,35.03,21.1l-22.79,11.2 c-3-6.64-7.29-9.38-12.37-9.38c-6.64,0-12.11,4.69-12.11,13.93c0,9.37,5.47,14.06,12.11,14.06c5.08,0,9.38-2.73,12.37-9.38 l22.79,11.2c-4.69,13.15-17.71,21.1-35.03,21.1C390.89,410.64,373.44,395.4,373.44,373.66z"/> <path fill="#DC5278" d="M454.43,312.72h29.43v96.62h-29.43V312.72z"/> <path fill="#DC5278" d="M490.23,373.66c0-21.62,17.32-36.85,41.41-36.85c24.22,0,41.41,15.24,41.41,36.85 c0,21.62-17.19,36.98-41.41,36.98C507.55,410.64,490.23,395.27,490.23,373.66z M543.23,373.66c0-9.25-5.08-13.93-11.59-13.93 s-11.59,4.69-11.59,13.93c0,9.25,5.08,14.06,11.59,14.06S543.23,382.9,543.23,373.66z"/> </g> <g> <path fill="#EE7496" d="M254.57,412.23h13.02v79.82h49.35v11.33h-62.37V412.23z"/> <path fill="#EE7496" d="M388.43,473.04h-55.99c1.56,12.11,11.33,20.18,25,20.18c8.07,0,14.84-2.73,19.92-8.33l6.9,8.07 c-6.25,7.29-15.76,11.2-27.22,11.2c-22.27,0-37.11-14.71-37.11-35.29c0-20.44,14.71-35.16,34.64-35.16 c19.92,0,34.12,14.32,34.12,35.55C388.69,470.31,388.56,471.87,388.43,473.04z M332.43,464.06h44.27 c-1.3-11.59-10.03-19.79-22.14-19.79C342.59,444.26,333.74,452.34,332.43,464.06z"/> <path fill="#EE7496" d="M462.9,434.37l-30.21,69.01h-12.76l-30.21-69.01h13.02l23.7,55.34l24.22-55.34H462.9z"/> <path fill="#EE7496" d="M531.91,473.04h-55.99c1.56,12.11,11.33,20.18,25,20.18c8.07,0,14.85-2.73,19.92-8.33l6.9,8.07 c-6.25,7.29-15.76,11.2-27.22,11.2c-22.27,0-37.11-14.71-37.11-35.29c0-20.44,14.71-35.16,34.64-35.16 c19.92,0,34.12,14.32,34.12,35.55C532.17,470.31,532.04,471.87,531.91,473.04z M475.92,464.06h44.27 c-1.3-11.59-10.03-19.79-22.14-19.79C486.08,444.26,477.22,452.34,475.92,464.06z"/> </g> </g></svg>`;

const MENU = [
  { href: '/api/v1/admin', nome: 'Painel', id: 'painel' },
  { href: '/api/v1/admin/funil', nome: 'Funil', id: 'funil' },
  { href: '/api/v1/admin/retencao', nome: 'Retenção', id: 'retencao' },
  { href: '/api/v1/admin/usuarias', nome: 'Usuárias', id: 'usuarias' },
  { href: '/api/v1/admin/acoes', nome: 'Histórico de ações', id: 'acoes' },
  { href: '/api/v1/admin/divulgacao', nome: 'Divulgação', id: 'divulgacao' },
];

/** Pagina completa do painel com menu. `atualizar` (segundos) recarrega sozinha. */
export function layout(titulo: string, atual: string, corpo: string, opts: { atualizar?: number } = {}) {
  const nav = MENU.map((m) => `<a href="${m.href}"${m.id === atual ? ' class="atual"' : ''}>${m.nome}</a>`).join('');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${opts.atualizar ? `<meta http-equiv="refresh" content="${opts.atualizar}">` : ''}
<meta name="robots" content="noindex"><meta name="theme-color" content="#E37C96"><title>${h(titulo)} · Admin CicloLeve</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;600;700;800;900&display=swap">
<style>${ESTILO}</style></head><body>
<header class="topo"><div class="in"><a href="/api/v1/admin" aria-label="CicloLeve">${LOGO_SVG}</a><span class="tag">Admin</span><nav>${nav}</nav></div></header>
<main>
${corpo}
</main></body></html>`;
}

/** Iniciais para o avatar (como no Perfil do app). */
export const iniciais = (nome: string) =>
  nome.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('') || '?';

export const selo = (texto: string, tipo: 'ok' | 'ruim' | 'aviso' | 'acc' | 'sub' = 'sub') => `<span class="selo ${tipo}">${h(texto)}</span>`;

/**
 * Seletor "origem da instalacao" (utm_source) usado no Funil e na Retencao.
 * Enquanto nenhuma conta tiver origem (so a build nova da loja envia), explica em vez de filtrar.
 */
export function seletorOrigem(acao: string, fontes: FonteContagem[], atual: string | undefined) {
  const comFonte = fontes.filter((f) => f.fonte !== null);
  const semOrigem = fontes.find((f) => f.fonte === null);
  if (!comFonte.length) {
    return `<p class="sub">Origem da instalação: nenhuma conta com origem ainda. Ela passa a aparecer quando a build nova da loja enviar o <code>utm_*</code> do link da Play no cadastro.</p>`;
  }
  const op = (valor: string, rotulo: string) =>
    `<option value="${h(valor)}"${valor === (atual ?? '') ? ' selected' : ''}>${h(rotulo)}</option>`;
  return `<form class="busca" method="get" action="${h(acao)}"><select name="origem" aria-label="Origem da instalação">${op('', 'Todas as origens')}${comFonte
    .map((f) => op(f.fonte!, `${f.fonte} (${f.cadastros})`))
    .join('')}${semOrigem ? op(SEM_ORIGEM, `Sem origem (${semOrigem.cadastros})`) : ''}</select><button class="prim" type="submit">Filtrar</button>${
    atual ? `<a class="sub" href="${h(acao)}">limpar</a>` : ''
  }</form>`;
}
