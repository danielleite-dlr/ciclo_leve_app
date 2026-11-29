import { Request, Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../config/database';
import { avisar, esc } from '../services/alerta.service';

// POST /testadoras: inscricao pela LP (site/testadoras.html) para o teste fechado da Google Play.
// Publico (sem login). A lista sai em GET /admin/testadoras, pronta para colar no Play Console.

const router = Router();

// No maximo 5 inscricoes por hora por IP
const limite = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });

const META = 12;

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  nome: z.string().trim().max(120).optional().transform((v) => v || null),
  origem: z.string().trim().max(60).optional().transform((v) => v || null),
  aceite: z.literal(true),
  site: z.string().max(0).optional(), // campo-isca: robo preenche, gente nao ve
});

router.post('/', limite, async (req: Request, res: Response) => {
  const dados = schema.safeParse(req.body);
  if (!dados.success) return res.status(400).json({ error: 'Confira o e-mail e marque o aceite.' });
  const { email, nome, origem } = dados.data;

  const existente = await prisma.testadora.findUnique({ where: { email }, select: { id: true } });
  if (existente) return res.json({ ok: true, jaInscrita: true });

  await prisma.testadora.create({ data: { email, nome, origem } });
  const total = await prisma.testadora.count();
  const falta = META - total;
  avisar(
    `🧪 <b>Nova testadora</b>\n${nome ? `${esc(nome)} ` : ''}(${esc(email)})${origem ? `\nOrigem: ${esc(origem)}` : ''}` +
      `\nTotal: ${total}${falta > 0 ? ` · faltam ${falta} para ${META}` : ' · meta de 12 batida ✅'}`,
  );
  res.status(201).json({ ok: true });
});

export { router as testadorasRoutes };
