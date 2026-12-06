import { prisma } from '../config/database';
import { PerfilCiclo } from '@prisma/client';
import { grupoDoMetodo } from '../constants/conteudo-diario';
import { MenstruacaoService } from './menstruacao.service';

const DIA_MS = 24 * 60 * 60 * 1000;

interface AtualizarCicloDTO {
  modoCiclo: string;
  cicloRegular?: boolean;
  duracaoCiclo: number;
  duracaoSangramento: number;
  dataUltimaMenstruacao: Date | string;
  dataUltimaMenstruacaoEstimada?: boolean;
  objetivos?: string[];
}

export type Fase = 'MENSTRUAL' | 'FOLICULAR' | 'OVULATORIA' | 'LUTEA';

export const NOME_FASE: Record<Fase, string> = {
  MENSTRUAL: 'Menstruação',
  FOLICULAR: 'Fase Folicular',
  OVULATORIA: 'Fase Ovulatória',
  LUTEA: 'Fase Lútea',
};

// Quem nao ovula (anticoncepcional hormonal, menopausa, DIU hormonal) ve "Fase de Energia" no lugar de
// "Fase Ovulatoria". A fase interna continua OVULATORIA (conteudo, padroes e calendario usam ela).
export function nomeDaFase(fase: Fase, modoCiclo?: string | null) {
  if (fase === 'OVULATORIA' && grupoDoMetodo(modoCiclo) === 'SEM_OVULACAO') return 'Fase de Energia';
  return NOME_FASE[fase];
}

// Fase de um dia do ciclo (1-based). Ovulacao ~14 dias antes da proxima menstruacao; fase
// ovulatoria = janela fertil (5 dias antes ate 1 dia depois). Manter alinhado com mobile/services/cycle.ts.
export function faseDoDia(diaCiclo: number, duracaoCiclo: number, duracaoSangramento: number) {
  const diaOvulacao = duracaoCiclo - 14;
  let fase: Fase;
  if (diaCiclo <= duracaoSangramento) fase = 'MENSTRUAL';
  else if (diaCiclo < diaOvulacao - 5) fase = 'FOLICULAR';
  else if (diaCiclo <= diaOvulacao + 1) fase = 'OVULATORIA';
  else fase = 'LUTEA';
  return { fase, nomeFase: NOME_FASE[fase] };
}

export class CicloService {
  async getPerfil(userId: string) {
    const perfil = await prisma.perfilCiclo.findUnique({
      where: { userId },
    });
    
    // If no profile exists, return null or default structure
    // Handling this in controller usually, but here we just return the raw data
    return perfil;
  }

  async atualizarPerfil(userId: string, dados: AtualizarCicloDTO) {
    // Basic validation
    if (dados.duracaoCiclo < 21 || dados.duracaoCiclo > 45) {
      throw new Error('Duração do ciclo deve estar entre 21 e 45 dias');
    }
    // Objetivos contraditorios
    if (dados.objetivos?.includes('ENGRAVIDAR') && dados.objetivos?.includes('EVITAR_GRAVIDEZ')) {
      throw new Error('Escolha apenas um: "Engravidar" ou "Evitar engravidar"');
    }

    // App antigo nao manda o campo: trata como data lembrada (comportamento de antes).
    const estimada = dados.dataUltimaMenstruacaoEstimada === true;

    // Mudou a data da ultima menstruacao: corrige o registro dela no historico (uma fonte so).
    // Sem isso a data errada continuava no historico e a certa entrava como mais uma menstruacao.
    const novaData = new Date(dados.dataUltimaMenstruacao);
    const atual = await prisma.perfilCiclo.findUnique({ where: { userId } });
    if (atual && !estimada && novaData.getTime() !== atual.dataUltimaMenstruacao.getTime()) {
      const ultima = await prisma.historicoMenstrual.findFirst({ where: { userId }, orderBy: { dataInicio: 'desc' } });
      if (ultima && ultima.dataInicio.getTime() === atual.dataUltimaMenstruacao.getTime()) {
        // O fim anda junto (mesma duracao); se cair no futuro, ela ainda esta menstruada
        const delta = novaData.getTime() - ultima.dataInicio.getTime();
        const fimMovido = ultima.dataFim ? new Date(ultima.dataFim.getTime() + delta) : null;
        const dataFim = fimMovido && fimMovido.getTime() <= Date.now() + DIA_MS ? fimMovido : null;
        await new MenstruacaoService().editar(userId, ultima.id, { dataInicio: novaData, dataFim }, { manterFimEstimado: true });
      }
    }

    // Upsert perfil
    const perfil = await prisma.perfilCiclo.upsert({
      where: { userId },
      update: {
        modoCiclo: dados.modoCiclo,
        cicloRegular: dados.cicloRegular,
        duracaoCiclo: dados.duracaoCiclo,
        duracaoSangramento: dados.duracaoSangramento,
        dataUltimaMenstruacao: new Date(dados.dataUltimaMenstruacao),
        dataUltimaMenstruacaoEstimada: estimada,
        objetivos: dados.objetivos ? JSON.stringify(dados.objetivos) : undefined,
      },
      create: {
        userId,
        modoCiclo: dados.modoCiclo,
        cicloRegular: dados.cicloRegular,
        duracaoCiclo: dados.duracaoCiclo,
        duracaoSangramento: dados.duracaoSangramento,
        dataUltimaMenstruacao: new Date(dados.dataUltimaMenstruacao),
        dataUltimaMenstruacaoEstimada: estimada,
        objetivos: dados.objetivos ? JSON.stringify(dados.objetivos) : undefined,
      }
    });

    // A ultima menstruacao informada no cadastro/perfil e uma menstruacao real: sem nenhum
    // registro ainda, ela entra no historico (antes o Historico mostrava "0 registros").
    // Data estimada ("nao lembro") nao entra: e o dia do cadastro, nao uma menstruacao.
    const temHistorico = await prisma.historicoMenstrual.count({ where: { userId } });
    if (!temHistorico && !estimada) {
      await prisma.historicoMenstrual.create({
        data: { userId, dataInicio: perfil.dataUltimaMenstruacao, duracaoSangramento: perfil.duracaoSangramento },
      });
    }

    return perfil;
  }

  calcularFaseAtual(perfil: PerfilCiclo | null) {
    if (!perfil) return null;

    const hoje = new Date();
    // Normalize dates to ignore time component for accurate day diff
    const hojeStart = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    const ultimaMenstruacao = new Date(perfil.dataUltimaMenstruacao);
    const umStart = new Date(ultimaMenstruacao.getFullYear(), ultimaMenstruacao.getMonth(), ultimaMenstruacao.getDate());
    
    // Calculate difference in days
    const diffTime = Math.abs(hojeStart.getTime() - umStart.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // Calculate current day in cycle (1-based)
    const diaCiclo = (diffDays % perfil.duracaoCiclo) + 1;

    const { fase } = faseDoDia(diaCiclo, perfil.duracaoCiclo, perfil.duracaoSangramento);
    const nomeFase = nomeDaFase(fase, perfil.modoCiclo);

    const diasProximaMenstruacao = perfil.duracaoCiclo - diaCiclo + 1;

    // A partir de agora o cálculo de mensagens/notas é responsabilidade do RecommendationService.
    // Este método retorna apenas os dados "brutos" da fase atual.

    return { 
      fase, 
      nomeFase,
      diaCiclo, 
      diasProximaMenstruacao,
      dataProximaMenstruacao: new Date(hojeStart.setDate(hojeStart.getDate() + diasProximaMenstruacao)),
    };
  }
}
