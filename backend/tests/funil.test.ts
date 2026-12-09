const db = {
  $queryRaw: jest.fn(),
  user: {
    count: jest.fn().mockResolvedValue(0),
    findMany: jest.fn().mockResolvedValue([]),
    updateMany: jest.fn().mockResolvedValue({ count: 1 }),
  },
  eventosAnalytics: {
    groupBy: jest.fn().mockResolvedValue([]),
    findMany: jest.fn().mockResolvedValue([]),
    create: jest.fn().mockResolvedValue({}),
  },
};
jest.mock('../src/config/database', () => ({ prisma: db }));

import request from 'supertest';
import { app } from '../src/app';
import { calcularFunil, pct } from '../src/services/funil.service';

const AGORA = new Date('2026-12-09T12:00:00Z');
const basic = `Basic ${Buffer.from('dona:senha-longa').toString('base64')}`;

const coorte = (extra: Record<string, number> = {}) => ({
  cadastros: 20, onboarding: 16, fezRegistro: 14,
  registrou3Dias: 10, elegiveis7d: 12, retida7d: 6, iniciouTeste: 4, pagante: 2,
  ...extra,
});

beforeEach(() => {
  jest.clearAllMocks();
  process.env.ADMIN_USUARIO = 'dona';
  process.env.ADMIN_SENHA = 'senha-longa';
  process.env.REVENUECAT_WEBHOOK_AUTH = 'Bearer segredo-do-webhook';
  db.user.count.mockResolvedValue(0);
  db.eventosAnalytics.groupBy.mockResolvedValue([]);
  db.eventosAnalytics.findMany.mockResolvedValue([]);
});

describe('pct', () => {
  it('arredonda e nao divide por zero', () => {
    expect(pct(1, 3)).toBe(33);
    expect(pct(2, 2)).toBe(100);
    expect(pct(5, 0)).toBe(0);
  });
});

describe('calcularFunil', () => {
  it('monta as coortes e o resumo das assinaturas', async () => {
    db.$queryRaw.mockResolvedValue([
      { coorte: '7d', ...coorte({ cadastros: 5 }) },
      { coorte: '30d', ...coorte({ cadastros: 12 }) },
      { coorte: 'tudo', ...coorte() },
    ]);
    db.user.count
      .mockResolvedValueOnce(2) // pagantes
      .mockResolvedValueOnce(3) // em teste
      .mockResolvedValueOnce(4) // cortesias
      .mockResolvedValueOnce(1); // testou sem assinar
    db.eventosAnalytics.groupBy.mockResolvedValue([{ evento: 'loja_initial_purchase', _count: { _all: 2 } }]);

    const f = await calcularFunil(AGORA);
    expect(f.coortes['7d'].cadastros).toBe(5);
    expect(f.coortes['30d'].cadastros).toBe(12);
    expect(f.coortes.tudo.pagante).toBe(2);
    expect(f.assinaturas).toEqual({ pagantes: 2, emTeste: 3, cortesias: 4, testouSemAssinar: 1 });
    expect(f.loja.eventos30d).toEqual([{ evento: 'loja_initial_purchase', qtd: 2 }]);
  });

  it('coorte que o banco nao devolve vira zeros', async () => {
    db.$queryRaw.mockResolvedValue([]);
    const f = await calcularFunil(AGORA);
    expect(f.coortes['7d'].cadastros).toBe(0);
    expect(f.coortes.tudo.pagante).toBe(0);
  });
});

describe('GET /api/v1/admin/funil', () => {
  beforeEach(() => db.$queryRaw.mockResolvedValue([{ coorte: 'tudo', ...coorte() }]));

  it('sem senha pede login', async () => {
    const r = await request(app).get('/api/v1/admin/funil');
    expect(r.status).toBe(401);
  });

  it('com senha mostra a pagina', async () => {
    const r = await request(app).get('/api/v1/admin/funil').set('Authorization', basic);
    expect(r.status).toBe(200);
    expect(r.text).toContain('Funil de conversão');
    expect(r.text).toContain('Pagantes');
    expect(r.text).toContain('Começou o teste grátis');
  });

  it('?formato=json devolve os numeros', async () => {
    const r = await request(app).get('/api/v1/admin/funil?formato=json').set('Authorization', basic);
    expect(r.status).toBe(200);
    expect(r.body.coortes.tudo.cadastros).toBe(20);
    expect(r.body.assinaturas).toBeDefined();
  });
});

describe('webhook do RevenueCat grava o evento da loja', () => {
  it('guarda loja_<tipo> em eventos_analytics sem falhar o webhook', async () => {
    const r = await request(app)
      .post('/api/v1/webhooks/revenuecat')
      .set('Authorization', 'Bearer segredo-do-webhook')
      .send({ event: { type: 'INITIAL_PURCHASE', app_user_id: '$RCAnonymousID:abc', product_id: 'premium:anual', period_type: 'TRIAL', store: 'PLAY_STORE', environment: 'PRODUCTION' } });
    expect(r.status).toBe(200);
    expect(db.eventosAnalytics.create).toHaveBeenCalledTimes(1);
    const data = db.eventosAnalytics.create.mock.calls[0][0].data;
    expect(data).toMatchObject({
      userId: null,
      evento: 'loja_initial_purchase',
      categoria: 'loja',
      plataforma: 'play_store',
      propriedades: { produto: 'premium:anual', periodo: 'TRIAL', ambiente: 'PRODUCTION' },
    });
  });

  it('falha ao gravar o evento nao derruba o webhook', async () => {
    db.eventosAnalytics.create.mockRejectedValueOnce(new Error('banco fora'));
    const r = await request(app)
      .post('/api/v1/webhooks/revenuecat')
      .set('Authorization', 'Bearer segredo-do-webhook')
      .send({ event: { type: 'RENEWAL', app_user_id: '$RCAnonymousID:abc' } });
    expect(r.status).toBe(200);
  });
});
