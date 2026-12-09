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

/**
 * O servico faz mais de uma consulta crua (etapas por coorte, cadastros por origem) e a rota
 * ainda lista as fontes do seletor. Em vez de depender da ordem, responde pelo texto do SQL.
 */
const respostasSql = (etapas: unknown[], porOrigem: unknown[] = [], fontes: unknown[] = []) =>
  db.$queryRaw.mockImplementation((partes: TemplateStringsArray) => {
    const sql = partes.join('');
    if (sql.includes('GROUP BY origem_fonte')) return Promise.resolve(fontes);
    if (sql.includes('GROUP BY 1, 2, 3')) return Promise.resolve(porOrigem);
    return Promise.resolve(etapas);
  });

describe('calcularFunil', () => {
  it('monta as coortes e o resumo das assinaturas', async () => {
    respostasSql([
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
    respostasSql([]);
    const f = await calcularFunil(AGORA);
    expect(f.coortes['7d'].cadastros).toBe(0);
    expect(f.coortes.tudo.pagante).toBe(0);
    expect(f.origem).toBeNull();
    expect(f.porOrigem).toEqual([]);
  });

  it('filtro por origem entra no SQL e no where das contagens', async () => {
    respostasSql([{ coorte: 'tudo', ...coorte() }]);
    const f = await calcularFunil(AGORA, 'influ');
    expect(f.origem).toBe('influ');
    const sqls = db.$queryRaw.mock.calls.map((c: any[]) => ({ texto: c[0].join('?'), valores: c.slice(1) }));
    const etapas = sqls.find((q) => q.texto.includes('registrou_3_dias'))!;
    expect(etapas.texto).toContain('u.deleted_at IS NULL');
    // o trecho "AND u.origem_fonte = ?" entra como Prisma.sql aninhado, com o valor dentro
    expect(JSON.stringify(etapas.valores)).toContain('influ');
    expect(db.user.count.mock.calls[0][0].where.origemFonte).toBe('influ');
  });

  it('"sem" filtra quem nao tem origem', async () => {
    respostasSql([]);
    await calcularFunil(AGORA, 'sem');
    expect(db.user.count.mock.calls[0][0].where.origemFonte).toBeNull();
  });
});

describe('GET /api/v1/admin/funil', () => {
  beforeEach(() => respostasSql([{ coorte: 'tudo', ...coorte() }]));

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

  it('sem nenhuma conta com origem, explica em vez de mostrar o seletor', async () => {
    const r = await request(app).get('/api/v1/admin/funil').set('Authorization', basic);
    expect(r.text).toContain('nenhuma conta com origem ainda');
    expect(r.text).not.toContain('name="origem"');
    expect(r.text).not.toContain('Por origem da instalação');
  });

  it('com origens, mostra o seletor, a tabela por origem e o filtro escolhido', async () => {
    respostasSql(
      [{ coorte: 'tudo', ...coorte() }],
      [
        { fonte: 'influ', meio: 'bio', campanha: 'influ-maria', cadastros: 10, fezRegistro: 6, iniciouTeste: 3, pagante: 1 },
        { fonte: null, meio: null, campanha: null, cadastros: 21, fezRegistro: 10, iniciouTeste: 4, pagante: 0 },
      ],
      [{ fonte: null, cadastros: 21 }, { fonte: 'influ', cadastros: 10 }]
    );
    const r = await request(app).get('/api/v1/admin/funil?origem=influ').set('Authorization', basic);
    expect(r.status).toBe(200);
    expect(r.text).toContain('name="origem"');
    expect(r.text).toContain('<option value="influ" selected>influ (10)</option>');
    expect(r.text).toContain('<option value="sem">Sem origem (21)</option>');
    expect(r.text).toContain('Por origem da instalação');
    expect(r.text).toContain('influ-maria');
    expect(r.text).toContain('origem: influ');
    expect(r.text).toContain('60%'); // 6 de 10 fizeram o 1º registro
  });

  it('?origem=sem rotula o filtro', async () => {
    respostasSql([{ coorte: 'tudo', ...coorte() }], [], [{ fonte: null, cadastros: 20 }, { fonte: 'meta', cadastros: 1 }]);
    const r = await request(app).get('/api/v1/admin/funil?origem=sem').set('Authorization', basic);
    expect(r.text).toContain('origem: sem origem');
    expect(r.text).toContain('<option value="sem"');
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
