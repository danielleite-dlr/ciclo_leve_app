import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { marcarAcesso } from '../services/painel.service';
import { contaBloqueada, MENSAGEM_BLOQUEIO } from '../services/bloqueio-conta.service';

export interface AuthRequest extends Request {
  user?: {
    id: string;
  };
}

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  const [, token] = authHeader.split(' ');

  let userId: string;
  try {
    userId = verifyToken(token).userId;
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido' });
  }

  // Conta suspensa pelo painel: 401 faz o app encerrar a sessao e voltar ao login
  if (await contaBloqueada(userId)) {
    return res.status(401).json({ error: MENSAGEM_BLOQUEIO, bloqueada: true });
  }

  req.user = { id: userId };
  marcarAcesso(userId);
  next();
};
