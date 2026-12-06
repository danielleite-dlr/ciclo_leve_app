import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { parseDateOnly } from '@/services/cycle';

// Resposta de GET /menstruacao/resumo (backend/src/services/resumo-ciclo.service.ts)
export type ClassificacaoCiclo = 'DENTRO' | 'CURTO' | 'LONGO';
export type ClassificacaoMenstruacao = 'DENTRO' | 'LONGA';

export type MenstruacaoResumo = {
  id: string;
  inicio: string;
  fim: string;
  dias: number;
  estimada: boolean;
  classificacao: ClassificacaoMenstruacao | null;
};

export type ResumoCiclo = {
  classifica: boolean;
  faixas: { cicloMin: number; cicloMax: number; menstruacaoMax: number };
  cicloAtual: {
    inicio: string;
    dia: number;
    registroId: string | null;
    inicioEstimado: boolean;
    menstruacao: MenstruacaoResumo | null;
    proximaMenstruacao: { prevista: string; janelaInicio: string; janelaFim: string; margemDias: number };
  } | null;
  cicloAnterior: {
    registroId: string;
    inicio: string;
    fim: string;
    dias: number;
    classificacao: ClassificacaoCiclo | null;
    menstruacao: MenstruacaoResumo | null;
  } | null;
  ultimaMenstruacao: MenstruacaoResumo | null;
};

/** "8 de nov." */
export const diaMes = (iso: string) => format(parseDateOnly(iso), "d 'de' MMM", { locale: ptBR });
/** "8 de nov. – 20 de nov." */
export const periodo = (inicio: string, fim: string) => `${diaMes(inicio)} – ${diaMes(fim)}`;
export const dias = (n: number) => `${n} ${n === 1 ? 'dia' : 'dias'}`;

/** Rotulo do selo; null quando nao classifica. */
export function rotulo(c: ClassificacaoCiclo | ClassificacaoMenstruacao | null) {
  if (!c) return null;
  return c === 'DENTRO' ? 'Dentro do esperado' : 'Fora do esperado';
}

export function textoCiclo(c: ClassificacaoCiclo | null, f: ResumoCiclo['faixas']) {
  if (c === 'CURTO') return `Este ciclo foi mais curto que o esperado (menos de ${f.cicloMin} dias).`;
  if (c === 'LONGO') return `Este ciclo foi mais longo que o esperado (mais de ${f.cicloMax} dias).`;
  if (c === 'DENTRO') return `Este ciclo ficou dentro do esperado (${f.cicloMin} a ${f.cicloMax} dias).`;
  return null;
}

export function textoMenstruacao(m: MenstruacaoResumo, f: ResumoCiclo['faixas']) {
  if (m.estimada) return 'Você não marcou o fim desta menstruação, então usamos a sua duração média.';
  if (m.classificacao === 'LONGA') return `Esta menstruação durou mais que o esperado (mais de ${f.menstruacaoMax} dias).`;
  if (m.classificacao === 'DENTRO') return `Esta menstruação teve duração dentro do esperado (até ${f.menstruacaoMax} dias).`;
  return null;
}

// Por que nao classifica para quem usa metodo hormonal ou esta na menopausa
export const NOTA_SEM_CLASSIFICACAO =
  'Com anticoncepcional hormonal, DIU hormonal ou na menopausa, o sangramento não segue o ciclo natural. Por isso mostramos só as durações, sem comparar com a faixa esperada.';
