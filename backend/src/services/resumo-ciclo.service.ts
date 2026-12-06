import { prisma } from '../config/database';
import { grupoDoMetodo } from '../constants/conteudo-diario';
import { calcularVariabilidade } from './padroes.service';

// Resumo do ciclo para as telas "Meu ciclo" e "Historico" da Home:
// ciclo atual (dia, inicio, previsao), ciclo anterior (duracao, datas) e a ultima menstruacao,
// com a classificacao "dentro / fora do esperado".
//
// Faixas: FIGO 2018 (Munro, Critchley e Fraser; Int J Gynaecol Obstet 2018;143(3):393-408):
// ciclo de 24 a 38 dias e sangramento de ate 8 dias. O app e so para maiores de idade,
// entao vale a faixa unica (sem a faixa de adolescentes).

const DIA_MS = 24 * 60 * 60 * 1000;
export const CICLO_MIN = 24;
export const CICLO_MAX = 38;
export const MENSTRUACAO_MAX = 8;

export type ClassificacaoCiclo = 'DENTRO' | 'CURTO' | 'LONGO';
export type ClassificacaoMenstruacao = 'DENTRO' | 'LONGA';

type PerfilResumo = {
  modoCiclo: string;
  duracaoCiclo: number;
  duracaoSangramento: number;
  dataUltimaMenstruacao: Date;
  dataUltimaMenstruacaoEstimada: boolean;
};

type HistoricoResumo = {
  id: string;
  dataInicio: Date;
  dataFim: Date | null;
  duracaoDias: number | null;
  duracaoSangramento: number | null;
  fimEstimado: boolean;
};

const diasEntre = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DIA_MS);
const somarDias = (d: Date, n: number) => new Date(d.getTime() + n * DIA_MS);
const iso = (d: Date) => d.toISOString().slice(0, 10);

export function classificarCiclo(dias: number): ClassificacaoCiclo {
  if (dias < CICLO_MIN) return 'CURTO';
  if (dias > CICLO_MAX) return 'LONGO';
  return 'DENTRO';
}

export function classificarMenstruacao(dias: number): ClassificacaoMenstruacao {
  return dias > MENSTRUACAO_MAX ? 'LONGA' : 'DENTRO';
}

// Menstruacao de um registro do historico; null se ainda nao tem fim (em andamento).
// A duracao vem das datas: duracaoSangramento pode estar preenchida com a media antes de acabar.
function menstruacaoDe(h: HistoricoResumo, classifica: boolean) {
  if (!h.dataFim) return null;
  const dias = diasEntre(h.dataInicio, h.dataFim) + 1;
  if (dias < 1) return null;
  return {
    id: h.id,
    inicio: iso(h.dataInicio),
    fim: iso(h.dataFim),
    dias,
    // Fim assumido pelo app: mostra a duracao, mas nao classifica (ela nao informou)
    estimada: h.fimEstimado,
    classificacao: classifica && !h.fimEstimado ? classificarMenstruacao(dias) : null,
  };
}

export function calcularResumoCiclo(perfil: PerfilResumo, historico: HistoricoResumo[], hoje: Date) {
  // Sem ovulacao (anticoncepcional, DIU hormonal, menopausa) o sangramento nao e de ciclo natural:
  // mostra as duracoes sem classificar.
  const classifica = grupoDoMetodo(perfil.modoCiclo) !== 'SEM_OVULACAO';
  const ordenado = [...historico].sort((a, b) => b.dataInicio.getTime() - a.dataInicio.getTime());

  // Ciclo atual: comeca na ultima menstruacao do perfil (sempre igual ao inicio mais recente do historico)
  const inicioAtual = perfil.dataUltimaMenstruacao;
  const diaAtual = diasEntre(inicioAtual, hoje) + 1;
  const atualNoHistorico = ordenado.find((h) => h.dataInicio.getTime() === inicioAtual.getTime()) ?? null;
  const previsao = calcularVariabilidade(perfil, historico).proximaMenstruacao;

  const cicloAtual =
    diaAtual >= 1
      ? {
          inicio: iso(inicioAtual),
          dia: diaAtual,
          // Registro do historico deste ciclo (para editar inicio/fim); null se a data e so do perfil
          registroId: atualNoHistorico?.id ?? null,
          // "Nao lembro" no cadastro: o inicio e o dia do cadastro, nao uma data real
          inicioEstimado: perfil.dataUltimaMenstruacaoEstimada,
          menstruacao: atualNoHistorico ? menstruacaoDe(atualNoHistorico, classifica) : null,
          proximaMenstruacao: previsao,
        }
      : null;

  // Ciclo anterior: o mais recente ja fechado (tem a duracao ate o inicio seguinte)
  const fechado = ordenado.find((h) => h.duracaoDias != null && h.dataInicio.getTime() < inicioAtual.getTime()) ?? null;
  const cicloAnterior = fechado
    ? {
        registroId: fechado.id,
        inicio: iso(fechado.dataInicio),
        fim: iso(somarDias(fechado.dataInicio, fechado.duracaoDias! - 1)),
        dias: fechado.duracaoDias!,
        classificacao: classifica ? classificarCiclo(fechado.duracaoDias!) : null,
        menstruacao: menstruacaoDe(fechado, classifica),
      }
    : null;

  // Ultima menstruacao que ja terminou: a do ciclo atual (se acabou) ou a do anterior
  const ultimaMenstruacao = cicloAtual?.menstruacao ?? cicloAnterior?.menstruacao ?? null;

  return {
    classifica,
    faixas: { cicloMin: CICLO_MIN, cicloMax: CICLO_MAX, menstruacaoMax: MENSTRUACAO_MAX },
    cicloAtual,
    cicloAnterior,
    ultimaMenstruacao,
  };
}

export class ResumoCicloService {
  async obter(userId: string, hoje: Date) {
    const perfil = await prisma.perfilCiclo.findUnique({ where: { userId } });
    if (!perfil) return null;
    const historico = await prisma.historicoMenstrual.findMany({
      where: { userId },
      orderBy: { dataInicio: 'desc' },
      take: 12,
    });
    return calcularResumoCiclo(perfil, historico, hoje);
  }
}
