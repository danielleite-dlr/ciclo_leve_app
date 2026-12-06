import { prisma } from '../config/database';
import { faseNaData, listarInicios } from './padroes.service';

// Sintomas extras do registro diario (marcar com um toque). As mesmas chaves estao no app.
export const SINTOMAS_EXTRAS = ['colica', 'dorCabeca', 'dorMamas', 'acne', 'enjoo', 'cansaco', 'libidoAlta', 'libidoBaixa'] as const;
export const MAX_NOTAS = 500;

/** Lista so com sintomas conhecidos, sem repetir; undefined se nao veio. */
export function limparSintomas(valor: unknown): string[] | undefined {
  if (!Array.isArray(valor)) return undefined;
  return [...new Set(valor.filter((v): v is string => (SINTOMAS_EXTRAS as readonly string[]).includes(v)))];
}

/** Texto aparado e limitado; '' vira null (apagou a anotacao); undefined se nao veio. */
export function limparNotas(valor: unknown): string | null | undefined {
  if (valor === undefined) return undefined;
  if (valor === null) return null;
  const texto = String(valor).trim().slice(0, MAX_NOTAS);
  return texto || null;
}

interface CriarRegistroDTO {
  dataRegistro?: string | Date;
  inchaco?: number;
  fomeCompulsao?: number;
  humorIrritacao?: number;
  qualidadeSono?: number;
  pesoKg?: number;
  temperaturaBasal?: number;
  notas?: string | null;
  sintomas?: string[];
}

export class RegistroService {
  async criarOuAtualizar(userId: string, dados: CriarRegistroDTO) {
    const dataRegistro = dados.dataRegistro ? new Date(dados.dataRegistro) : new Date();
    
    // Normalize date to start of day to avoid time issues
    dataRegistro.setHours(0, 0, 0, 0);

    const sintomas = limparSintomas(dados.sintomas);
    const notas = limparNotas(dados.notas);

    // Peso fora da faixa e ignorado (o mesmo limite do Perfil).
    const pesoNum = dados.pesoKg === null || dados.pesoKg === undefined ? NaN : Number(dados.pesoKg);
    const pesoKg = Number.isFinite(pesoNum) && pesoNum >= 20 && pesoNum <= 300 ? Math.round(pesoNum * 100) / 100 : undefined;

    // Fase da data do registro (e nao de hoje), pela menstruacao real registrada
    const perfil = await prisma.perfilCiclo.findUnique({ where: { userId } });
    const historico = perfil
      ? await prisma.historicoMenstrual.findMany({ where: { userId }, orderBy: { dataInicio: 'asc' } })
      : [];
    const faseAtual = perfil ? faseNaData(dataRegistro, perfil, listarInicios(perfil, historico)) : null;

    // Upsert logic
    const registro = await prisma.registroDiario.upsert({
      where: {
        userId_dataRegistro: {
          userId,
          dataRegistro
        }
      },
      update: {
        inchaco: dados.inchaco,
        fomeCompulsao: dados.fomeCompulsao,
        humorIrritacao: dados.humorIrritacao,
        qualidadeSono: dados.qualidadeSono,
        pesoKg,
        temperaturaBasal: dados.temperaturaBasal,
        notas,
        sintomasTags: sintomas,
        diaCiclo: faseAtual?.diaCiclo,
        faseCiclo: faseAtual?.fase
      },
      create: {
        userId,
        dataRegistro,
        inchaco: dados.inchaco,
        fomeCompulsao: dados.fomeCompulsao,
        humorIrritacao: dados.humorIrritacao,
        qualidadeSono: dados.qualidadeSono,
        pesoKg,
        temperaturaBasal: dados.temperaturaBasal,
        notas,
        sintomasTags: sintomas,
        diaCiclo: faseAtual?.diaCiclo,
        faseCiclo: faseAtual?.fase
      }
    });

    // O peso do Perfil e sempre o ultimo peso registrado: so atualiza se nao houver
    // registro com peso em data posterior (registro retroativo nao volta o peso).
    if (pesoKg !== undefined) {
      const posterior = await prisma.registroDiario.findFirst({
        where: { userId, dataRegistro: { gt: dataRegistro }, pesoKg: { not: null } },
        select: { id: true },
      });
      if (!posterior) await prisma.user.update({ where: { id: userId }, data: { pesoKg } });
    }

    return registro;
  }

  async listar(userId: string, limit = 30, page = 1) {
    const offset = (page - 1) * limit;
    
    const registros = await prisma.registroDiario.findMany({
      where: { userId },
      orderBy: { dataRegistro: 'desc' },
      take: limit,
      skip: offset
    });

    const total = await prisma.registroDiario.count({ where: { userId } });

    return {
      data: registros,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
}
