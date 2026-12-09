const db = { $queryRaw: jest.fn(), user: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) } };
jest.mock('../src/config/database', () => ({ prisma: db }));

import request from 'supertest';
import { app } from '../src/app';
import { calcularRetencao, MAX_SEMANAS, pct } from '../src/services/retencao.service';

const AGORA = new Date('2026-12-09T12:00:00Z');
const basic = `Basic ${Buffer.from('dona:senha-longa').toString('base64')}`;

const RESUMO = [{ eleg1: 21, ativ1: 2, eleg7: 5, ativ7: 1, eleg30: 0, ativ30: 0 }];
const COORTES = [
  { coorte: new Date('2026-11-23T00:00:00Z'), tamanho: 6 },
  { coorte: new Date('2026-11-16T00:00:00Z'), tamanho: 2 },
];
// A semana 1 de 23/11 tem base menor que a coorte: metade ainda nao viveu a semana inteira
const CELULAS = [
  { coorte: new Date('2026-11-23T00:00:00Z'), semana: 0, elegiveis: 6, ativas: 3 },
  { coorte: new Date('2026-11-23T00:00:00Z'), semana: 1, elegiveis: 3, ativas: 1 },
  { coorte: new Date('2026-11-16T00:00:00Z'), semana: 0, elegiveis: 2, ativas: 2 },
  { coorte: new Date('2026-11-16T00:00:00Z'), semana: 1, elegiveis: 2, ativas: 0 },
];
const ASSINATURAS = [{ mes: '2026-12', novas: 2, renovacoes: 0, cancelamentos: 1, expiracoes: 0 }];

/**
 * As quatro consultas do servico, na ordem do Promise.all. A rota faz uma quinta (as fontes do
 * seletor): so entra na fila quando o teste passa `fontes`, senao sobraria para o teste seguinte.
 */
const respostasPadrao = (fontes?: unknown[]) => {
  const fila = db.$queryRaw
    .mockResolvedValueOnce(RESUMO)
    .mockResolvedValueOnce(COORTES)
    .mockResolvedValueOnce(CELULAS)
    .mockResolvedValueOnce(ASSINATURAS);
  if (fontes) fila.mockResolvedValueOnce(fontes);
  return fila;
};

beforeEach(() => {
  jest.clearAllMocks();
  process.env.ADMIN_USUARIO = 'dona';
  process.env.ADMIN_SENHA = 'senha-longa';
});

describe('pct', () => {
  it('arredonda e nao divide por zero', () => {
    expect(pct(1, 3)).toBe(33);
    expect(pct(3, 6)).toBe(50);
    expect(pct(1, 0)).toBe(0);
  });
});

describe('calcularRetencao', () => {
  it('monta o resumo com elegiveis e ativas', async () => {
    respostasPadrao();
    const r = await calcularRetencao(AGORA);
    expect(r.resumo.dia1).toEqual({ elegiveis: 21, ativas: 2 });
    expect(r.resumo.semana2).toEqual({ elegiveis: 5, ativas: 1 });
    expect(r.resumo.mes2).toEqual({ elegiveis: 0, ativas: 0 });
  });

  it('cruza coortes com as celulas e completa as semanas sem registro', async () => {
    respostasPadrao();
    const r = await calcularRetencao(AGORA);
    const nov23 = r.coortes.find((c) => c.coorte === '2026-11-23')!;
    expect(nov23.tamanho).toBe(6);
    expect(nov23.semanas).toHaveLength(MAX_SEMANAS);
    expect(nov23.semanas[0]).toEqual({ semana: 0, ativas: 3, elegiveis: 6, disponivel: true });
    // Base menor que a coorte: a porcentagem sai sobre quem ja viveu a semana (1 de 3, nao 1 de 6)
    expect(nov23.semanas[1]).toEqual({ semana: 1, ativas: 1, elegiveis: 3, disponivel: true });
  });

  it('semana que ninguem completou fica indisponivel, sem virar 0%', async () => {
    respostasPadrao();
    const r = await calcularRetencao(AGORA);
    const nov23 = r.coortes.find((c) => c.coorte === '2026-11-23')!;
    expect(nov23.semanas[2]).toEqual({ semana: 2, ativas: 0, elegiveis: 0, disponivel: false });
    expect(nov23.semanas.filter((s) => s.disponivel).map((s) => s.semana)).toEqual([0, 1]);
  });

  it('semana vivida sem nenhum registro e 0%, nao traco', async () => {
    respostasPadrao();
    const r = await calcularRetencao(AGORA);
    const nov16 = r.coortes.find((c) => c.coorte === '2026-11-16')!;
    expect(nov16.semanas[1]).toEqual({ semana: 1, ativas: 0, elegiveis: 2, disponivel: true });
  });

  it('banco vazio nao quebra', async () => {
    db.$queryRaw.mockResolvedValue([]);
    const r = await calcularRetencao(AGORA);
    expect(r.resumo.dia1).toEqual({ elegiveis: 0, ativas: 0 });
    expect(r.coortes).toEqual([]);
    expect(r.assinaturas).toEqual([]);
  });
});

describe('GET /api/v1/admin/retencao', () => {
  it('sem senha pede login', async () => {
    const r = await request(app).get('/api/v1/admin/retencao');
    expect(r.status).toBe(401);
  });

  it('com senha mostra a pagina', async () => {
    respostasPadrao();
    const r = await request(app).get('/api/v1/admin/retencao').set('Authorization', basic);
    expect(r.status).toBe(200);
    expect(r.text).toContain('Retenção');
    expect(r.text).toContain('No dia seguinte');
    expect(r.text).toContain('Coortes por semana de cadastro');
    expect(r.text).toContain('23 de nov.'); // rotulo da coorte
  });

  it('?formato=json devolve os numeros', async () => {
    respostasPadrao();
    const r = await request(app).get('/api/v1/admin/retencao?formato=json').set('Authorization', basic);
    expect(r.status).toBe(200);
    expect(r.body.resumo.dia1.elegiveis).toBe(21);
    expect(r.body.coortes).toHaveLength(2);
    expect(r.body.assinaturas[0].mes).toBe('2026-12');
  });

  it('?origem=influ filtra as consultas e mostra o seletor com a fonte escolhida', async () => {
    respostasPadrao([{ fonte: null, cadastros: 21 }, { fonte: 'influ', cadastros: 3 }]);
    const r = await request(app).get('/api/v1/admin/retencao?origem=influ').set('Authorization', basic);
    expect(r.status).toBe(200);
    expect(r.text).toContain('origem: influ');
    expect(r.text).toContain('<option value="influ" selected>influ (3)</option>');
    expect(r.text).toContain('não filtram por origem');
    // as tres consultas de usuarias levam o filtro (o Prisma.sql aninhado carrega o valor)
    const comFiltro = db.$queryRaw.mock.calls.filter((c: any[]) => JSON.stringify(c.slice(1)).includes('influ'));
    expect(comFiltro).toHaveLength(3);
  });

  it('sem nenhuma conta com origem, explica em vez de mostrar o seletor', async () => {
    respostasPadrao([{ fonte: null, cadastros: 21 }]);
    const r = await request(app).get('/api/v1/admin/retencao').set('Authorization', basic);
    expect(r.text).toContain('nenhuma conta com origem ainda');
    expect(r.text).not.toContain('name="origem"');
  });

  it('sem eventos da loja explica que a tabela se preenche sozinha', async () => {
    db.$queryRaw
      .mockResolvedValueOnce(RESUMO)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    const r = await request(app).get('/api/v1/admin/retencao').set('Authorization', basic);
    expect(r.text).toContain('Nenhum evento de assinatura ainda');
  });
});
