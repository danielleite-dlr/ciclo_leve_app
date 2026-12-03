import crypto from 'crypto';
import { prisma } from '../config/database';
import { hashPassword } from '../utils/bcrypt';
import { enviarEmail } from './email.service';

// Recuperacao de senha por codigo de 6 digitos enviado por e-mail.
// - O codigo vale 15 minutos e so o ultimo pedido vale.
// - No banco fica so o hash do codigo, junto com o numero de tentativas erradas ("hash:tentativas").
// - Depois de 5 erros o codigo e descartado e e preciso pedir outro.
// - A resposta do pedido e sempre a mesma: nunca revela se o e-mail tem conta.

export const VALIDADE_MIN = 15;
export const MAX_TENTATIVAS = 5;

const ERRO_CODIGO = 'Código inválido ou expirado. Peça um novo código.';

const hashCodigo = (codigo: string) =>
  crypto.createHmac('sha256', process.env.JWT_SECRET || 'cicloleve').update(codigo).digest('hex');

function iguais(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

const buscarPorEmail = (email: string) =>
  prisma.user.findFirst({
    where: { email: { equals: email.trim(), mode: 'insensitive' }, deletedAt: null },
  });

export async function solicitarRecuperacao(email: string) {
  const user = await buscarPorEmail(email);
  if (!user) return;

  const codigo = crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetPasswordToken: `${hashCodigo(codigo)}:0`,
      resetPasswordExpires: new Date(Date.now() + VALIDADE_MIN * 60 * 1000),
    },
  });

  const nome = user.nomeCompleto.split(' ')[0];
  const texto =
    `Oi, ${nome}!\n\n` +
    `Seu código para criar uma nova senha no CicloLeve é: ${codigo}\n\n` +
    `Ele vale por ${VALIDADE_MIN} minutos. Se não foi você que pediu, pode ignorar este e-mail: sua senha continua a mesma.`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;color:#1F2937">
      <p>Oi, ${nome.replace(/</g, '&lt;')}!</p>
      <p>Seu código para criar uma nova senha no <b>CicloLeve</b> é:</p>
      <p style="font-size:32px;font-weight:bold;letter-spacing:8px;margin:24px 0">${codigo}</p>
      <p>Ele vale por ${VALIDADE_MIN} minutos.</p>
      <p style="color:#6B7280;font-size:13px">Se não foi você que pediu, pode ignorar este e-mail: sua senha continua a mesma.</p>
    </div>`;

  await enviarEmail(user.email, `Seu código do CicloLeve: ${codigo}`, texto, html);
}

export async function redefinirSenha(email: string, codigo: string, novaSenha: string) {
  const user = await buscarPorEmail(email);
  if (!user?.resetPasswordToken || !user.resetPasswordExpires) throw new Error(ERRO_CODIGO);

  const [hash, tent] = user.resetPasswordToken.split(':');
  const tentativas = Number(tent) || 0;

  if (user.resetPasswordExpires < new Date() || tentativas >= MAX_TENTATIVAS) {
    await limpar(user.id);
    throw new Error(ERRO_CODIGO);
  }

  if (!iguais(hash, hashCodigo(codigo.trim()))) {
    const novas = tentativas + 1;
    if (novas >= MAX_TENTATIVAS) {
      await limpar(user.id);
      throw new Error('Muitas tentativas erradas. Peça um novo código.');
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { resetPasswordToken: `${hash}:${novas}` },
    });
    throw new Error('Código incorreto. Confira o e-mail e tente de novo.');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await hashPassword(novaSenha),
      resetPasswordToken: null,
      resetPasswordExpires: null,
    },
  });
}

const limpar = (id: string) =>
  prisma.user.update({ where: { id }, data: { resetPasswordToken: null, resetPasswordExpires: null } });
