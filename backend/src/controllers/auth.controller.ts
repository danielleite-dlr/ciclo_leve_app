import { Request, Response } from 'express';
import { AuthService, ContaBloqueadaError } from '../services/auth.service';
import { registerSchema, loginSchema, esqueciSenhaSchema, redefinirSenhaSchema } from '../schemas/user.schema';
import { solicitarRecuperacao, redefinirSenha } from '../services/recuperar-senha.service';
import { z } from 'zod';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      // Validate request body
      const validatedData = registerSchema.parse(req.body);
      
      const result = await authService.register(validatedData);
      res.status(201).json(result);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          error: 'Dados inválidos', 
          details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })) 
        });
        return;
      }
      res.status(400).json({ error: error.message });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, senha } = loginSchema.parse(req.body);
      const result = await authService.login(email, senha);
      res.json(result);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: 'Dados inválidos',
          details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
        });
        return;
      }
      if (error instanceof ContaBloqueadaError) {
        res.status(403).json({ error: error.message, bloqueada: true });
        return;
      }
      // Resposta uniforme: nunca revela se o e-mail existe ou se a senha e que estava errada.
      res.status(401).json({ error: 'Credenciais inválidas' });
    }
  }

  async esqueciSenha(req: Request, res: Response) {
    const parsed = esqueciSenhaSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Informe um e-mail válido' });
      return;
    }
    try {
      await solicitarRecuperacao(parsed.data.email);
    } catch (e: any) {
      console.error('[recuperar-senha] falha ao enviar codigo:', e?.message);
    }
    // Sempre a mesma resposta: nao revela se o e-mail tem conta.
    res.json({ message: 'Se houver uma conta com este e-mail, enviamos um código para ele.' });
  }

  async redefinirSenha(req: Request, res: Response) {
    const parsed = redefinirSenhaSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Dados inválidos' });
      return;
    }
    try {
      const { email, codigo, novaSenha } = parsed.data;
      await redefinirSenha(email, codigo, novaSenha);
      res.json({ message: 'Senha alterada. Agora é só entrar com a nova senha.' });
    } catch (e: any) {
      res.status(400).json({ error: e?.message || 'Não foi possível alterar a senha.' });
    }
  }
}
