// Pecas de HTML do painel admin (paginas geradas no servidor, sem JavaScript:
// a CSP do helmet bloqueia script inline, entao tudo e link e formulario).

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

export const ESTILO = `
:root{--bg:#faf7f8;--card:#fff;--txt:#2b2230;--sub:#7a6f7e;--acc:#c2185b;--linha:#eee4e8;--ok:#2e7d32;--ruim:#c62828;--aviso:#ef6c00}
@media (prefers-color-scheme:dark){:root{--bg:#17131a;--card:#221c26;--txt:#f2eaf0;--sub:#a99fae;--acc:#f06292;--linha:#33293a;--ok:#81c784;--ruim:#ef9a9a;--aviso:#ffb74d}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--txt);font:15px/1.4 system-ui,-apple-system,sans-serif;padding:20px 16px}
main{max-width:900px;margin:0 auto}h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;color:var(--sub);font-weight:600;margin:24px 0 10px;text-transform:uppercase;letter-spacing:.04em}
a{color:var(--acc)}.sub{color:var(--sub);font-size:13px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.card{background:var(--card);border:1px solid var(--linha);border-radius:12px;padding:14px}.t{color:var(--sub);font-size:13px}
.v{font-size:28px;font-weight:700;margin-top:2px;font-variant-numeric:tabular-nums}.n{color:var(--sub);font-size:12px;margin-top:2px}
.destaque .v{color:var(--acc)}.chart{background:var(--card);border:1px solid var(--linha);border-radius:12px;padding:14px 10px 8px;display:flex;gap:4px;height:180px;align-items:flex-end}
.col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}
.bar{width:100%;max-width:28px;background:var(--acc);border-radius:4px 4px 0 0;min-height:2px}.q{font-size:11px;color:var(--sub)}.d{font-size:10px;color:var(--sub);margin-top:4px;white-space:nowrap}
.tab{width:100%;margin-top:10px;background:var(--card);border:1px solid var(--linha);border-radius:12px;border-collapse:separate;border-spacing:0;overflow:hidden;font-variant-numeric:tabular-nums}
.tab th,.tab td{padding:9px 14px;text-align:left;border-top:1px solid var(--linha);vertical-align:top}.tab th{border-top:0;color:var(--sub);font-size:13px;font-weight:600}
.tab.num td+td,.tab.num th+th{text-align:right}.rolar{overflow-x:auto}.rolar .tab{min-width:560px}
nav{display:flex;gap:16px;margin-bottom:16px;font-size:14px}nav a{text-decoration:none}nav a.atual{font-weight:700;text-decoration:underline}
.selo{display:inline-block;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;border:1px solid currentColor;margin:0 4px 2px 0;white-space:nowrap}
.selo.ok{color:var(--ok)}.selo.ruim{color:var(--ruim)}.selo.aviso{color:var(--aviso)}.selo.acc{color:var(--acc)}.selo.sub{color:var(--sub)}
form.busca{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
input,select,button{font:inherit;color:inherit;background:var(--card);border:1px solid var(--linha);border-radius:8px;padding:8px 10px}
input[type=search],input[type=text]{flex:1;min-width:180px}button{cursor:pointer;font-weight:600}
button.prim{background:var(--acc);border-color:var(--acc);color:#fff}button.perigo{color:var(--ruim);border-color:var(--ruim)}
.acoes{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}.acoes form{display:flex;flex-direction:column;gap:8px}
.acoes .t{font-weight:600;color:var(--txt);font-size:14px}
.msg{padding:10px 14px;border-radius:10px;margin:12px 0;border:1px solid}.msg.ok{color:var(--ok)}.msg.erro{color:var(--ruim)}
dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 16px;margin:0}dt{color:var(--sub);font-size:13px}dd{margin:0}
.pag{display:flex;gap:12px;align-items:center;margin-top:12px;font-size:14px}
`;

const MENU = [
  { href: '/api/v1/admin', nome: 'Painel', id: 'painel' },
  { href: '/api/v1/admin/usuarias', nome: 'Usuárias', id: 'usuarias' },
  { href: '/api/v1/admin/acoes', nome: 'Histórico de ações', id: 'acoes' },
];

/** Pagina completa do painel com menu. `atualizar` (segundos) recarrega sozinha. */
export function layout(titulo: string, atual: string, corpo: string, opts: { atualizar?: number } = {}) {
  const nav = MENU.map((m) => `<a href="${m.href}"${m.id === atual ? ' class="atual"' : ''}>${m.nome}</a>`).join('');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${opts.atualizar ? `<meta http-equiv="refresh" content="${opts.atualizar}">` : ''}
<meta name="robots" content="noindex"><title>${h(titulo)} · CicloLeve</title>
<style>${ESTILO}</style></head><body><main><nav>${nav}</nav>
${corpo}
</main></body></html>`;
}

export const selo = (texto: string, tipo: 'ok' | 'ruim' | 'aviso' | 'acc' | 'sub' = 'sub') => `<span class="selo ${tipo}">${h(texto)}</span>`;
