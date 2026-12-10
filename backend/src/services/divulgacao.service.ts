import { timingSafeEqual } from 'crypto';

// Atividade dos agentes de divulgacao (Claude Code). O hook local manda:
//   inicio / fim      quando um agente comeca e termina
//   passo             a cada ferramenta que ele usa enquanto trabalha (batimento)
//   relatorio         o texto que o agente devolveu no fim (o output)
//   entrega           marcacao manual de entrega
// Tudo fica na memoria do processo e zera quando a API reinicia. Nao guarda nada de usuaria.

export type TipoEvento = 'inicio' | 'fim' | 'entrega' | 'passo' | 'relatorio';

export interface EventoAgente {
  agente: string;
  tipo: Exclude<TipoEvento, 'passo' | 'relatorio'>;
  tarefa: string;
  em: Date;
}

export interface Passo {
  agente: string;
  texto: string;
  em: Date;
}

export interface Relatorio {
  agente: string;
  texto: string;
  em: Date;
}

const LIMITE_EVENTOS = 300;
const LIMITE_RELATORIOS = 10;
const TAMANHO_RELATORIO = 6000;
const MINUTOS_TRAVADO = 15;
const MINUTOS_SEM_SINAL = 3;

const eventos: EventoAgente[] = [];
const passos = new Map<string, Passo>();
const relatorios: Relatorio[] = [];

/** Envio de atividade so funciona com DIVULGACAO_TOKEN no .env do servidor. */
export const ingestaoLigada = () => Boolean(process.env.DIVULGACAO_TOKEN);

export function tokenValido(recebido: unknown): boolean {
  const esperado = process.env.DIVULGACAO_TOKEN;
  if (!esperado || typeof recebido !== 'string' || recebido.length !== esperado.length) return false;
  return timingSafeEqual(Buffer.from(recebido), Buffer.from(esperado));
}

export function registrar(e: { agente: string; tipo: TipoEvento; tarefa?: string }) {
  const agente = e.agente.slice(0, 60);
  const texto = (e.tarefa ?? '').trim();

  if (e.tipo === 'passo') {
    passos.set(agente, { agente, texto: texto.slice(0, 160), em: new Date() });
    return;
  }
  if (e.tipo === 'relatorio') {
    relatorios.push({ agente, texto: texto.slice(0, TAMANHO_RELATORIO), em: new Date() });
    if (relatorios.length > LIMITE_RELATORIOS) relatorios.splice(0, relatorios.length - LIMITE_RELATORIOS);
    return;
  }
  if (e.tipo === 'inicio') passos.delete(agente);
  eventos.push({ agente, tipo: e.tipo, tarefa: texto.slice(0, 160), em: new Date() });
  if (eventos.length > LIMITE_EVENTOS) eventos.splice(0, eventos.length - LIMITE_EVENTOS);
}

export const ultimos = (quantos = 40): EventoAgente[] => eventos.slice(-quantos).reverse();

export const ultimosRelatorios = (): Relatorio[] => [...relatorios].reverse();

export const ultimoEvento = (): EventoAgente | undefined => eventos[eventos.length - 1];

export interface AgenteAtivo extends EventoAgente {
  minutos: number;
  travado: boolean;
  passo?: string;
  passoMinutos?: number;
  semSinal: boolean;
}

/** Agentes cujo ultimo evento foi "inicio": ainda trabalhando (ou a sessao caiu). */
export function trabalhando(): AgenteAtivo[] {
  const ultimoPorAgente = new Map<string, EventoAgente>();
  for (const e of eventos) ultimoPorAgente.set(e.agente, e);
  return [...ultimoPorAgente.values()]
    .filter((e) => e.tipo === 'inicio')
    .map((e) => {
      const minutos = Math.floor((Date.now() - e.em.getTime()) / 60000);
      const p = passos.get(e.agente);
      const passoMinutos = p ? Math.floor((Date.now() - p.em.getTime()) / 60000) : undefined;
      const semSinal = (passoMinutos ?? minutos) >= MINUTOS_SEM_SINAL;
      return { ...e, minutos, travado: minutos >= MINUTOS_TRAVADO, passo: p?.texto, passoMinutos, semSinal };
    })
    .sort((a, b) => b.em.getTime() - a.em.getTime());
}
