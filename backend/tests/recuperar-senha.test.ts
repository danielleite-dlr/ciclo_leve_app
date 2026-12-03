const db: { user: any } = { user: null };

jest.mock('../src/config/database', () => ({
  prisma: {
    user: {
      findFirst: jest.fn(async () => db.user),
      update: jest.fn(async ({ data }: any) => {
        db.user = { ...db.user, ...data };
        return db.user;
      }),
    },
  },
}));
jest.mock('../src/services/email.service', () => ({ enviarEmail: jest.fn().mockResolvedValue(undefined) }));

import { enviarEmail } from '../src/services/email.service';
import { MAX_TENTATIVAS, redefinirSenha, solicitarRecuperacao } from '../src/services/recuperar-senha.service';
import { comparePassword } from '../src/utils/bcrypt';

const codigoEnviado = () => {
  const calls = (enviarEmail as jest.Mock).mock.calls;
  return calls[calls.length - 1][2].match(/\d{6}/)[0] as string;
};

beforeEach(() => {
  jest.clearAllMocks();
  db.user = { id: 'u1', email: 'ana@x.com', nomeCompleto: 'Ana Souza', passwordHash: 'velha', resetPasswordToken: null, resetPasswordExpires: null };
});

it('e-mail sem conta: nao envia nada e nao da erro', async () => {
  db.user = null;
  await expect(solicitarRecuperacao('ninguem@x.com')).resolves.toBeUndefined();
  expect(enviarEmail).not.toHaveBeenCalled();
});

it('envia o codigo, guarda so o hash e troca a senha com o codigo certo', async () => {
  await solicitarRecuperacao('ana@x.com');
  const codigo = codigoEnviado();
  expect(db.user.resetPasswordToken).not.toContain(codigo);
  expect(db.user.resetPasswordExpires.getTime()).toBeGreaterThan(Date.now());

  await redefinirSenha('ana@x.com', codigo, 'novaSenha1');
  expect(await comparePassword('novaSenha1', db.user.passwordHash)).toBe(true);
  expect(db.user.resetPasswordToken).toBeNull();

  // codigo nao serve duas vezes
  await expect(redefinirSenha('ana@x.com', codigo, 'outra123')).rejects.toThrow(/inválido ou expirado/);
});

it('codigo expirado nao vale', async () => {
  await solicitarRecuperacao('ana@x.com');
  db.user.resetPasswordExpires = new Date(Date.now() - 1000);
  await expect(redefinirSenha('ana@x.com', codigoEnviado(), 'novaSenha1')).rejects.toThrow(/expirado/);
  expect(db.user.passwordHash).toBe('velha');
});

it(`depois de ${MAX_TENTATIVAS} erros o codigo e descartado, mesmo acertando depois`, async () => {
  await solicitarRecuperacao('ana@x.com');
  const certo = codigoEnviado();
  const errado = certo === '000000' ? '111111' : '000000';
  for (let i = 1; i < MAX_TENTATIVAS; i++) {
    await expect(redefinirSenha('ana@x.com', errado, 'novaSenha1')).rejects.toThrow(/incorreto/);
  }
  await expect(redefinirSenha('ana@x.com', errado, 'novaSenha1')).rejects.toThrow(/Muitas tentativas/);
  await expect(redefinirSenha('ana@x.com', certo, 'novaSenha1')).rejects.toThrow(/inválido ou expirado/);
  expect(db.user.passwordHash).toBe('velha');
});
