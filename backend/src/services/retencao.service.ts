import { prisma } from '../config/database';
import { condicaoOrigemSql } from './origem.service';

// Retencao do painel admin: quem volta depois de se cadastrar e como as assinaturas
// se movimentam mes a mes. So contagens: nenhum dado de saude.
// Aceita um filtro por origem da instalacao (utm_source), para comparar canais.
//
// O sinal de atividade sao os registros diarios, nao o ultimo acesso: `users.ultimo_acesso`
// e sobrescrito a cada acesso e nao guarda historico, enquanto registros_diarios tem uma
// linha por dia registrado. "Registrou" tambem diz mais que "abriu o app".

export const pct = (n: number, base: number) => (base > 0 ? Math.round((n / base) * 100) : 0);

/** Colunas de semana na tabela de coortes. */
export const MAX_SEMANAS = 8;

interface ResumoBruto {
  eleg1: number; ativ1: number;
  eleg7: number; ativ7: number;
  eleg30: number; ativ30: number;
}

interface CoorteBruta {
  coorte: Date;
  tamanho: number;
}

interface CelulaBruta {
  coorte: Date;
  semana: number;
  elegiveis: number;
  ativas: number;
}

export interface Celula {
  semana: number;
  ativas: number;
  /** quantas da coorte ja viveram essa semana inteira (base da porcentagem) */
  elegiveis: number;
  /** false quando ninguem da coorte completou essa semana ainda */
  disponivel: boolean;
}

export interface Coorte {
  /** segunda-feira da semana de cadastro (AAAA-MM-DD) */
  coorte: string;
  tamanho: number;
  semanas: Celula[];
}

export interface MesAssinatura {
  mes: string;
  novas: number;
  renovacoes: number;
  cancelamentos: number;
  expiracoes: number;
}

export type Retencao = Awaited<ReturnType<typeof calcularRetencao>>;

const diaISO = (d: Date) => d.toISOString().slice(0, 10);

export async function calcularRetencao(agora = new Date(), origem?: string) {
  const filtro = condicaoOrigemSql(origem);
  const [[resumo], coortesBrutas, celulas, assinaturas] = await Promise.all([
    // Voltou no dia seguinte, esteve ativa na semana 2 e no mes 2. Cada uma conta so
    // quem ja teve tempo de chegar la (por isso o "elegiveis" de cada faixa).
    prisma.$queryRaw<ResumoBruto[]>`
      WITH base AS (
        SELECT u.id, u.created_at::date AS dia_cadastro FROM users u WHERE u.deleted_at IS NULL ${filtro}
      ), reg AS (
        SELECT b.id, (r.data_registro - b.dia_cadastro) AS dia
          FROM base b JOIN registros_diarios r ON r.user_id = b.id
         WHERE r.data_registro >= b.dia_cadastro
      ), por_usuaria AS (
        SELECT b.id, b.dia_cadastro,
               BOOL_OR(reg.dia = 1) AS d1,
               BOOL_OR(reg.dia BETWEEN 7 AND 13) AS d7,
               BOOL_OR(reg.dia BETWEEN 30 AND 59) AS d30
          FROM base b LEFT JOIN reg ON reg.id = b.id
         GROUP BY b.id, b.dia_cadastro
      )
      SELECT COUNT(*) FILTER (WHERE dia_cadastro <= CURRENT_DATE - 1)::int AS "eleg1",
             COUNT(*) FILTER (WHERE dia_cadastro <= CURRENT_DATE - 1 AND d1)::int AS "ativ1",
             COUNT(*) FILTER (WHERE dia_cadastro <= CURRENT_DATE - 13)::int AS "eleg7",
             COUNT(*) FILTER (WHERE dia_cadastro <= CURRENT_DATE - 13 AND d7)::int AS "ativ7",
             COUNT(*) FILTER (WHERE dia_cadastro <= CURRENT_DATE - 59)::int AS "eleg30",
             COUNT(*) FILTER (WHERE dia_cadastro <= CURRENT_DATE - 59 AND d30)::int AS "ativ30"
        FROM por_usuaria`,

    prisma.$queryRaw<CoorteBruta[]>`
      WITH base AS (
        SELECT date_trunc('week', u.created_at)::date AS coorte
          FROM users u WHERE u.deleted_at IS NULL ${filtro}
      )
      SELECT coorte, COUNT(*)::int AS tamanho
        FROM base GROUP BY coorte ORDER BY coorte DESC LIMIT 12`,

    // Cada celula tem a propria base: so entram as que ja viveram aquela semana inteira.
    // Usar uma base unica por coorte (quem cadastrou por ultimo) apagaria a coluna toda
    // por causa de quem entrou no fim da semana, escondendo registros que existem.
    prisma.$queryRaw<CelulaBruta[]>`
      WITH base AS (
        SELECT u.id, u.created_at::date AS dia_cadastro, date_trunc('week', u.created_at)::date AS coorte
          FROM users u WHERE u.deleted_at IS NULL ${filtro}
      ), grade AS (
        SELECT b.coorte, b.id, b.dia_cadastro, s.semana
          -- ::int e obrigatorio: como parametro do Prisma o numero chega bigint, e
          -- "date + bigint" nao existe no Postgres (date + int existe).
          FROM base b CROSS JOIN generate_series(0, ${MAX_SEMANAS - 1}::int) AS s(semana)
         WHERE (CURRENT_DATE - b.dia_cadastro) >= s.semana * 7 + 6
      )
      SELECT g.coorte, g.semana, COUNT(*)::int AS elegiveis,
             COUNT(*) FILTER (WHERE EXISTS (
               SELECT 1 FROM registros_diarios r
                WHERE r.user_id = g.id
                  AND r.data_registro >= g.dia_cadastro + g.semana * 7
                  AND r.data_registro <= g.dia_cadastro + g.semana * 7 + 6))::int AS ativas
        FROM grade g GROUP BY 1, 2`,

    // Movimento das assinaturas, dos eventos que o webhook do RevenueCat grava
    prisma.$queryRaw<MesAssinatura[]>`
      SELECT to_char(date_trunc('month', created_at), 'YYYY-MM') AS mes,
             COUNT(*) FILTER (WHERE evento = 'loja_initial_purchase')::int AS novas,
             COUNT(*) FILTER (WHERE evento = 'loja_renewal')::int AS renovacoes,
             COUNT(*) FILTER (WHERE evento = 'loja_cancellation')::int AS cancelamentos,
             COUNT(*) FILTER (WHERE evento = 'loja_expiration')::int AS expiracoes
        FROM eventos_analytics
       WHERE categoria = 'loja'
       GROUP BY 1 ORDER BY 1 DESC LIMIT 12`,
  ]);

  const porCoorte = new Map<string, Map<number, CelulaBruta>>();
  for (const c of celulas) {
    const chave = diaISO(c.coorte);
    if (!porCoorte.has(chave)) porCoorte.set(chave, new Map());
    porCoorte.get(chave)!.set(c.semana, c);
  }

  const coortes: Coorte[] = coortesBrutas.map((c) => {
    const chave = diaISO(c.coorte);
    const doBanco = porCoorte.get(chave) ?? new Map<number, CelulaBruta>();
    return {
      coorte: chave,
      tamanho: c.tamanho,
      semanas: Array.from({ length: MAX_SEMANAS }, (_, semana) => {
        const celula = doBanco.get(semana);
        return {
          semana,
          ativas: celula?.ativas ?? 0,
          elegiveis: celula?.elegiveis ?? 0,
          disponivel: (celula?.elegiveis ?? 0) > 0,
        };
      }),
    };
  });

  const r = resumo ?? { eleg1: 0, ativ1: 0, eleg7: 0, ativ7: 0, eleg30: 0, ativ30: 0 };
  return {
    origem: origem ?? null,
    resumo: {
      dia1: { elegiveis: r.eleg1, ativas: r.ativ1 },
      semana2: { elegiveis: r.eleg7, ativas: r.ativ7 },
      mes2: { elegiveis: r.eleg30, ativas: r.ativ30 },
    },
    coortes,
    assinaturas,
    geradoEm: agora,
  };
}
