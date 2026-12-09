import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';

// Origem da instalacao: o link da Play Store leva "referrer=utm_source%3D...%26utm_campaign%3D...";
// a Play guarda isso e o app le na primeira abertura (Install Referrer) e manda no cadastro.
// Aqui o texto bruto vira as quatro colunas que o painel usa para comparar canais.
// Nada disso e dado de saude: e so de onde a pessoa veio.

export interface Origem {
  fonte: string | null;
  meio: string | null;
  campanha: string | null;
  conteudo: string | null;
  bruta: string | null;
}

const VAZIA: Origem = { fonte: null, meio: null, campanha: null, conteudo: null, bruta: null };

/** Valores que a Play devolve quando nao ha campanha: contam como "sem origem". */
const SEM_VALOR = new Set(['', '(not set)', '(not%20set)', 'not set', 'null', 'undefined']);

function limpar(valor: string | null | undefined, max = 100): string | null {
  if (!valor) return null;
  let v = valor;
  try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch { /* fica como veio */ }
  v = v.trim().replace(/\s+/g, ' ');
  if (SEM_VALOR.has(v.toLowerCase())) return null;
  return v.slice(0, max);
}

/**
 * Interpreta o referrer da Play ("utm_source=influ&utm_medium=bio&utm_campaign=x").
 * Aceita tambem o texto ainda codificado uma vez (utm_source%3Dinflu%26...), que e como
 * alguns aparelhos devolvem. Fonte e meio ficam em minusculas para agrupar no painel.
 */
export function interpretarReferrer(bruto: string | null | undefined): Origem {
  if (typeof bruto !== 'string') return VAZIA;
  let texto = bruto.trim();
  if (!texto) return VAZIA;
  if (!texto.includes('=') && texto.includes('%3D')) {
    try { texto = decodeURIComponent(texto); } catch { /* segue com o original */ }
  }
  const params = new URLSearchParams(texto);
  const fonte = limpar(params.get('utm_source'))?.toLowerCase() ?? null;
  const meio = limpar(params.get('utm_medium'))?.toLowerCase() ?? null;
  return {
    fonte,
    meio,
    campanha: limpar(params.get('utm_campaign')),
    conteudo: limpar(params.get('utm_content')),
    bruta: texto.slice(0, 500),
  };
}

/** Campos do Prisma para gravar a origem no cadastro. */
export function colunasOrigem(o: Origem) {
  return {
    origemFonte: o.fonte,
    origemMeio: o.meio,
    origemCampanha: o.campanha,
    origemConteudo: o.conteudo,
    origemBruta: o.bruta,
  };
}

// ---- Filtro do painel (?origem=) ----

/** Valor especial do filtro: contas sem origem registrada (cadastro antes do rastreio ou instalacao organica). */
export const SEM_ORIGEM = 'sem';

/** Normaliza o que veio na query string: undefined = todas; 'sem' = sem origem; outro = fonte exata. */
export function filtroOrigem(valor: unknown): string | undefined {
  if (typeof valor !== 'string') return undefined;
  const v = valor.trim().toLowerCase().slice(0, 100);
  return v === '' || v === 'todas' ? undefined : v;
}

/** Trecho SQL "AND u.origem_fonte ..." para as consultas cruas do Funil e da Retencao. */
export function condicaoOrigemSql(fonte: string | undefined): Prisma.Sql {
  if (fonte === undefined) return Prisma.empty;
  if (fonte === SEM_ORIGEM) return Prisma.sql`AND u.origem_fonte IS NULL`;
  return Prisma.sql`AND u.origem_fonte = ${fonte}`;
}

/** Mesmo filtro, para as consultas do Prisma (user.count etc.). */
export function condicaoOrigemWhere(fonte: string | undefined): Prisma.UserWhereInput {
  if (fonte === undefined) return {};
  return { origemFonte: fonte === SEM_ORIGEM ? null : fonte };
}

export interface FonteContagem {
  fonte: string | null;
  cadastros: number;
}

/** Fontes existentes com a contagem de contas, para montar o seletor do painel. */
export async function listarFontes(): Promise<FonteContagem[]> {
  const linhas = await prisma.$queryRaw<FonteContagem[]>`
    SELECT origem_fonte AS fonte, COUNT(*)::int AS cadastros
      FROM users WHERE deleted_at IS NULL
     GROUP BY origem_fonte ORDER BY origem_fonte NULLS LAST`;
  return linhas ?? [];
}
