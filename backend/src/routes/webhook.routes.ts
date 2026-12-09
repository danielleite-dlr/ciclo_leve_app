import { Request, Response, Router } from 'express';
import { prisma } from '../config/database';
import { assinaturaService } from '../services/assinatura.service';
import { webhookAutorizado } from '../services/revenuecat.service';

const router = Router();

// POST /webhooks/revenuecat: o RevenueCat avisa compra, renovacao, cancelamento, expiracao e reembolso.
// Em vez de interpretar cada tipo de evento, consultamos o estado atual da usuaria (idempotente).
router.post('/revenuecat', async (req: Request, res: Response) => {
  if (!webhookAutorizado(req.headers.authorization)) return res.status(401).json({ error: 'Não autorizado' });

  const evento = req.body?.event ?? {};
  const ids = new Set<string>(
    [evento.app_user_id, evento.original_app_user_id, ...(evento.transferred_to ?? []), ...(evento.transferred_from ?? [])].filter(
      (id): id is string => typeof id === 'string'
    )
  );

  try {
    // Ids anonimos do RevenueCat ($RCAnonymousID:...) nao sao usuarias do banco
    const usuarias = await prisma.user.findMany({
      where: { id: { in: [...ids].filter((id) => /^[0-9a-f-]{36}$/i.test(id)) } },
      select: { id: true },
    });
    for (const u of usuarias) await assinaturaService.sincronizar(u.id);
    await gravarEventoLoja(evento, usuarias[0]?.id ?? null);
    res.json({ ok: true });
  } catch (error: any) {
    console.error('[webhook revenuecat]', error?.message);
    // 500 faz o RevenueCat tentar de novo mais tarde
    res.status(500).json({ error: 'Falha ao processar' });
  }
});

/**
 * Guarda o evento da loja em eventos_analytics para o funil do admin (historico de
 * compras, renovacoes e cancelamentos, que o sincronizar nao preserva). Nunca falha
 * o webhook: sem o registro, o estado da assinatura ja foi sincronizado.
 */
async function gravarEventoLoja(evento: Record<string, any>, userId: string | null) {
  try {
    await prisma.eventosAnalytics.create({
      data: {
        userId,
        evento: `loja_${String(evento.type ?? 'desconhecido').toLowerCase()}`,
        categoria: 'loja',
        plataforma: typeof evento.store === 'string' ? evento.store.toLowerCase() : null,
        propriedades: {
          produto: evento.product_id ?? null,
          periodo: evento.period_type ?? null, // TRIAL, NORMAL ou INTRO
          ambiente: evento.environment ?? null, // SANDBOX ou PRODUCTION
          precoLocal: evento.price_in_purchased_currency ?? null,
          moeda: evento.currency ?? null,
          motivoCancelamento: evento.cancel_reason ?? null,
        },
      },
    });
  } catch (error: any) {
    console.error('[webhook revenuecat] evento nao gravado:', error?.message);
  }
}

export { router as webhookRoutes };
