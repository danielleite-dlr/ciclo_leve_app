import { prisma } from '../config/database';

// Retencao do painel admin: quem volta depois de se cadastrar e como as assinaturas
// se movimentam mes a mes. So contagens: nenhum dado de saude.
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
  semanasCompletas: number;
}

interface CelulaBruta {
  coorte: Date;
  semana: number;
  ativas: number;
}

export interface Celula {
  semana: number;
  ativas: number;
  /** false quando a coorte ainda nao teve tempo de chegar nessa semana */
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

export async function calcularRetencao(agora = new Date()) {
  const [[resumo], coortesBrutas, celulas, assinaturas] = await Promise.all([
    // Voltou no dia seguinte, esteve ativa na semana 2 e no mes 2. Cada uma conta so
    // quem ja teve tempo de chegar la (por isso o "elegiveis" de cada faixa).
    prisma.$queryRaw<ResumoBruto[]>`
      WITH base AS (
        SELECT u.id, u.created_at::date AS dia_cadastro FROM users u WHERE u.deleted_at IS NULL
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

    // Uma linha por semana de cadastro. "semanasCompletas" usa o cadastro mais recente da
    // coorte: so marcamos a semana N quando todas ja tiveram N semanas inteiras.
    prisma.$queryRaw<CoorteBruta[]>`
      WITH base AS (
        SELECT u.created_at::date AS dia_cadastro, date_trunc('week', u.created_at)::date AS coorte
          FROM users u WHERE u.deleted_at IS NULL
      )
      SELECT coorte, COUNT(*)::int AS tamanho,
             FLOOR((CURRENT_DATE - MAX(dia_cadastro))/7.0)::int AS "semanasCompletas"
        FROM base GROUP BY coorte ORDER BY coorte DESC LIMIT 12`,

    prisma.$queryRaw<CelulaBruta[]>`
      WITH base AS (
        SELECT u.id, u.created_at::date AS dia_cadastro, date_trunc('week', u.created_at)::date AS coorte
          FROM users u WHERE u.deleted_at IS NULL
      )
      SELECT b.coorte, FLOOR((r.data_registro - b.dia_cadastro)/7.0)::int AS semana,
             COUNT(DISTINCT b.id)::int AS ativas
        FROM base b JOIN registros_diarios r ON r.user_id = b.id
       WHERE r.data_registro >= b.dia_cadastro
       GROUP BY 1, 2`,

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

  const porCoorte = new Map<string, Map<number, number>>();
  for (const c of celulas) {
    const chave = diaISO(c.coorte);
    if (!porCoorte.has(chave)) porCoorte.set(chave, new Map());
    porCoorte.get(chave)!.set(c.semana, c.ativas);
  }

  const coortes: Coorte[] = coortesBrutas.map((c) => {
    const chave = diaISO(c.coorte);
    const ativas = porCoorte.get(chave) ?? new Map<number, number>();
    return {
      coorte: chave,
      tamanho: c.tamanho,
      semanas: Array.from({ length: MAX_SEMANAS }, (_, semana) => ({
        semana,
        ativas: ativas.get(semana) ?? 0,
        disponivel: semana <= c.semanasCompletas,
      })),
    };
  });

  const r = resumo ?? { eleg1: 0, ativ1: 0, eleg7: 0, ativ7: 0, eleg30: 0, ativ30: 0 };
  return {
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
