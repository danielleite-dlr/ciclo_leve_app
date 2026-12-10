import { timingSafeEqual } from 'crypto';

// Atividade dos agentes de divulgacao (Claude Code). O hook local manda um evento quando
// um agente comeca e quando termina; esta lista fica na memoria do processo e zera quando
// a API reinicia. Nao guarda nada de usuaria: so nome do agente, tipo e descricao da tarefa.

export type TipoEvento = 'inicio' | 'fim' | 'entrega';

export interface EventoAgente {
  agente: string;
  tipo: TipoEvento;
  tarefa: string;
  em: Date;
}

const LIMITE = 300;
const MINUTOS_TRAVADO = 15;
const eventos: EventoAgente[] = [];

/** Envio de atividade so funciona com DIVULGACAO_TOKEN no .env do servidor. */
export const ingestaoLigada = () => Boolean(process.env.DIVULGACAO_TOKEN);

export function tokenValido(recebido: unknown): boolean {
  const esperado = process.env.DIVULGACAO_TOKEN;
  if (!esperado || typeof recebido !== 'string' || recebido.length !== esperado.length) return false;
  return timingSafeEqual(Buffer.from(recebido), Buffer.from(esperado));
}

export function registrar(e: { agente: string; tipo: TipoEvento; tarefa?: string }) {
  eventos.push({
    agente: e.agente.slice(0, 60),
    tipo: e.tipo,
    tarefa: (e.tarefa ?? '').slice(0, 160),
    em: new Date(),
  });
  if (eventos.length > LIMITE) eventos.splice(0, eventos.length - LIMITE);
}

export const ultimos = (quantos = 40): EventoAgente[] => eventos.slice(-quantos).reverse();

export const total = () => eventos.length;

/** Agentes cujo ultimo evento foi "inicio": ainda trabalhando (ou a sessao caiu). */
export function trabalhando(): Array<EventoAgente & { minutos: number; travado: boolean }> {
  const ultimoPorAgente = new Map<string, EventoAgente>();
  for (const e of eventos) if (e.tipo !== 'entrega') ultimoPorAgente.set(e.agente, e);
  return [...ultimoPorAgente.values()]
    .filter((e) => e.tipo === 'inicio')
    .map((e) => {
      const minutos = Math.floor((Date.now() - e.em.getTime()) / 60000);
      return { ...e, minutos, travado: minutos >= MINUTOS_TRAVADO };
    })
    .sort((a, b) => b.em.getTime() - a.em.getTime());
}

export const ultimoEvento = (): EventoAgente | undefined => eventos[eventos.length - 1];
