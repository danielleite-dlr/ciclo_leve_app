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

// ---------------------------------------------------------------- entregas
// O que o agente escreveu em marketing/saidas/ chega aqui pelo hook e vira cartao do
// quadro. Na pagina da para ler, copiar, aprovar, reprovar ou editar. A decisao fica
// guardada no banco ate o computador buscar em GET /divulgacao/decisoes e aplicar.

import { prisma } from '../config/database';

export type StatusEntrega = 'pendente' | 'aprovada' | 'reprovada' | 'alterada';

export const STATUS: StatusEntrega[] = ['pendente', 'aprovada', 'reprovada', 'alterada'];

const TAMANHO_ENTREGA = 80_000;

/** Primeira linha util do arquivo, sem marcacao, para o titulo do cartao. */
function tituloDoTexto(arquivo: string, texto: string) {
  const linha = texto.split('\n').map((l) => l.replace(/^#+\s*/, '').trim()).find(Boolean);
  return (linha || arquivo.split('/').pop() || arquivo).slice(0, 160);
}

/**
 * Pacote, kit ou links: arquivo que os agentes derivam de uma entrega JA aprovada
 * (marketing/pos-aprovacao.md). Nao pede decisao: entra direto em Aprovadas, marcado.
 */
export const ehDerivada = (arquivo: string) => /-(pacote|kit|links)-/.test(arquivo);

export const COMENTARIO_DERIVADA = 'Derivada: gerada depois da sua aprovação, não pede decisão.';

/** Chega do hook quando o agente escreve em marketing/saidas/. Conteudo novo volta a ser pendente. */
export async function registrarEntrega(e: { agente: string; arquivo: string; texto: string }) {
  const arquivo = e.arquivo.slice(0, 200);
  const derivada = ehDerivada(arquivo);
  const texto = comFimDeLinhaDoArquivo(e.texto).slice(0, TAMANHO_ENTREGA);
  const atual = await prisma.divulgacaoEntrega.findUnique({ where: { arquivo } });
  // Diferenca so de fim de linha nao e conteudo novo: um texto que voltou do navegador fica
  // gravado em CRLF, e comparar cru jogaria fora uma decisao ja tomada neste cartao.
  const mudou = !atual || comFimDeLinhaDoArquivo(atual.texto) !== texto;
  const dados = {
    // Agente vazio (hook sem `inicio` registrado): mantem o nome que o cartao ja tinha.
    agente: (e.agente.trim() || atual?.agente || 'agente').slice(0, 60),
    titulo: tituloDoTexto(arquivo, texto),
    texto,
    recebidaEm: new Date(),
    ...(mudou
      ? derivada
        ? { status: 'aprovada', comentario: COMENTARIO_DERIVADA, aplicada: true, decididaEm: new Date() }
        : { status: 'pendente', comentario: '', aplicada: true, decididaEm: null }
      : {}),
  };
  return prisma.divulgacaoEntrega.upsert({ where: { arquivo }, create: { arquivo, ...dados }, update: dados });
}

export const listarEntregas = (limite = 60) =>
  prisma.divulgacaoEntrega.findMany({ orderBy: { recebidaEm: 'desc' }, take: limite });

export const acharEntrega = (id: string) =>
  prisma.divulgacaoEntrega.findUnique({ where: { id } }).catch(() => null);

/**
 * Fim de linha do jeito que o arquivo e gravado no disco.
 *
 * O HTML manda toda `textarea` com CRLF, mesmo quando nada foi editado. Sem normalizar, todo
 * "aprovar" parecia uma edicao do Daniel e o /decisoes reescreveria o arquivo inteiro em CRLF.
 */
const comFimDeLinhaDoArquivo = (t: string) => t.replace(/\r\n/g, '\n');

/** Decisao tomada no painel. `texto` diferente = o Daniel editou. */
export async function decidir(id: string, dados: { status: StatusEntrega; comentario?: string; texto?: string }) {
  const atual = await acharEntrega(id);
  if (!atual) return null;
  const enviado = typeof dados.texto === 'string' ? comFimDeLinhaDoArquivo(dados.texto) : undefined;
  const texto =
    typeof enviado === 'string' && enviado.trim() && enviado !== atual.texto
      ? enviado.slice(0, TAMANHO_ENTREGA)
      : atual.texto;
  return prisma.divulgacaoEntrega.update({
    where: { id },
    data: {
      texto,
      status: dados.status,
      comentario: (dados.comentario ?? '').slice(0, 600),
      decididaEm: new Date(),
      aplicada: false,
    },
  });
}

/** O que o computador ainda nao aplicou: o comando /decisoes busca isso. */
export const decisoesPendentes = () =>
  prisma.divulgacaoEntrega.findMany({ where: { aplicada: false }, orderBy: { decididaEm: 'asc' } });

export const marcarAplicada = (id: string) =>
  prisma.divulgacaoEntrega.update({ where: { id }, data: { aplicada: true } }).catch(() => null);
