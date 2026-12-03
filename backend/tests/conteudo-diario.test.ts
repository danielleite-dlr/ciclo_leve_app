import { conteudoDoDia } from '../src/services/conteudo-diario.service';
import { CONTEUDO_POR_FASE, NOTAS_LUTEA, NOTAS_OVULATORIA } from '../src/constants/conteudo-diario';

// Mesmo calculo de fase de CicloService.calcularFaseAtual
function fase(d: number, C: number, S: number) {
  const ov = C - 14;
  if (d <= S) return 'MENSTRUAL';
  if (d < ov - 5) return 'FOLICULAR';
  if (d <= ov + 1) return 'OVULATORIA';
  return 'LUTEA';
}

function dataMais(n: number) {
  return new Date(Date.UTC(2026, 10, 1) + n * 86400000).toISOString().slice(0, 10);
}

function ciclo(C: number, S: number, userId = 'u1') {
  return Array.from({ length: C }, (_, i) => {
    const d = i + 1;
    return { d, f: fase(d, C, S), c: conteudoDoDia({ fase: fase(d, C, S), diaCiclo: d, duracaoCiclo: C, duracaoSangramento: S, data: dataMais(i), userId })! };
  });
}

describe('conteudoDoDia', () => {
  it.each([[21, 5], [26, 5], [28, 5], [32, 6], [35, 4], [45, 7]])('ciclo de %i dias: dois dias seguidos nunca iguais', (C, S) => {
    const dias = ciclo(C, S);
    for (let i = 1; i < dias.length; i++) {
      const [a, b] = [dias[i - 1].c, dias[i].c];
      expect(b).toBeTruthy();
      expect(b.faca[0]).not.toBe(a.faca[0]);
      expect(b.faca[1]).not.toBe(a.faca[1]);
      expect(b.faca[2]).not.toBe(a.faca[2]);
      expect(b.evite).not.toEqual(a.evite);
      expect(new Set(b.evite).size).toBe(2);
    }
  });

  it('nota acompanha a fase real, inclusive em ciclo longo', () => {
    const dias = ciclo(35, 5);
    // dia 21 = ovulacao provavel (35 - 14)
    expect(dias[20].f).toBe('OVULATORIA');
    expect(dias[20].c.nota).toBe(NOTAS_OVULATORIA[5]);
    // primeiro dia da lutea e vespera da menstruacao
    expect(dias[22].c.nota).toBe(NOTAS_LUTEA[12]);
    expect(dias[34].c.nota).toBe(NOTAS_LUTEA[0]);
  });

  it('cada item do faca hoje vem com seu detalhe, na mesma ordem', () => {
    for (const { c } of ciclo(28, 5)) {
      expect(c.facaDetalhes.map((d) => d.tipo)).toEqual(['comida', 'movimento', 'descanso']);
      const [comida, movimento, descanso] = c.facaDetalhes;
      for (const [d, texto] of [[comida, c.faca[0]], [movimento, c.faca[1]]] as const) {
        if (d.tipo === 'descanso') throw new Error('tipo errado');
        expect(d.ideal).toBe(texto);
        // tres opcoes diferentes
        expect(new Set([d.ideal, d.moderada, d.facil]).size).toBe(3);
      }
      if (descanso.tipo !== 'descanso') throw new Error('tipo errado');
      expect(descanso.porque.length).toBeGreaterThan(40);
    }
  });

  it('todo item de comida, movimento e descanso do banco tem detalhe preenchido', () => {
    for (const fase of Object.values(CONTEUDO_POR_FASE)) {
      for (const d of [...fase.comida, ...fase.movimento]) {
        expect(d.moderada.trim()).not.toBe('');
        expect(d.facil.trim()).not.toBe('');
        expect(d.moderada).not.toBe(d.texto);
        expect(d.facil).not.toBe(d.texto);
      }
      for (const d of fase.descanso) expect(d.porque.trim().length).toBeGreaterThan(40);
    }
  });

  it('mesmo dia, mesmo conteudo; usuarias diferentes, combinacoes diferentes', () => {
    const e = { fase: 'LUTEA', diaCiclo: 20, duracaoCiclo: 28, duracaoSangramento: 5, data: '2026-11-26' };
    expect(conteudoDoDia({ ...e, userId: 'a' })).toEqual(conteudoDoDia({ ...e, userId: 'a' }));
    const outras = ['b', 'c', 'd', 'e'].map((u) => conteudoDoDia({ ...e, userId: u })!.faca.join());
    expect(new Set([conteudoDoDia({ ...e, userId: 'a' })!.faca.join(), ...outras]).size).toBeGreaterThan(1);
  });
});

describe('conteudoDoDia por metodo (modoCiclo)', () => {
  const { MOMENTOS_OVULATORIA, NOTAS_OVULATORIA_POR_GRUPO } = require('../src/constants/conteudo-diario');
  const { nomeDaFase } = require('../src/services/ciclo.service');

  function cicloComModo(C: number, S: number, modoCiclo: string | undefined, userId = 'u1') {
    return Array.from({ length: C }, (_, i) => {
      const d = i + 1;
      const f = fase(d, C, S);
      return { d, f, c: conteudoDoDia({ fase: f, diaCiclo: d, duracaoCiclo: C, duracaoSangramento: S, data: dataMais(i), userId, modoCiclo })! };
    });
  }

  const textos = (c: ReturnType<typeof conteudoDoDia>) => [
    c!.titulo,
    c!.descricao,
    c!.nota,
    ...c!.faca,
    ...c!.evite,
    ...c!.facaDetalhes.map((x) => ('porque' in x ? x.porque : `${x.ideal} ${x.moderada} ${x.facil}`)),
  ];

  // Varios usuarios e ciclos para passar por todos os sorteios
  const casos = [[21, 5], [26, 5], [28, 5], [32, 6], [35, 4]].flatMap(([C, S]) =>
    ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7'].map((u) => [C, S, u] as const)
  );

  it.each(['ANTICONCEPCIONAL', 'MENOPAUSA', 'DIU_HORMONAL'])('%s: nenhum texto fala em ovulacao ou fertilidade', (modo) => {
    for (const [C, S, u] of casos) {
      for (const { f, c } of cicloComModo(C, S, modo, u)) {
        for (const t of textos(c)) expect(t).not.toMatch(/ovula|f[eé]rtil/i);
        // Na fase ovulatoria, titulo, frase e nota tambem nao citam hormonio
        if (f === 'OVULATORIA') for (const t of [c.titulo, c.descricao, c.nota]) expect(t).not.toMatch(/estrog|progest/i);
      }
    }
  });

  it('DIU_COBRE: pode citar ovulacao, mas nunca janela fertil', () => {
    let citouOvulacao = false;
    for (const [C, S, u] of casos) {
      for (const { c } of cicloComModo(C, S, 'DIU_COBRE', u)) {
        for (const t of textos(c)) {
          expect(t).not.toMatch(/f[eé]rtil/i);
          if (/ovula/i.test(t)) citouOvulacao = true;
        }
      }
    }
    expect(citouOvulacao).toBe(true);
  });

  it.each(['CICLO_REGULAR', 'CICLO_IRREGULAR', undefined])('%s: conteudo igual ao de sempre', (modo) => {
    const antes = cicloComModo(28, 5, undefined);
    const depois = cicloComModo(28, 5, modo);
    expect(depois.map((x) => x.c)).toEqual(antes.map((x) => x.c));
    expect(antes.some(({ c }) => /f[eé]rtil/i.test(c.nota))).toBe(true);
  });

  it('variacoes tem o mesmo formato dos textos padrao', () => {
    for (const g of ['SEM_OVULACAO', 'DIU_COBRE']) {
      expect(NOTAS_OVULATORIA_POR_GRUPO[g]).toHaveLength(NOTAS_OVULATORIA.length);
      expect(Object.keys(MOMENTOS_OVULATORIA[g]).sort()).toEqual(Object.keys(CONTEUDO_POR_FASE.OVULATORIA.momentos).sort());
    }
  });

  it('nome da fase: "Fase de Energia" so para quem nao ovula', () => {
    expect(nomeDaFase('OVULATORIA', 'ANTICONCEPCIONAL')).toBe('Fase de Energia');
    expect(nomeDaFase('OVULATORIA', 'MENOPAUSA')).toBe('Fase de Energia');
    expect(nomeDaFase('OVULATORIA', 'DIU_HORMONAL')).toBe('Fase de Energia');
    expect(nomeDaFase('OVULATORIA', 'DIU_COBRE')).toBe('Fase Ovulatória');
    expect(nomeDaFase('OVULATORIA', 'CICLO_REGULAR')).toBe('Fase Ovulatória');
    expect(nomeDaFase('LUTEA', 'ANTICONCEPCIONAL')).toBe('Fase Lútea');
  });
});
