import { prisma } from '../config/database';
import { cortesiaAtivaWhere } from './painel.service';
import { condicaoOrigemSql, condicaoOrigemWhere } from './origem.service';

// Funil de conversao do painel admin: do cadastro ate a assinatura paga, por coorte
// de cadastro (7 dias, 30 dias e desde o inicio). So contagens: nenhum dado de saude.
// Aceita um filtro por origem da instalacao (utm_source), para comparar canais.

const DIA = 24 * 60 * 60 * 1000;

/** Porcentagem inteira (0 quando a base e zero). */
export const pct = (n: number, base: number) => (base > 0 ? Math.round((n / base) * 100) : 0);

export type CoorteChave = '7d' | '30d' | 'tudo';

export interface EtapasCoorte {
  coorte: CoorteChave;
  cadastros: number;
  onboarding: number;
  fezRegistro: number;
  registrou3Dias: number;
  elegiveis7d: number;
  retida7d: number;
  iniciouTeste: number;
  pagante: number;
}

/** Uma linha por combinacao fonte/meio/campanha, com as etapas que importam para comparar canais. */
export interface EtapasOrigem {
  fonte: string | null;
  meio: string | null;
  campanha: string | null;
  cadastros: number;
  fezRegistro: number;
  iniciouTeste: number;
  pagante: number;
}

export type Funil = Awaited<ReturnType<typeof calcularFunil>>;

export async function calcularFunil(agora = new Date(), origem?: string) {
  const c7 = new Date(agora.getTime() - 7 * DIA);
  const c30 = new Date(agora.getTime() - 30 * DIA);
  const corte7dAtras = new Date(agora.getTime() - 7 * DIA);
  const filtro = condicaoOrigemSql(origem);

  // Uma linha por coorte, cada etapa como contagem. "Pagante" = plano da loja vigente
  // fora do teste gratis (cortesia nao conta: nao e receita).
  const etapas = await prisma.$queryRaw<EtapasCoorte[]>`
    WITH base AS (
      SELECT u.created_at, u.ultimo_acesso, u.trial_usado,
             u.plano, u.plano_em_teste, u.plano_expira_em,
             EXISTS (SELECT 1 FROM perfil_ciclo p WHERE p.user_id = u.id) AS onboarding,
             EXISTS (SELECT 1 FROM registros_diarios r WHERE r.user_id = u.id) AS fez_registro,
             (SELECT COUNT(DISTINCT r.data_registro) FROM registros_diarios r WHERE r.user_id = u.id) >= 3 AS registrou_3_dias
        FROM users u
       WHERE u.deleted_at IS NULL ${filtro}
    )
    SELECT c.coorte,
           COUNT(*)::int AS cadastros,
           COUNT(*) FILTER (WHERE onboarding)::int AS onboarding,
           COUNT(*) FILTER (WHERE fez_registro)::int AS "fezRegistro",
           COUNT(*) FILTER (WHERE registrou_3_dias)::int AS "registrou3Dias",
           COUNT(*) FILTER (WHERE created_at <= ${corte7dAtras})::int AS "elegiveis7d",
           COUNT(*) FILTER (WHERE ultimo_acesso >= created_at + interval '7 days')::int AS "retida7d",
           COUNT(*) FILTER (WHERE trial_usado OR plano_em_teste)::int AS "iniciouTeste",
           COUNT(*) FILTER (WHERE plano <> 'FREE' AND NOT plano_em_teste
                              AND (plano_expira_em IS NULL OR plano_expira_em > ${agora}))::int AS pagante
      FROM (VALUES ('7d', ${c7}::timestamp), ('30d', ${c30}::timestamp), ('tudo', NULL::timestamp)) AS c(coorte, corte)
      JOIN base u ON c.corte IS NULL OR u.created_at >= c.corte
     GROUP BY c.coorte`;

  // Cadastros por origem (desde o inicio), para ver qual canal traz gente que fica e paga.
  // Respeita o mesmo filtro: filtrando uma fonte, a tabela abre as campanhas dela.
  const porOrigem = await prisma.$queryRaw<EtapasOrigem[]>`
    SELECT u.origem_fonte AS fonte, u.origem_meio AS meio, u.origem_campanha AS campanha,
           COUNT(*)::int AS cadastros,
           COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM registros_diarios r WHERE r.user_id = u.id))::int AS "fezRegistro",
           COUNT(*) FILTER (WHERE u.trial_usado OR u.plano_em_teste)::int AS "iniciouTeste",
           COUNT(*) FILTER (WHERE u.plano <> 'FREE' AND NOT u.plano_em_teste
                              AND (u.plano_expira_em IS NULL OR u.plano_expira_em > ${agora}))::int AS pagante
      FROM users u
     WHERE u.deleted_at IS NULL ${filtro}
     GROUP BY 1, 2, 3
     ORDER BY cadastros DESC, 1 NULLS LAST, 2, 3
     LIMIT 30`;

  const porCoorte = new Map(etapas.map((e) => [e.coorte, e]));
  const vazia = (coorte: CoorteChave): EtapasCoorte => ({
    coorte, cadastros: 0, onboarding: 0, fezRegistro: 0,
    registrou3Dias: 0, elegiveis7d: 0, retida7d: 0, iniciouTeste: 0, pagante: 0,
  });

  const ativas = { deletedAt: null, ...condicaoOrigemWhere(origem) };
  const lojaVigente = { plano: { not: 'FREE' }, OR: [{ planoExpiraEm: null }, { planoExpiraEm: { gt: agora } }] };
  const [pagantes, emTeste, cortesias, testouSemAssinar, eventosLoja30d, ultimosEventosLoja] = await Promise.all([
    prisma.user.count({ where: { ...ativas, ...lojaVigente, planoEmTeste: false } }),
    prisma.user.count({ where: { ...ativas, ...lojaVigente, planoEmTeste: true } }),
    prisma.user.count({ where: { ...ativas, ...cortesiaAtivaWhere(agora) } }),
    // Comecou o teste gratis em algum momento e hoje nao tem plano da loja (nao converteu ou cancelou)
    prisma.user.count({ where: { ...ativas, trialUsado: true, NOT: lojaVigente } }),
    // Eventos da loja nao filtram por origem: sao o movimento geral do webhook
    prisma.eventosAnalytics.groupBy({
      by: ['evento'],
      where: { categoria: 'loja', createdAt: { gte: c30 } },
      _count: { _all: true },
      orderBy: { _count: { evento: 'desc' } },
    }),
    prisma.eventosAnalytics.findMany({
      where: { categoria: 'loja' },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: { evento: true, propriedades: true, createdAt: true, userId: true },
    }),
  ]);

  return {
    origem: origem ?? null,
    coortes: {
      '7d': porCoorte.get('7d') ?? vazia('7d'),
      '30d': porCoorte.get('30d') ?? vazia('30d'),
      tudo: porCoorte.get('tudo') ?? vazia('tudo'),
    },
    porOrigem: porOrigem ?? [],
    assinaturas: { pagantes, emTeste, cortesias, testouSemAssinar },
    loja: {
      eventos30d: eventosLoja30d.map((e) => ({ evento: e.evento, qtd: e._count._all })),
      ultimos: ultimosEventosLoja,
    },
    geradoEm: agora,
  };
}
