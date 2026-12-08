import { prisma } from '../config/database';

// Conta bloqueada pelo painel admin. O middleware de auth consulta aqui a cada chamada;
// o resultado fica em memoria por 1 min para nao ir ao banco em toda requisicao.
// Bloquear/desbloquear pelo painel limpa o cache na hora (mesmo processo).

export const MENSAGEM_BLOQUEIO = 'Sua conta está suspensa. Fale com o suporte do CicloLeve.';

const VALIDADE_MS = 60 * 1000;
const cache = new Map<string, { bloqueada: boolean; ate: number }>();

export async function contaBloqueada(userId: string): Promise<boolean> {
  const agora = Date.now();
  const salvo = cache.get(userId);
  if (salvo && salvo.ate > agora) return salvo.bloqueada;
  try {
    const u = await prisma.user.findUnique({ where: { id: userId }, select: { bloqueadoEm: true } });
    const bloqueada = !!u?.bloqueadoEm;
    cache.set(userId, { bloqueada, ate: agora + VALIDADE_MS });
    return bloqueada;
  } catch {
    // banco fora do ar: nao derruba o app por causa do bloqueio
    return salvo?.bloqueada ?? false;
  }
}

export function esquecerBloqueio(userId: string) {
  cache.delete(userId);
}
