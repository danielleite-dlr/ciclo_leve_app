import { validarDatas } from '../src/services/menstruacao.service';

const d = (s: string) => new Date(`${s}T00:00:00.000Z`);
const outros = [d('2026-10-12'), d('2026-11-21')];

describe('validarDatas (editar / registrar menstruacao)', () => {
  it('datas certas entre duas menstruacoes', () => {
    expect(validarDatas(d('2026-11-08'), d('2026-11-12'), outros)).toBeNull();
  });
  it('sem fim (em andamento) tambem vale', () => {
    expect(validarDatas(d('2026-12-01'), null, outros)).toBeNull();
  });
  it('fim antes do inicio', () => {
    expect(validarDatas(d('2026-11-08'), d('2026-11-07'), outros)).toMatch(/antes do início/);
  });
  it('sangramento acima de 15 dias', () => {
    expect(validarDatas(d('2026-11-01'), d('2026-11-16'), [])).toMatch(/15 dias/);
  });
  it('mesmo dia de outra menstruacao', () => {
    expect(validarDatas(d('2026-11-21'), null, outros)).toMatch(/Já existe uma menstruação começando em 21\/11/);
  });
  it('menos de 10 dias de outra', () => {
    expect(validarDatas(d('2026-11-15'), null, outros)).toMatch(/menos de 10 dias .* 21\/11/);
    expect(validarDatas(d('2026-10-18'), null, outros)).toMatch(/menos de 10 dias .* 12\/10/);
  });
  it('fim passando do inicio da seguinte', () => {
    expect(validarDatas(d('2026-11-08'), d('2026-11-21'), outros)).toMatch(/antes da menstruação seguinte/);
  });
});
