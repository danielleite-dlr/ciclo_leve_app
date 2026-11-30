import { Request, Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../config/database';
import { avisar, esc } from '../services/alerta.service';
import { calcularTestadoras } from '../services/painel.service';

// POST /testadoras: inscricao pela LP (site/testadoras.html) para o teste fechado da Google Play.
// Publico (sem login). A lista sai em GET /admin/testadoras, pronta para colar no Play Console.

const router = Router();

// No maximo 5 inscricoes por hora por IP
const limite = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });

const META = 12;

// ---- Contador de visitas da pagina ----
// POST /testadoras/visita { visitante, origem }: a pagina chama ao abrir. Nao guarda IP nem dado pessoal;
// "visitante" e um id aleatorio do navegador. Recarregar a pagina em menos de 30 min nao conta de novo.
const limiteVisita = rateLimit({ windowMs: 60 * 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false });
const ROBO = /bot\b|crawl|spider|slurp|headless|lighthouse|curl|wget|python/i;
const JANELA_VISITA_MS = 30 * 60 * 1000;

const schemaVisita = z.object({
  visitante: z.string().regex(/^[A-Za-z0-9-]{8,40}$/),
  origem: z.string().trim().max(60).optional().transform((v) => v || null),
});

router.post('/visita', limiteVisita, async (req: Request, res: Response) => {
  const dados = schemaVisita.safeParse(req.body);
  if (!dados.success || ROBO.test(req.get('user-agent') ?? '')) return res.status(204).end();
  const { visitante, origem } = dados.data;
  try {
    const recente = await prisma.testadoraVisita.findFirst({
      where: { visitante, createdAt: { gte: new Date(Date.now() - JANELA_VISITA_MS) } },
      select: { id: true },
    });
    if (!recente) await prisma.testadoraVisita.create({ data: { visitante, origem } });
  } catch {
    // contador nunca quebra a pagina
  }
  res.status(204).end();
});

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
  const visitas = await calcularTestadoras().catch(() => null);
  avisar(
    `🧪 <b>Nova testadora</b>\n${nome ? `${esc(nome)} ` : ''}(${esc(email)})${origem ? `\nOrigem: ${esc(origem)}` : ''}` +
      `\nTotal: ${total}${falta > 0 ? ` · faltam ${falta} para ${META}` : ' · meta de 12 batida ✅'}` +
      (visitas?.pessoas ? `\nPágina: ${visitas.pessoas} pessoas visitaram · ${visitas.conversao}% se inscreveram` : ''),
  );
  res.status(201).json({ ok: true });
});

export { router as testadorasRoutes };
