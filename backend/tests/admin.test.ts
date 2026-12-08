const db = {
  user: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    update: jest.fn((args) => ({ op: 'update', args })),
    updateMany: jest.fn().mockResolvedValue({ count: 1 }),
  },
  adminAcao: {
    create: jest.fn((args) => ({ op: 'create', args })),
    findMany: jest.fn().mockResolvedValue([]),
  },
  pagamentos: { findMany: jest.fn().mockResolvedValue([]) },
  registroDiario: { findFirst: jest.fn().mockResolvedValue(null) },
  $transaction: jest.fn(async (ops: unknown[]) => ops),
};
jest.mock('../src/config/database', () => ({ prisma: db }));

import request from 'supertest';
import { app } from '../src/app';
import { assinaturaService, cortesiaAtiva } from '../src/services/assinatura.service';
import { bloquear, darCortesia, listarUsuarias } from '../src/services/admin.service';
import { contaBloqueada, esquecerBloqueio } from '../src/services/bloqueio-conta.service';
import { tokenCsrf } from '../src/routes/admin-usuarias.routes';
import { generateToken } from '../src/utils/jwt';
import { hashPassword } from '../src/utils/bcrypt';

const ID = '11111111-2222-3333-4444-555555555555';
const AGORA = new Date('2026-12-08T12:00:00Z');
const basic = `Basic ${Buffer.from('dona:senha-longa').toString('base64')}`;

beforeEach(() => {
  jest.clearAllMocks();
  process.env.ADMIN_USUARIO = 'dona';
  process.env.ADMIN_SENHA = 'senha-longa';
  esquecerBloqueio(ID);
});

describe('cortesia', () => {
  it('vale sem prazo ou ate a data', () => {
    expect(cortesiaAtiva({ cortesia: true, cortesiaAte: null }, AGORA)).toBe(true);
    expect(cortesiaAtiva({ cortesia: true, cortesiaAte: new Date('2026-12-09') }, AGORA)).toBe(true);
    expect(cortesiaAtiva({ cortesia: true, cortesiaAte: new Date('2026-12-01') }, AGORA)).toBe(false);
    expect(cortesiaAtiva({ cortesia: false, cortesiaAte: null }, AGORA)).toBe(false);
  });

  it('libera o Premium mesmo com o plano da loja FREE', async () => {
    db.user.findUnique.mockResolvedValue({
      plano: 'FREE', planoExpiraEm: null, planoEmTeste: false, trialUsado: false, cortesia: true, cortesiaAte: null,
    });
    const s = await assinaturaService.status(ID);
    expect(s.premium).toBe(true);
    expect(s.plano).toBe('FREE');
    expect(s.cortesia).toEqual({ ate: null });
    expect(Object.values(s.modulos).every(Boolean)).toBe(true);
  });

  it('da cortesia por N dias e grava a auditoria na mesma transacao', async () => {
    db.user.findUnique.mockResolvedValue({ id: ID });
    await darCortesia('dona', ID, 30, '  testadora  ', AGORA);
    const [upd, audit] = (db.$transaction.mock.calls[0] as any)[0];
    expect(upd.args.data).toEqual({ cortesia: true, cortesiaAte: new Date('2027-01-07T12:00:00Z'), cortesiaMotivo: 'testadora' });
    expect(audit.args.data).toMatchObject({ admin: 'dona', userId: ID, acao: 'CORTESIA_DAR', detalhes: { dias: 30, motivo: 'testadora' } });
  });

  it('sem prazo = data nula; prazo fora da lista e recusado', async () => {
    db.user.findUnique.mockResolvedValue({ id: ID });
    await darCortesia('dona', ID, 0, '', AGORA);
    expect((db.$transaction.mock.calls[0] as any)[0][0].args.data.cortesiaAte).toBeNull();
    await expect(darCortesia('dona', ID, 3, '', AGORA)).rejects.toThrow('Prazo inválido');
  });
});

describe('bloqueio', () => {
  it('exige motivo', async () => {
    db.user.findUnique.mockResolvedValue({ id: ID });
    await expect(bloquear('dona', ID, '   ')).rejects.toThrow('motivo');
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it('chamada autenticada de conta bloqueada recebe 401', async () => {
    db.user.findUnique.mockResolvedValue({ bloqueadoEm: AGORA });
    const r = await request(app).get('/api/v1/assinatura').set('Authorization', `Bearer ${generateToken(ID)}`);
    expect(r.status).toBe(401);
    expect(r.body.bloqueada).toBe(true);
  });

  it('guarda o resultado por 1 min e esquece ao bloquear/desbloquear', async () => {
    db.user.findUnique.mockResolvedValue({ bloqueadoEm: null });
    expect(await contaBloqueada(ID)).toBe(false);
    db.user.findUnique.mockResolvedValue({ bloqueadoEm: AGORA });
    expect(await contaBloqueada(ID)).toBe(false); // ainda do cache
    esquecerBloqueio(ID);
    expect(await contaBloqueada(ID)).toBe(true);
  });

  it('login: senha certa de conta bloqueada = 403; senha errada continua 401 generico', async () => {
    db.user.findUnique.mockResolvedValue({ id: ID, email: 'a@x.com', passwordHash: await hashPassword('teste123'), bloqueadoEm: AGORA });
    const ok = await request(app).post('/api/v1/auth/login').send({ email: 'a@x.com', senha: 'teste123' });
    expect(ok.status).toBe(403);
    expect(ok.body.error).toContain('suspensa');
    const errada = await request(app).post('/api/v1/auth/login').send({ email: 'a@x.com', senha: 'outra123' });
    expect(errada.status).toBe(401);
    expect(errada.body.error).toBe('Credenciais inválidas');
  });
});

describe('telas do painel', () => {
  it('sem senha pede login', async () => {
    const r = await request(app).get('/api/v1/admin/usuarias');
    expect(r.status).toBe(401);
  });

  it('lista com busca e escapa HTML', async () => {
    db.user.count.mockResolvedValue(1);
    db.user.findMany.mockResolvedValue([
      {
        id: ID, email: 'ana@x.com', nomeCompleto: 'Ana <script>', createdAt: AGORA, ultimoAcesso: null, emailVerificado: false,
        plano: 'FREE', planoExpiraEm: null, planoEmTeste: false, cortesia: true, cortesiaAte: null, bloqueadoEm: null, deletedAt: null,
      },
    ]);
    const r = await request(app).get('/api/v1/admin/usuarias?q=ana').set('Authorization', basic);
    expect(r.status).toBe(200);
    expect(r.text).toContain('Ana &lt;script&gt;');
    expect(r.text).toContain('Cortesia sem prazo');
    expect(JSON.stringify(db.user.findMany.mock.calls[0][0].where)).toContain('"contains":"ana"');
  });

  it('POST sem token CSRF nao altera nada', async () => {
    const r = await request(app)
      .post(`/api/v1/admin/usuarias/${ID}/cortesia`)
      .set('Authorization', basic)
      .type('form')
      .send({ dias: '30' });
    expect(r.status).toBe(303);
    expect(r.headers.location).toContain('erro=csrf');
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it('POST com token CSRF aplica e registra quem fez', async () => {
    db.user.findUnique.mockResolvedValue({ id: ID });
    const r = await request(app)
      .post(`/api/v1/admin/usuarias/${ID}/cortesia`)
      .set('Authorization', basic)
      .type('form')
      .send({ dias: '365', motivo: 'parceria', _csrf: tokenCsrf('dona') });
    expect(r.status).toBe(303);
    expect(r.headers.location).toContain('ok=cortesia');
    expect((db.$transaction.mock.calls[0] as any)[0][1].args.data).toMatchObject({ admin: 'dona', acao: 'CORTESIA_DAR' });
  });

  it('detalhe mostra conta, cortesia e formularios com CSRF, sem dados de saude', async () => {
    db.user.findUnique.mockResolvedValue({
      id: ID, email: 'ana@x.com', nomeCompleto: 'Ana', createdAt: AGORA, updatedAt: AGORA, deletedAt: null,
      ultimoLogin: AGORA, ultimoAcesso: AGORA, emailVerificado: false,
      plano: 'ANUAL', planoExpiraEm: new Date('2027-12-08'), planoEmTeste: false, trialUsado: true,
      cortesia: true, cortesiaAte: new Date('2027-01-07'), cortesiaMotivo: 'testadora',
      bloqueadoEm: null, bloqueioMotivo: null,
      consentimentoLgpd: true, consentimentoData: AGORA, consentimentoSaudeSexual: false, consentimentoSaudeSexualData: null,
      perfilCiclo: { id: 'p1' }, _count: { registrosDiarios: 12, historicoMenstrual: 3 },
    });
    db.adminAcao.findMany.mockResolvedValue([{ acao: 'CORTESIA_DAR', admin: 'dona', createdAt: AGORA, detalhes: { ate: '2027-01-07', motivo: 'testadora' } }]);
    const r = await request(app).get(`/api/v1/admin/usuarias/${ID}?ok=cortesia`).set('Authorization', basic);
    expect(r.status).toBe(200);
    expect(r.text).toContain('Premium cortesia ativado.');
    expect(r.text).toContain('12 registros diários');
    expect(r.text).toContain('Deu premium cortesia');
    expect(r.text).toContain(`value="${tokenCsrf('dona')}"`);
    expect(r.text).toContain('/verificar-email');
    expect(r.text).toContain('/bloquear');
  });

  it('filtro desconhecido vira "todas"', async () => {
    db.user.count.mockResolvedValue(0);
    db.user.findMany.mockResolvedValue([]);
    const r = await listarUsuarias({ filtro: 'xpto' });
    expect(r.filtro).toBe('todas');
  });
});
