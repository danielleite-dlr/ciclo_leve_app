const db = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
};
jest.mock('../src/config/database', () => ({ prisma: db }));
jest.mock('../src/services/alerta.service', () => ({
  avisarCadastro: jest.fn().mockResolvedValue(undefined),
  avisarAtividade: jest.fn().mockResolvedValue(undefined),
}));

import request from 'supertest';
import { Prisma } from '@prisma/client';
import { app } from '../src/app';
import {
  colunasOrigem, condicaoOrigemSql, condicaoOrigemWhere, filtroOrigem, interpretarReferrer, SEM_ORIGEM,
} from '../src/services/origem.service';

describe('interpretarReferrer', () => {
  it('separa os utm do referrer da Play', () => {
    const o = interpretarReferrer('utm_source=Influ&utm_medium=Bio&utm_campaign=influ-Maria&utm_content=ugc-ia_carol_atraso_v2');
    expect(o).toEqual({
      fonte: 'influ', meio: 'bio', campanha: 'influ-Maria', conteudo: 'ugc-ia_carol_atraso_v2',
      bruta: 'utm_source=Influ&utm_medium=Bio&utm_campaign=influ-Maria&utm_content=ugc-ia_carol_atraso_v2',
    });
  });

  it('aceita o texto ainda codificado uma vez', () => {
    const o = interpretarReferrer('utm_source%3Dmeta%26utm_medium%3Dcpc%26utm_campaign%3Dfase1-carol');
    expect(o.fonte).toBe('meta');
    expect(o.meio).toBe('cpc');
    expect(o.campanha).toBe('fase1-carol');
  });

  it('instalacao organica da Play vira fonte google-play / organic', () => {
    const o = interpretarReferrer('utm_source=google-play&utm_medium=organic');
    expect(o.fonte).toBe('google-play');
    expect(o.meio).toBe('organic');
    expect(o.campanha).toBeNull();
  });

  it('"(not set)" e vazio contam como sem valor', () => {
    expect(interpretarReferrer('utm_source=(not%20set)&utm_medium=(not%20set)').fonte).toBeNull();
    expect(interpretarReferrer('')).toEqual({ fonte: null, meio: null, campanha: null, conteudo: null, bruta: null });
    expect(interpretarReferrer(undefined).bruta).toBeNull();
    expect(interpretarReferrer(null).fonte).toBeNull();
  });

  it('corta valores longos e guarda o bruto', () => {
    const o = interpretarReferrer(`utm_source=${'a'.repeat(300)}`);
    expect(o.fonte).toHaveLength(100);
    expect(o.bruta).toHaveLength(300 + 'utm_source='.length);
  });

  it('colunasOrigem mapeia para os campos do usuario', () => {
    expect(colunasOrigem(interpretarReferrer('utm_source=google&utm_campaign=x'))).toEqual({
      origemFonte: 'google', origemMeio: null, origemCampanha: 'x', origemConteudo: null, origemBruta: 'utm_source=google&utm_campaign=x',
    });
  });
});

describe('filtro do painel', () => {
  it('normaliza a query string', () => {
    expect(filtroOrigem(undefined)).toBeUndefined();
    expect(filtroOrigem('')).toBeUndefined();
    expect(filtroOrigem('todas')).toBeUndefined();
    expect(filtroOrigem(' Influ ')).toBe('influ');
    expect(filtroOrigem(['a', 'b'])).toBeUndefined();
  });

  it('vira SQL e where do Prisma', () => {
    expect(condicaoOrigemSql(undefined)).toBe(Prisma.empty);
    expect(condicaoOrigemSql(SEM_ORIGEM).sql).toContain('IS NULL');
    const sql = condicaoOrigemSql('meta');
    expect(sql.sql).toContain('origem_fonte =');
    expect(sql.values).toEqual(['meta']);
    expect(condicaoOrigemWhere(undefined)).toEqual({});
    expect(condicaoOrigemWhere(SEM_ORIGEM)).toEqual({ origemFonte: null });
    expect(condicaoOrigemWhere('meta')).toEqual({ origemFonte: 'meta' });
  });
});

describe('POST /api/v1/auth/register guarda a origem', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    db.user.findUnique.mockResolvedValue(null);
    db.user.create.mockImplementation(async ({ data }: any) => ({
      id: '11111111-1111-1111-1111-111111111111', email: data.email, nomeCompleto: data.nomeCompleto,
      passwordHash: data.passwordHash, plano: 'FREE', createdAt: new Date(), ...data,
    }));
  });

  it('com referrer, grava fonte, meio e campanha', async () => {
    const r = await request(app).post('/api/v1/auth/register').send({
      nome: 'Teste Origem', email: 'origem@exemplo.com', senha: 'teste123', consentimentoLgpd: true,
      origem: { referrer: 'utm_source=influ&utm_medium=bio&utm_campaign=influ-maria' },
    });
    expect(r.status).toBe(201);
    const data = db.user.create.mock.calls[0][0].data;
    expect(data.origemFonte).toBe('influ');
    expect(data.origemMeio).toBe('bio');
    expect(data.origemCampanha).toBe('influ-maria');
    // a resposta nao vaza o hash nem precisa expor a origem
    expect(r.body.user.passwordHash).toBeUndefined();
  });

  it('sem origem (build antiga), cadastra normalmente com colunas nulas', async () => {
    const r = await request(app).post('/api/v1/auth/register').send({
      nome: 'Teste Antiga', email: 'antiga@exemplo.com', senha: 'teste123',
    });
    expect(r.status).toBe(201);
    const data = db.user.create.mock.calls[0][0].data;
    expect(data.origemFonte).toBeNull();
    expect(data.origemBruta).toBeNull();
  });

  it('referrer maior que 500 caracteres e recusado pela validacao', async () => {
    const r = await request(app).post('/api/v1/auth/register').send({
      nome: 'Teste Longo', email: 'longo@exemplo.com', senha: 'teste123',
      origem: { referrer: 'x'.repeat(501) },
    });
    expect(r.status).toBe(400);
    expect(db.user.create).not.toHaveBeenCalled();
  });
});
