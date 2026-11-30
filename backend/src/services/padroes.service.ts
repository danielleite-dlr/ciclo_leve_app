import { prisma } from '../config/database';
import { Fase, NOME_FASE, faseDoDia } from './ciclo.service';

// Padroes do ciclo aprendidos a partir dos registros da usuaria:
// 1. Variabilidade: quanto o tamanho do ciclo muda de um mes para outro -> janela da proxima menstruacao.
// 2. Sintomas por fase: media de cada sintoma (escala 0-3) em cada fase, com a fase recalculada
//    pela menstruacao REAL de cada data (e nao pela previsao do dia em que o registro foi salvo).

const DIA_MS = 24 * 60 * 60 * 1000;
const MAX_CICLOS = 6; // mesmo limite das medias do perfil (menstruacao.service)
const JANELA_SINTOMAS_DIAS = 180;
const MARGEM_PADRAO = 3; // sem historico suficiente: +/- 3 dias
const MARGEM_MAX = 7;
const AMPLITUDE_REGULAR = 7; // diferenca entre o maior e o menor ciclo (criterio FIGO: ate 7-9 dias)

// Destaques so aparecem com dados suficientes e diferenca perceptivel
const MIN_REGISTROS_FASE = 3;
const MIN_REGISTROS_SINTOMA = 8;
const MIN_DIFERENCA = 0.5;
const MIN_MEDIA_DESTAQUE = 1;

export const SINTOMAS = ['inchaco', 'fomeCompulsao', 'humorIrritacao', 'qualidadeSono'] as const;
export type Sintoma = (typeof SINTOMAS)[number];
const FASES: Fase[] = ['MENSTRUAL', 'FOLICULAR', 'OVULATORIA', 'LUTEA'];

export type PerfilBase = { duracaoCiclo: number; duracaoSangramento: number; dataUltimaMenstruacao: Date };
export type HistoricoBase = { dataInicio: Date; duracaoDias: number | null; duracaoSangramento: number | null };
export type RegistroBase = { dataRegistro: Date } & Partial<Record<Sintoma, number | null>>;

const diasEntre = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DIA_MS);
const somarDias = (d: Date, n: number) => new Date(d.getTime() + n * DIA_MS);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const arred1 = (v: number) => Math.round(v * 10) / 10;
const cicloValido = (v: number | null | undefined): v is number => v != null && v >= 21 && v <= 45;

// ---------- 1. Variabilidade ----------

export function calcularVariabilidade(perfil: PerfilBase, historico: HistoricoBase[]) {
  const ciclos = [...historico]
    .sort((a, b) => b.dataInicio.getTime() - a.dataInicio.getTime())
    .map((h) => h.duracaoDias)
    .filter(cicloValido)
    .slice(0, MAX_CICLOS);

  const n = ciclos.length;
  const media = n ? ciclos.reduce((s, v) => s + v, 0) / n : null;
  // Desvio padrao amostral: com poucos ciclos nao subestima a variacao
  const desvio = n >= 2 ? Math.sqrt(ciclos.reduce((s, v) => s + (v - media!) ** 2, 0) / (n - 1)) : null;
  const menor = n ? Math.min(...ciclos) : null;
  const maior = n ? Math.max(...ciclos) : null;
  const amplitude = n ? maior! - menor! : null;

  const classificacao = n < 3 ? 'POUCOS_DADOS' : amplitude! <= AMPLITUDE_REGULAR ? 'REGULAR' : 'VARIAVEL';

  // A data prevista usa a mesma duracao do resto do app (perfil); a margem vem da variacao real.
  const margem = desvio == null ? MARGEM_PADRAO : Math.min(MARGEM_MAX, Math.max(1, Math.round(desvio)));
  const prevista = somarDias(perfil.dataUltimaMenstruacao, perfil.duracaoCiclo);

  return {
    ciclosConsiderados: n,
    duracaoMedia: media == null ? null : arred1(media),
    desvioPadrao: desvio == null ? null : arred1(desvio),
    menorCiclo: menor,
    maiorCiclo: maior,
    amplitude,
    classificacao,
    proximaMenstruacao: {
      prevista: iso(prevista),
      janelaInicio: iso(somarDias(prevista, -margem)),
      janelaFim: iso(somarDias(prevista, margem)),
      margemDias: margem,
    },
  };
}

// ---------- 2. Fase de uma data pelo historico real ----------

type Inicio = { data: Date; sangramento: number | null };

// Inicios conhecidos em ordem crescente (o historico + a ultima menstruacao do perfil).
export function listarInicios(perfil: PerfilBase, historico: HistoricoBase[]): Inicio[] {
  const mapa = new Map<number, Inicio>();
  for (const h of historico) mapa.set(h.dataInicio.getTime(), { data: h.dataInicio, sangramento: h.duracaoSangramento });
  const lmp = perfil.dataUltimaMenstruacao;
  if (!mapa.has(lmp.getTime())) mapa.set(lmp.getTime(), { data: lmp, sangramento: null });
  return [...mapa.values()].sort((a, b) => a.data.getTime() - b.data.getTime());
}

export function faseNaData(data: Date, perfil: PerfilBase, inicios: Inicio[]) {
  let i = -1;
  for (let k = 0; k < inicios.length && inicios[k].data.getTime() <= data.getTime(); k++) i = k;
  if (i < 0) return null; // antes da primeira menstruacao conhecida

  const inicio = inicios[i];
  const proximo = inicios[i + 1];
  // Ciclo ja fechado: tamanho real. Ciclo atual: media do perfil.
  const tamanho = proximo ? diasEntre(inicio.data, proximo.data) : perfil.duracaoCiclo;
  const diaCiclo = diasEntre(inicio.data, data) + 1;
  // Ciclo atual passou muito do previsto (atraso ou menstruacao nao registrada): fase incerta
  if (!proximo && diaCiclo > tamanho + 7) return null;

  const sangramento = inicio.sangramento ?? perfil.duracaoSangramento;
  return { diaCiclo, ...faseDoDia(Math.min(diaCiclo, tamanho), tamanho, sangramento) };
}

// ---------- 3. Sintomas por fase ----------

export function calcularSintomasPorFase(perfil: PerfilBase, historico: HistoricoBase[], registros: RegistroBase[]) {
  const inicios = listarInicios(perfil, historico);
  const soma: Record<Fase, Record<Sintoma, { total: number; n: number }>> = {} as any;
  const registrosPorFase: Record<Fase, number> = {} as any;
  for (const f of FASES) {
    registrosPorFase[f] = 0;
    soma[f] = {} as any;
    for (const s of SINTOMAS) soma[f][s] = { total: 0, n: 0 };
  }

  let considerados = 0;
  for (const r of registros) {
    const fase = faseNaData(r.dataRegistro, perfil, inicios)?.fase;
    if (!fase) continue;
    let temSintoma = false;
    for (const s of SINTOMAS) {
      const v = r[s];
      if (v == null) continue;
      soma[fase][s].total += Number(v);
      soma[fase][s].n++;
      temSintoma = true;
    }
    if (temSintoma) {
      registrosPorFase[fase]++;
      considerados++;
    }
  }

  const fases = FASES.map((f) => ({
    fase: f,
    nomeFase: NOME_FASE[f],
    registros: registrosPorFase[f],
    medias: Object.fromEntries(
      SINTOMAS.map((s) => [s, soma[f][s].n ? arred1(soma[f][s].total / soma[f][s].n) : null])
    ) as Record<Sintoma, number | null>,
  }));

  // Para cada sintoma: a fase em que ele e mais forte, se destoar das outras fases.
  const destaques: { sintoma: Sintoma; fase: Fase; nomeFase: string; media: number; mediaOutrasFases: number }[] = [];
  for (const s of SINTOMAS) {
    const totalN = FASES.reduce((acc, f) => acc + soma[f][s].n, 0);
    if (totalN < MIN_REGISTROS_SINTOMA) continue;

    let melhor: { fase: Fase; media: number } | null = null;
    for (const f of FASES) {
      const { total, n } = soma[f][s];
      if (n < MIN_REGISTROS_FASE) continue;
      const media = total / n;
      if (!melhor || media > melhor.media) melhor = { fase: f, media };
    }
    if (!melhor || melhor.media < MIN_MEDIA_DESTAQUE) continue;

    const outras = FASES.filter((f) => f !== melhor!.fase);
    const outrasN = outras.reduce((acc, f) => acc + soma[f][s].n, 0);
    if (outrasN === 0) continue;
    const mediaOutras = outras.reduce((acc, f) => acc + soma[f][s].total, 0) / outrasN;
    if (melhor.media - mediaOutras < MIN_DIFERENCA) continue;

    destaques.push({
      sintoma: s,
      fase: melhor.fase,
      nomeFase: NOME_FASE[melhor.fase],
      media: arred1(melhor.media),
      mediaOutrasFases: arred1(mediaOutras),
    });
  }
  destaques.sort((a, b) => b.media - b.mediaOutrasFases - (a.media - a.mediaOutrasFases));

  return { registrosConsiderados: considerados, periodoDias: JANELA_SINTOMAS_DIAS, fases, destaques };
}

// ---------- Service ----------

export class PadroesService {
  async obter(userId: string) {
    const perfil = await prisma.perfilCiclo.findUnique({ where: { userId } });
    if (!perfil) return null;

    const desde = new Date(Date.now() - JANELA_SINTOMAS_DIAS * DIA_MS);
    const [historico, registros] = await Promise.all([
      prisma.historicoMenstrual.findMany({ where: { userId }, orderBy: { dataInicio: 'desc' } }),
      prisma.registroDiario.findMany({
        where: { userId, dataRegistro: { gte: desde } },
        select: { dataRegistro: true, inchaco: true, fomeCompulsao: true, humorIrritacao: true, qualidadeSono: true },
      }),
    ]);

    return {
      variabilidade: calcularVariabilidade(perfil, historico),
      sintomasPorFase: calcularSintomasPorFase(perfil, historico, registros),
    };
  }
}
