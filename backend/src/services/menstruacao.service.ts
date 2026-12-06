import { prisma } from '../config/database';

// Registro real de menstruacao (inicio/fim). Cada novo inicio atualiza a data da ultima
// menstruacao do perfil e recalcula as medias de ciclo/sangramento a partir do historico,
// deixando as previsoes (fase, periodo fertil, calendario) cada vez mais precisas.

const DIA_MS = 24 * 60 * 60 * 1000;
const MAX_HISTORICO_MEDIA = 6;

export class MenstruacaoError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

// O app envia a data local da usuaria (yyyy-MM-dd); gravamos como meia-noite UTC (coluna @db.Date).
export function parseData(valor: unknown, campo = 'data'): Date {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    throw new MenstruacaoError(`Campo "${campo}" deve estar no formato AAAA-MM-DD`);
  }
  const d = new Date(`${valor}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) throw new MenstruacaoError(`Campo "${campo}" inválido`);
  // Tolerancia de 1 dia por causa do fuso (a data local pode estar "a frente" do UTC do servidor)
  if (d.getTime() > Date.now() + DIA_MS) throw new MenstruacaoError('A data não pode ser no futuro');
  return d;
}

const diasEntre = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DIA_MS);
const somarDias = (d: Date, n: number) => new Date(d.getTime() + n * DIA_MS);
const MIN_ENTRE_INICIOS = 10;
const MAX_SANGRAMENTO = 15;
const ddmm = (d: Date) => `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;

/**
 * Confere as datas de uma menstruacao contra as outras ja registradas.
 * Retorna a mensagem de erro para a usuaria, ou null se esta tudo certo.
 */
export function validarDatas(inicio: Date, fim: Date | null, outrosInicios: Date[]): string | null {
  if (fim) {
    if (fim.getTime() < inicio.getTime()) return 'O fim não pode ser antes do início.';
    if (diasEntre(inicio, fim) + 1 > MAX_SANGRAMENTO) {
      return 'Sangramento acima de 15 dias: confira as datas ou procure orientação médica.';
    }
  }
  const mesmo = outrosInicios.find((o) => o.getTime() === inicio.getTime());
  if (mesmo) return `Já existe uma menstruação começando em ${ddmm(mesmo)}.`;

  const antes = outrosInicios.filter((o) => o.getTime() < inicio.getTime()).sort((a, b) => b.getTime() - a.getTime())[0];
  const depois = outrosInicios.filter((o) => o.getTime() > inicio.getTime()).sort((a, b) => a.getTime() - b.getTime())[0];
  if (antes && diasEntre(antes, inicio) < MIN_ENTRE_INICIOS) {
    return `Fica a menos de ${MIN_ENTRE_INICIOS} dias da menstruação que começou em ${ddmm(antes)}. Se for a mesma, corrija aquela.`;
  }
  if (depois && diasEntre(inicio, depois) < MIN_ENTRE_INICIOS) {
    return `Fica a menos de ${MIN_ENTRE_INICIOS} dias da menstruação que começou em ${ddmm(depois)}. Se for a mesma, corrija aquela.`;
  }
  if (depois && fim && fim.getTime() >= depois.getTime()) {
    return `O fim precisa ser antes da menstruação seguinte, que começou em ${ddmm(depois)}.`;
  }
  return null;
}
const media = (valores: number[]) => Math.round(valores.reduce((s, v) => s + v, 0) / valores.length);

export class MenstruacaoService {
  async status(userId: string, hoje?: Date) {
    const historico = await prisma.historicoMenstrual.findMany({
      where: { userId },
      orderBy: { dataInicio: 'desc' },
      take: 12,
    });
    const atual = historico[0] ?? null;
    const ref = hoje ?? new Date();
    // "Em andamento": ultimo registro sem fim, iniciado ha menos de 10 dias
    const emAndamento = !!atual && !atual.dataFim && diasEntre(atual.dataInicio, ref) < 10;
    return { emAndamento, atual, historico };
  }

  // fim: opcional, para registrar uma menstruacao anterior ja completa.
  async registrarInicio(userId: string, data: Date, fim?: Date | null) {
    const perfil = await prisma.perfilCiclo.findUnique({ where: { userId } });
    if (!perfil) throw new MenstruacaoError('Complete os dados do seu ciclo antes de registrar a menstruação');

    let historico = await prisma.historicoMenstrual.findMany({ where: { userId }, orderBy: { dataInicio: 'desc' } });

    if (historico.some((h) => h.dataInicio.getTime() === data.getTime())) {
      throw new MenstruacaoError('Essa menstruação já foi registrada', 409);
    }

    // A data informada no onboarding/perfil tambem e uma menstruacao real: entra no historico
    // (assim registrar uma data antiga nao faz a "ultima menstruacao" voltar no tempo).
    // Data estimada ("nao lembro" no cadastro) nao e menstruacao real e fica de fora.
    const lmp = perfil.dataUltimaMenstruacao;
    if (!perfil.dataUltimaMenstruacaoEstimada && lmp.getTime() !== data.getTime() && !historico.some((h) => h.dataInicio.getTime() === lmp.getTime())) {
      await prisma.historicoMenstrual.create({
        data: { userId, dataInicio: lmp, duracaoSangramento: perfil.duracaoSangramento },
      });
      historico = await prisma.historicoMenstrual.findMany({ where: { userId }, orderBy: { dataInicio: 'desc' } });
    }

    // Se ja existe um inicio depois desta data (registro retroativo), ela tambem precisa de distancia minima.
    const proximo = [...historico].reverse().find((h) => h.dataInicio.getTime() > data.getTime());
    if (proximo && diasEntre(data, proximo.dataInicio) < 10) {
      throw new MenstruacaoError('Já existe uma menstruação registrada poucos dias depois dessa data.');
    }

    // Fecha o ciclo anterior (o mais recente antes desta data): duracaoDias = tamanho do ciclo.
    const anterior = historico.find((h) => h.dataInicio.getTime() < data.getTime());
    if (anterior) {
      const tamanhoCiclo = diasEntre(anterior.dataInicio, data);
      if (tamanhoCiclo < 10) {
        throw new MenstruacaoError(
          'Já existe uma menstruação registrada há poucos dias. Se ela continua, registre o fim quando acabar.'
        );
      }
      await prisma.historicoMenstrual.update({
        where: { id: anterior.id },
        data: {
          duracaoDias: tamanhoCiclo,
          // Se o fim nao foi informado, assume a duracao media do sangramento
          ...(anterior.dataFim
            ? {}
            : {
                dataFim: new Date(anterior.dataInicio.getTime() + (perfil.duracaoSangramento - 1) * DIA_MS),
                duracaoSangramento: anterior.duracaoSangramento ?? perfil.duracaoSangramento,
                fimEstimado: true,
              }),
        },
      });
    }

    if (fim) {
      const erro = validarDatas(data, fim, historico.map((h) => h.dataInicio));
      if (erro) throw new MenstruacaoError(erro);
    }
    // Registro retroativo sem fim informado: assume a duracao media (fica marcada como estimada)
    const fimFinal = fim ?? (proximo ? somarDias(data, perfil.duracaoSangramento - 1) : null);

    const registro = await prisma.historicoMenstrual.create({
      data: {
        userId,
        dataInicio: data,
        // Registro retroativo: o tamanho deste ciclo ja e conhecido
        ...(proximo ? { duracaoDias: diasEntre(data, proximo.dataInicio) } : {}),
        ...(fimFinal
          ? { dataFim: fimFinal, duracaoSangramento: diasEntre(data, fimFinal) + 1, fimEstimado: !fim }
          : {}),
      },
    });
    const ciclo = await this.recalcularPerfil(userId);
    return { registro, ciclo };
  }

  async registrarFim(userId: string, data: Date) {
    const atual = await prisma.historicoMenstrual.findFirst({ where: { userId }, orderBy: { dataInicio: 'desc' } });
    if (!atual) throw new MenstruacaoError('Nenhuma menstruação registrada para encerrar');

    const dias = diasEntre(atual.dataInicio, data) + 1;
    if (dias < 1) throw new MenstruacaoError('O fim não pode ser antes do início');
    if (dias > 15) throw new MenstruacaoError('Sangramento acima de 15 dias: confira as datas ou procure orientação médica');

    const registro = await prisma.historicoMenstrual.update({
      where: { id: atual.id },
      data: { dataFim: data, duracaoSangramento: dias, fimEstimado: false },
    });
    const ciclo = await this.recalcularPerfil(userId);
    return { registro, ciclo };
  }

  /**
   * Corrige inicio e/ou fim de uma menstruacao registrada.
   * dataFim: undefined mantem o fim; null tira o fim (so a mais recente fica "em andamento";
   * uma anterior sem fim informado assume a duracao media, marcada como estimada).
   * manterFimEstimado: usado ao mover a data pelo perfil, que desloca o fim junto sem confirma-lo.
   */
  async editar(
    userId: string,
    id: string,
    mudanca: { dataInicio?: Date; dataFim?: Date | null },
    opcoes: { manterFimEstimado?: boolean } = {}
  ) {
    const item = await prisma.historicoMenstrual.findFirst({ where: { id, userId } });
    if (!item) throw new MenstruacaoError('Registro não encontrado', 404);
    const perfil = await prisma.perfilCiclo.findUnique({ where: { userId } });
    const outros = await prisma.historicoMenstrual.findMany({ where: { userId, id: { not: id } }, select: { dataInicio: true } });

    const inicio = mudanca.dataInicio ?? item.dataInicio;
    let fim = mudanca.dataFim === undefined ? item.dataFim : mudanca.dataFim;
    let fimEstimado = mudanca.dataFim === undefined || opcoes.manterFimEstimado ? item.fimEstimado : false;

    const erro = validarDatas(inicio, fim, outros.map((o) => o.dataInicio));
    if (erro) throw new MenstruacaoError(erro);

    const temPosterior = outros.some((o) => o.dataInicio.getTime() > inicio.getTime());
    if (!fim && temPosterior) {
      fim = somarDias(inicio, (perfil?.duracaoSangramento ?? 5) - 1);
      fimEstimado = true;
    }

    const registro = await prisma.historicoMenstrual.update({
      where: { id },
      data: {
        dataInicio: inicio,
        dataFim: fim,
        duracaoSangramento: fim ? diasEntre(inicio, fim) + 1 : null,
        fimEstimado: fim ? fimEstimado : false,
      },
    });
    await this.recalcularCiclos(userId);
    const ciclo = await this.recalcularPerfil(userId);
    return { registro, ciclo };
  }

  // Tamanho de cada ciclo = distancia ate o proximo inicio (o mais recente fica em aberto).
  private async recalcularCiclos(userId: string) {
    const lista = await prisma.historicoMenstrual.findMany({ where: { userId }, orderBy: { dataInicio: 'asc' } });
    for (let i = 0; i < lista.length; i++) {
      const proximo = lista[i + 1];
      const tamanho = proximo ? diasEntre(lista[i].dataInicio, proximo.dataInicio) : null;
      if (lista[i].duracaoDias !== tamanho) {
        await prisma.historicoMenstrual.update({ where: { id: lista[i].id }, data: { duracaoDias: tamanho } });
      }
    }
  }

  async desfazer(userId: string, id: string) {
    const item = await prisma.historicoMenstrual.findFirst({ where: { id, userId } });
    if (!item) throw new MenstruacaoError('Registro não encontrado', 404);
    await prisma.historicoMenstrual.delete({ where: { id } });

    // O ciclo anterior passa a ir ate o proximo inicio (ou fica em aberto se era o ultimo)
    const anterior = await prisma.historicoMenstrual.findFirst({
      where: { userId, dataInicio: { lt: item.dataInicio } },
      orderBy: { dataInicio: 'desc' },
    });
    const proximo = await prisma.historicoMenstrual.findFirst({
      where: { userId, dataInicio: { gt: item.dataInicio } },
      orderBy: { dataInicio: 'asc' },
    });
    if (anterior) {
      await prisma.historicoMenstrual.update({
        where: { id: anterior.id },
        data: { duracaoDias: proximo ? diasEntre(anterior.dataInicio, proximo.dataInicio) : null },
      });
    }

    const ciclo = await this.recalcularPerfil(userId);
    return { ciclo };
  }

  // Ultima menstruacao = inicio mais recente; medias com os ultimos ciclos validos.
  private async recalcularPerfil(userId: string) {
    const historico = await prisma.historicoMenstrual.findMany({ where: { userId }, orderBy: { dataInicio: 'desc' } });
    if (historico.length === 0) return prisma.perfilCiclo.findUnique({ where: { userId } });

    const ciclos = historico
      .map((h) => h.duracaoDias)
      .filter((v): v is number => v != null && v >= 21 && v <= 45)
      .slice(0, MAX_HISTORICO_MEDIA);
    const sangramentos = historico
      .map((h) => h.duracaoSangramento)
      .filter((v): v is number => v != null && v >= 1 && v <= 10)
      .slice(0, MAX_HISTORICO_MEDIA);

    return prisma.perfilCiclo.update({
      where: { userId },
      data: {
        dataUltimaMenstruacao: historico[0].dataInicio,
        dataUltimaMenstruacaoEstimada: false,
        ...(ciclos.length > 0 ? { duracaoCiclo: media(ciclos) } : {}),
        ...(sangramentos.length > 0 ? { duracaoSangramento: media(sangramentos) } : {}),
      },
    });
  }
}
