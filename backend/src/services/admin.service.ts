import { addDays } from 'date-fns';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';
import { assinaturaService, cortesiaAtiva } from './assinatura.service';
import { esquecerBloqueio } from './bloqueio-conta.service';
import { cortesiaAtivaWhere } from './painel.service';

// Acoes do painel admin sobre as contas. Toda alteracao grava uma linha em admin_acoes
// (quem fez, o que, em quem e quando) na mesma transacao.
// Nunca expoe dados de saude: so conta, plano, pagamentos e status dos consentimentos.

export const DIAS_CORTESIA = [7, 30, 90, 365, 0] as const; // 0 = sem prazo
export const FILTROS = ['todas', 'premium', 'cortesia', 'free', 'bloqueadas', 'excluidas'] as const;
export type Filtro = (typeof FILTROS)[number];
export const POR_PAGINA = 50;

export class AdminErro extends Error {}

const motivoLimpo = (m: unknown) => {
  const s = String(m ?? '').trim().slice(0, 200);
  return s || null;
};

function filtroWhere(filtro: Filtro, agora: Date): Prisma.UserWhereInput {
  const lojaAtiva: Prisma.UserWhereInput = {
    plano: { not: 'FREE' },
    OR: [{ planoExpiraEm: null }, { planoExpiraEm: { gt: agora } }],
  };
  switch (filtro) {
    case 'premium':
      return { deletedAt: null, OR: [lojaAtiva, cortesiaAtivaWhere(agora)] };
    case 'cortesia':
      return { deletedAt: null, ...cortesiaAtivaWhere(agora) };
    case 'free':
      return { deletedAt: null, NOT: [lojaAtiva, cortesiaAtivaWhere(agora)] };
    case 'bloqueadas':
      return { bloqueadoEm: { not: null } };
    case 'excluidas':
      return { deletedAt: { not: null } };
    default:
      return {};
  }
}

export async function listarUsuarias(opts: { busca?: string; filtro?: string; pagina?: number }, agora = new Date()) {
  const filtro: Filtro = (FILTROS as readonly string[]).includes(opts.filtro ?? '') ? (opts.filtro as Filtro) : 'todas';
  const busca = (opts.busca ?? '').trim().slice(0, 100);
  const pagina = Math.max(1, Math.floor(Number(opts.pagina) || 1));

  const where: Prisma.UserWhereInput = {
    AND: [
      filtroWhere(filtro, agora),
      busca
        ? {
            OR: [
              { email: { contains: busca, mode: 'insensitive' } },
              { nomeCompleto: { contains: busca, mode: 'insensitive' } },
            ],
          }
        : {},
    ],
  };

  const [total, itens] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (pagina - 1) * POR_PAGINA,
      take: POR_PAGINA,
      select: {
        id: true, email: true, nomeCompleto: true, createdAt: true, ultimoAcesso: true, emailVerificado: true,
        plano: true, planoExpiraEm: true, planoEmTeste: true, cortesia: true, cortesiaAte: true,
        bloqueadoEm: true, deletedAt: true,
      },
    }),
  ]);

  return { itens, total, pagina, paginas: Math.max(1, Math.ceil(total / POR_PAGINA)), busca, filtro };
}

export async function detalheUsuaria(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true, email: true, nomeCompleto: true, createdAt: true, updatedAt: true, deletedAt: true,
      ultimoLogin: true, ultimoAcesso: true, emailVerificado: true,
      plano: true, planoExpiraEm: true, planoEmTeste: true, trialUsado: true,
      cortesia: true, cortesiaAte: true, cortesiaMotivo: true,
      bloqueadoEm: true, bloqueioMotivo: true,
      origemFonte: true, origemMeio: true, origemCampanha: true, origemConteudo: true,
      consentimentoLgpd: true, consentimentoData: true,
      consentimentoSaudeSexual: true, consentimentoSaudeSexualData: true,
      perfilCiclo: { select: { id: true } },
      _count: { select: { registrosDiarios: true, historicoMenstrual: true } },
    },
  });
  if (!user) return null;

  const [pagamentos, acoes, ultimoRegistro] = await Promise.all([
    prisma.pagamentos.findMany({ where: { userId: id }, orderBy: { createdAt: 'desc' }, take: 20 }),
    prisma.adminAcao.findMany({ where: { userId: id }, orderBy: { createdAt: 'desc' }, take: 50 }),
    prisma.registroDiario.findFirst({ where: { userId: id }, orderBy: { createdAt: 'desc' }, select: { createdAt: true } }),
  ]);

  return { ...user, cortesiaAtiva: cortesiaAtiva(user), pagamentos, acoes, ultimoRegistroEm: ultimoRegistro?.createdAt ?? null };
}

export function listarAcoes(limite = 100) {
  return prisma.adminAcao.findMany({
    orderBy: { createdAt: 'desc' },
    take: limite,
    include: { user: { select: { email: true } } },
  });
}

async function exigirConta(id: string) {
  const u = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!u) throw new AdminErro('Conta não encontrada.');
}

/** Altera a conta e grava a auditoria juntas: ou as duas acontecem, ou nenhuma. */
async function alterar(admin: string, userId: string, acao: string, data: Prisma.UserUpdateInput, detalhes?: Prisma.InputJsonObject) {
  await exigirConta(userId);
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data }),
    prisma.adminAcao.create({ data: { admin, userId, acao, detalhes } }),
  ]);
}

/** Premium cortesia por N dias a partir de agora (0 = sem prazo). Substitui uma cortesia anterior. */
export async function darCortesia(admin: string, userId: string, dias: number, motivo: unknown, agora = new Date()) {
  if (!(DIAS_CORTESIA as readonly number[]).includes(dias)) throw new AdminErro('Prazo inválido.');
  const ate = dias === 0 ? null : addDays(agora, dias);
  const m = motivoLimpo(motivo);
  await alterar(admin, userId, 'CORTESIA_DAR', { cortesia: true, cortesiaAte: ate, cortesiaMotivo: m }, {
    dias, ate: ate?.toISOString() ?? null, motivo: m,
  });
}

export async function removerCortesia(admin: string, userId: string) {
  await alterar(admin, userId, 'CORTESIA_REMOVER', { cortesia: false, cortesiaAte: null, cortesiaMotivo: null });
}

export async function verificarEmail(admin: string, userId: string) {
  await alterar(admin, userId, 'EMAIL_VERIFICAR', { emailVerificado: true, verificacaoToken: null });
}

export async function bloquear(admin: string, userId: string, motivo: unknown, agora = new Date()) {
  const m = motivoLimpo(motivo);
  if (!m) throw new AdminErro('Escreva o motivo do bloqueio.');
  await alterar(admin, userId, 'BLOQUEAR', { bloqueadoEm: agora, bloqueioMotivo: m }, { motivo: m });
  esquecerBloqueio(userId);
}

export async function desbloquear(admin: string, userId: string) {
  await alterar(admin, userId, 'DESBLOQUEAR', { bloqueadoEm: null, bloqueioMotivo: null });
  esquecerBloqueio(userId);
}

/** Pergunta ao RevenueCat o plano da loja e atualiza (nao mexe na cortesia). */
export async function sincronizarLoja(admin: string, userId: string) {
  await exigirConta(userId);
  const s = await assinaturaService.sincronizar(userId);
  await prisma.adminAcao.create({
    data: { admin, userId, acao: 'LOJA_SINCRONIZAR', detalhes: { plano: s.plano, expiraEm: s.expiraEm?.toISOString() ?? null } },
  });
  return s;
}
