import { z } from 'zod';

export const registerSchema = z.object({
  nome: z.string().trim().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  email: z.string().email('Email inválido'),
  senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  dataNascimento: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Data de nascimento inválida',
  }).transform((val) => new Date(val)).optional(),
  consentimentoLgpd: z.boolean().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  senha: z.string().min(1, 'Senha é obrigatória'),
});

export const esqueciSenhaSchema = z.object({
  email: z.string().trim().email('Email inválido'),
});

export const redefinirSenhaSchema = z.object({
  email: z.string().trim().email('Email inválido'),
  codigo: z.string().trim().regex(/^\d{6}$/, 'O código tem 6 números'),
  novaSenha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
});
