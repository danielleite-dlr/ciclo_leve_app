import { calcularResumoCiclo, classificarCiclo, classificarMenstruacao } from '../src/services/resumo-ciclo.service';

const d = (s: string) => new Date(`${s}T00:00:00.000Z`);

const perfilBase = {
  modoCiclo: 'NATURAL_REGULAR',
  duracaoCiclo: 28,
  duracaoSangramento: 5,
  dataUltimaMenstruacao: d('2026-11-21'),
  dataUltimaMenstruacaoEstimada: false,
};

// Dois ciclos: 08/11 (fechado, 13 dias, sangrou ate 12/11) e 21/11 (atual)
const historico = [
  { id: 'atual', dataInicio: d('2026-11-21'), dataFim: null, duracaoDias: null, duracaoSangramento: 5, fimEstimado: false },
  { id: 'anterior', dataInicio: d('2026-11-08'), dataFim: d('2026-11-12'), duracaoDias: 13, duracaoSangramento: 5, fimEstimado: false },
];

describe('classificacao (FIGO 2018)', () => {
  it('ciclo: 24 a 38 dias e o esperado', () => {
    expect(classificarCiclo(23)).toBe('CURTO');
    expect(classificarCiclo(24)).toBe('DENTRO');
    expect(classificarCiclo(38)).toBe('DENTRO');
    expect(classificarCiclo(39)).toBe('LONGO');
  });
  it('menstruacao: ate 8 dias e o esperado', () => {
    expect(classificarMenstruacao(8)).toBe('DENTRO');
    expect(classificarMenstruacao(9)).toBe('LONGA');
  });
});

describe('calcularResumoCiclo', () => {
  it('ciclo atual, ciclo anterior e ultima menstruacao', () => {
    const r = calcularResumoCiclo(perfilBase, historico, d('2026-12-04'));
    expect(r.classifica).toBe(true);
    expect(r.cicloAtual).toMatchObject({ inicio: '2026-11-21', dia: 14, registroId: 'atual', inicioEstimado: false, menstruacao: null });
    expect(r.cicloAtual?.proximaMenstruacao.prevista).toBe('2026-12-19');
    expect(r.cicloAnterior).toEqual({
      registroId: 'anterior',
      inicio: '2026-11-08',
      fim: '2026-11-20',
      dias: 13,
      classificacao: 'CURTO',
      menstruacao: { id: 'anterior', inicio: '2026-11-08', fim: '2026-11-12', dias: 5, estimada: false, classificacao: 'DENTRO' },
    });
    // A menstruacao atual nao tem fim: a ultima terminada e a do ciclo anterior
    expect(r.ultimaMenstruacao?.inicio).toBe('2026-11-08');
  });

  it('menstruacao atual ja terminou: ela e a ultima', () => {
    const h = [{ ...historico[0], dataFim: d('2026-11-24') }, historico[1]];
    const r = calcularResumoCiclo(perfilBase, h, d('2026-12-04'));
    expect(r.ultimaMenstruacao).toMatchObject({ inicio: '2026-11-21', dias: 4, classificacao: 'DENTRO' });
  });

  it('fim assumido pelo app: mostra a duracao sem classificar', () => {
    const h = [historico[0], { ...historico[1], dataFim: d('2026-11-17'), fimEstimado: true }];
    const r = calcularResumoCiclo(perfilBase, h, d('2026-12-04'));
    expect(r.cicloAnterior?.menstruacao).toMatchObject({ dias: 10, estimada: true, classificacao: null });
  });

  it('anticoncepcional: sem classificacao nenhuma', () => {
    const r = calcularResumoCiclo({ ...perfilBase, modoCiclo: 'ANTICONCEPCIONAL' }, historico, d('2026-12-04'));
    expect(r.classifica).toBe(false);
    expect(r.cicloAnterior?.classificacao).toBeNull();
    expect(r.cicloAnterior?.menstruacao?.classificacao).toBeNull();
  });

  it('so o cadastro (sem ciclo fechado): sem ciclo anterior', () => {
    const r = calcularResumoCiclo(perfilBase, [historico[0]], d('2026-12-04'));
    expect(r.cicloAnterior).toBeNull();
    expect(r.ultimaMenstruacao).toBeNull();
    expect(r.cicloAtual?.dia).toBe(14);
  });

  it('data estimada no cadastro: avisa que o inicio e estimado', () => {
    const r = calcularResumoCiclo({ ...perfilBase, dataUltimaMenstruacaoEstimada: true }, [], d('2026-12-04'));
    expect(r.cicloAtual?.inicioEstimado).toBe(true);
  });
});
