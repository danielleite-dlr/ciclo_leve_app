const db = {
  divulgacaoEntrega: {
    findUnique: jest.fn(),
    upsert: jest.fn(async ({ create }: any) => ({ id: 'id-1', ...create })),
  },
};
jest.mock('../src/config/database', () => ({ prisma: db }));

import { COMENTARIO_DERIVADA, ehDerivada, registrarEntrega } from '../src/services/divulgacao.service';

beforeEach(() => {
  jest.clearAllMocks();
  db.divulgacaoEntrega.findUnique.mockResolvedValue(null);
});

describe('ehDerivada', () => {
  it('reconhece pacote, kit e links pelo nome do arquivo', () => {
    expect(ehDerivada('marketing/saidas/2026-12-11-pacote-matriz.md')).toBe(true);
    expect(ehDerivada('marketing/saidas/2026-12-11-kit-matriz.md')).toBe(true);
    expect(ehDerivada('marketing/saidas/2026-12-11-links-influenciadoras.md')).toBe(true);
    expect(ehDerivada('marketing/saidas/2026-12-10-matriz-12-criativos.md')).toBe(false);
    expect(ehDerivada('marketing/saidas/influenciadoras-controle.md')).toBe(false);
  });
});

describe('registrarEntrega', () => {
  it('entrega nova fica pendente, esperando decisao', async () => {
    await registrarEntrega({ agente: 'divulgacao-criativos', arquivo: 'marketing/saidas/2026-12-11-roteiro.md', texto: '# Roteiro\n\ncorpo' });
    const { create } = db.divulgacaoEntrega.upsert.mock.calls[0][0];
    expect(create.status).toBe('pendente');
    expect(create.comentario).toBe('');
    expect(create.decididaEm).toBeNull();
    expect(create.titulo).toBe('Roteiro');
  });

  it('pacote derivado entra direto em Aprovadas, marcado, sem pedir decisao', async () => {
    await registrarEntrega({ agente: 'divulgacao-criativos', arquivo: 'marketing/saidas/2026-12-11-pacote-roteiro.md', texto: '# Pacote\n\ncorpo' });
    const { create } = db.divulgacaoEntrega.upsert.mock.calls[0][0];
    expect(create.status).toBe('aprovada');
    expect(create.comentario).toBe(COMENTARIO_DERIVADA);
    expect(create.aplicada).toBe(true);
    expect(create.decididaEm).toBeInstanceOf(Date);
  });

  it('pacote regravado com o mesmo texto nao muda de status', async () => {
    db.divulgacaoEntrega.findUnique.mockResolvedValue({ arquivo: 'marketing/saidas/2026-12-11-pacote-roteiro.md', texto: '# Pacote\n\ncorpo', status: 'aprovada', agente: 'divulgacao-criativos' });
    await registrarEntrega({ agente: '', arquivo: 'marketing/saidas/2026-12-11-pacote-roteiro.md', texto: '# Pacote\r\n\r\ncorpo' });
    const { update } = db.divulgacaoEntrega.upsert.mock.calls[0][0];
    expect(update.status).toBeUndefined();
    expect(update.agente).toBe('divulgacao-criativos');
  });
});
