import { timingSafeEqual } from 'crypto';
import { prisma } from '../config/database';
import { avisarAtividade } from './alerta.service';

// Painel de uso para a dona do app: quantas usuarias, quantas usaram agora e nas ultimas horas.
// "Acesso" = qualquer chamada autenticada do app. Gravamos no maximo a cada 2 min por usuaria
// para nao escrever no banco a cada requisicao.

const INTERVALO_MS = 2 * 60 * 1000;
const ultimaGravacao = new Map<string, number>();

/** Marca que a usuaria usou o app agora. Nunca falha nem atrasa a requisicao. */
export function marcarAcesso(userId: string) {
  const agora = Date.now();
  if (agora - (ultimaGravacao.get(userId) ?? 0) < INTERVALO_MS) return;
  ultimaGravacao.set(userId, agora);
  avisarAtividade('uso', userId).catch(() => {});
  prisma.user
    .updateMany({ where: { id: userId }, data: { ultimoAcesso: new Date(agora) } })
    .catch(() => ultimaGravacao.delete(userId));
}

/** Confere usuario e senha do painel (HTTP Basic). Sem ADMIN_USUARIO/ADMIN_SENHA o painel fica desligado. */
export function painelLigado() {
  return !!process.env.ADMIN_USUARIO && !!process.env.ADMIN_SENHA;
}

export function credenciaisValidas(cabecalho: string | undefined) {
  if (!painelLigado() || !cabecalho?.startsWith('Basic ')) return false;
  const recebido = Buffer.from(Buffer.from(cabecalho.slice(6), 'base64').toString('utf8'));
  const esperado = Buffer.from(`${process.env.ADMIN_USUARIO}:${process.env.ADMIN_SENHA}`);
  return recebido.length === esperado.length && timingSafeEqual(recebido, esperado);
}

const MIN = 60 * 1000;
const HORA = 60 * MIN;
const DIA = 24 * HORA;
const FUSO = 'America/Sao_Paulo';

function diaLocal(d: Date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** Filtro do Prisma para cortesia ativa (mesma regra de cortesiaAtiva). */
export const cortesiaAtivaWhere = (agora: Date) => ({
  cortesia: true,
  OR: [{ cortesiaAte: null }, { cortesiaAte: { gt: agora } }],
});

export type Metricas = Awaited<ReturnType<typeof calcularMetricas>>;

export async function calcularMetricas(agora = new Date()) {
  const desde = (ms: number) => new Date(agora.getTime() - ms);
  const ativas = { deletedAt: null };
  const acessoDesde = (ms: number) => prisma.user.count({ where: { ...ativas, ultimoAcesso: { gte: desde(ms) } } });
  const lojaAtiva = { plano: { not: 'FREE' }, OR: [{ planoExpiraEm: null }, { planoExpiraEm: { gt: agora } }] };
  const novasDesde = (ms: number) => prisma.user.count({ where: { ...ativas, createdAt: { gte: desde(ms) } } });

  const [
    total, agoraOnline, ultimaHora, ultimas24h, ultimos7d, ultimos30d,
    novas24h, novas7d, novas30d, premium, emTeste, registros24h, cortesias, cadastros,
  ] = await Promise.all([
    prisma.user.count({ where: ativas }),
    acessoDesde(5 * MIN),
    acessoDesde(HORA),
    acessoDesde(DIA),
    acessoDesde(7 * DIA),
    acessoDesde(30 * DIA),
    novasDesde(DIA),
    novasDesde(7 * DIA),
    novasDesde(30 * DIA),
    prisma.user.count({ where: { ...ativas, OR: [lojaAtiva, cortesiaAtivaWhere(agora)] } }),
    prisma.user.count({ where: { ...ativas, plano: { not: 'FREE' }, planoEmTeste: true, planoExpiraEm: { gt: agora } } }),
    prisma.registroDiario.count({ where: { createdAt: { gte: desde(DIA) } } }),
    prisma.user.count({ where: { ...ativas, ...cortesiaAtivaWhere(agora) } }),
    prisma.user.findMany({ where: { ...ativas, createdAt: { gte: desde(14 * DIA) } }, select: { createdAt: true } }),
  ]);
  const testadoras = await calcularTestadoras(agora);

  // Cadastros por dia, ultimos 14 dias (fuso de Brasilia), incluindo dias sem cadastro
  const porDia = new Map<string, number>();
  for (let i = 13; i >= 0; i--) porDia.set(diaLocal(desde(i * DIA)), 0);
  for (const c of cadastros) {
    const d = diaLocal(c.createdAt);
    if (porDia.has(d)) porDia.set(d, porDia.get(d)! + 1);
  }

  return {
    total,
    acessos: { agoraOnline, ultimaHora, ultimas24h, ultimos7d, ultimos30d },
    novas: { ultimas24h: novas24h, ultimos7d: novas7d, ultimos30d: novas30d },
    premium,
    cortesias,
    emTeste,
    registros24h,
    cadastrosPorDia: [...porDia].map(([dia, qtd]) => ({ dia, qtd })),
    testadoras,
    geradoEm: agora,
  };
}

// ---- Pagina de inscricao de testadoras (site/testadoras.html) ----

export type MetricasTestadoras = Awaited<ReturnType<typeof calcularTestadoras>>;

/** Visitas, pessoas diferentes e inscricoes da pagina de testadoras, com a origem (?origem= do link). */
export async function calcularTestadoras(agora = new Date()) {
  const desde = (ms: number) => new Date(agora.getTime() - ms);
  const [[v], origensVisita, inscritas] = await Promise.all([
    prisma.$queryRaw<{ visitas: number; pessoas: number; p24h: number; p7d: number; inicio: Date | null }[]>`
      SELECT COUNT(*)::int AS visitas, MIN(created_at) AS inicio,
             COUNT(DISTINCT visitante)::int AS pessoas,
             COUNT(DISTINCT visitante) FILTER (WHERE created_at >= ${desde(DIA)})::int AS p24h,
             COUNT(DISTINCT visitante) FILTER (WHERE created_at >= ${desde(7 * DIA)})::int AS p7d
        FROM testadoras_visitas`,
    prisma.$queryRaw<{ origem: string | null; pessoas: number }[]>`
      SELECT origem, COUNT(DISTINCT visitante)::int AS pessoas
        FROM testadoras_visitas GROUP BY origem ORDER BY pessoas DESC LIMIT 10`,
    prisma.testadora.count(),
  ]);

  // Conversao so conta inscricoes feitas depois que o contador comecou (as antigas nao tem visita registrada)
  // A tabela por origem usa o mesmo recorte, para bater com a conversao.
  const comContador = v?.inicio ? { createdAt: { gte: v.inicio } } : { id: { in: [] as string[] } };
  const [inscritasComContador, origensInscricao] = await Promise.all([
    prisma.testadora.count({ where: comContador }),
    prisma.testadora.groupBy({ by: ['origem'], where: comContador, _count: { _all: true } }),
  ]);

  const inscPorOrigem = new Map(origensInscricao.map((o) => [o.origem ?? '', o._count._all]));
  const origens = origensVisita.map((o) => ({
    origem: o.origem || 'direto (sem ?origem)',
    pessoas: o.pessoas,
    inscritas: inscPorOrigem.get(o.origem ?? '') ?? 0,
  }));

  return {
    visitas: v?.visitas ?? 0,
    pessoas: v?.pessoas ?? 0,
    pessoas24h: v?.p24h ?? 0,
    pessoas7d: v?.p7d ?? 0,
    inscritas,
    conversao: v?.pessoas ? Math.min(100, Math.round((inscritasComContador / v.pessoas) * 100)) : 0,
    origens,
  };
}
