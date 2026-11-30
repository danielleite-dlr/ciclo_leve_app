import {
  calcularSintomasPorFase,
  calcularVariabilidade,
  faseNaData,
  listarInicios,
  HistoricoBase,
  PerfilBase,
  RegistroBase,
} from '../src/services/padroes.service';

const DIA = 86400000;
const d = (s: string) => new Date(`${s}T00:00:00.000Z`);
const mais = (base: Date, n: number) => new Date(base.getTime() + n * DIA);

// Historico com inicios em sequencia; cada ciclo fechado ganha duracaoDias = distancia ate o proximo.
function historicoDe(inicio: string, tamanhos: number[], sangramento = 5): HistoricoBase[] {
  const datas = [d(inicio)];
  for (const t of tamanhos) datas.push(mais(datas[datas.length - 1], t));
  return datas.map((data, i) => ({ dataInicio: data, duracaoDias: tamanhos[i] ?? null, duracaoSangramento: sangramento }));
}

function perfilDe(historico: HistoricoBase[], duracaoCiclo = 28): PerfilBase {
  const ultima = historico.reduce((a, b) => (a.dataInicio > b.dataInicio ? a : b));
  return { duracaoCiclo, duracaoSangramento: 5, dataUltimaMenstruacao: ultima.dataInicio };
}

describe('calcularVariabilidade', () => {
  it('sem historico: poucos dados e margem padrao de 3 dias', () => {
    const perfil = { duracaoCiclo: 28, duracaoSangramento: 5, dataUltimaMenstruacao: d('2026-11-01') };
    const v = calcularVariabilidade(perfil, []);
    expect(v.classificacao).toBe('POUCOS_DADOS');
    expect(v.desvioPadrao).toBeNull();
    expect(v.proximaMenstruacao).toEqual({
      prevista: '2026-11-29',
      janelaInicio: '2026-11-26',
      janelaFim: '2026-12-02',
      margemDias: 3,
    });
  });

  it('ciclos estaveis: regular e margem minima de 1 dia', () => {
    const h = historicoDe('2026-05-01', [28, 28, 29, 28]);
    const v = calcularVariabilidade(perfilDe(h), h);
    expect(v.classificacao).toBe('REGULAR');
    expect(v.ciclosConsiderados).toBe(4);
    expect(v.menorCiclo).toBe(28);
    expect(v.maiorCiclo).toBe(29);
    expect(v.proximaMenstruacao.margemDias).toBe(1);
  });

  it('ciclos variaveis: amplitude > 7 e margem pelo desvio padrao', () => {
    const h = historicoDe('2026-03-01', [24, 34, 26, 35, 28]);
    const v = calcularVariabilidade(perfilDe(h, 29), h);
    expect(v.classificacao).toBe('VARIAVEL');
    expect(v.amplitude).toBe(11);
    expect(v.desvioPadrao).toBe(4.9);
    expect(v.proximaMenstruacao.margemDias).toBe(5);
  });

  it('ignora ciclos fora de 21-45 dias e usa no maximo os 6 mais recentes', () => {
    const h = historicoDe('2025-10-01', [60, 30, 30, 30, 30, 30, 30, 15]);
    const v = calcularVariabilidade(perfilDe(h), h);
    expect(v.ciclosConsiderados).toBe(6);
    expect(v.duracaoMedia).toBe(30);
  });
});

describe('faseNaData', () => {
  const h = historicoDe('2026-09-01', [30, 26]); // ciclos fechados de 30 e 26 dias
  const perfil = perfilDe(h, 28);
  const inicios = listarInicios(perfil, h);

  it('usa o tamanho real do ciclo ja fechado', () => {
    // Ciclo de 30 dias: ovulacao no dia 16, janela 11-17
    expect(faseNaData(mais(d('2026-09-01'), 9), perfil, inicios)?.fase).toBe('FOLICULAR'); // dia 10
    expect(faseNaData(mais(d('2026-09-01'), 10), perfil, inicios)?.fase).toBe('OVULATORIA'); // dia 11
    expect(faseNaData(mais(d('2026-09-01'), 29), perfil, inicios)?.fase).toBe('LUTEA'); // dia 30
  });

  it('volta para MENSTRUAL no inicio seguinte', () => {
    expect(faseNaData(d('2026-10-01'), perfil, inicios)).toMatchObject({ fase: 'MENSTRUAL', diaCiclo: 1 });
  });

  it('antes da primeira menstruacao conhecida ou com atraso longo: sem fase', () => {
    expect(faseNaData(d('2026-08-20'), perfil, inicios)).toBeNull();
    const ultima = perfil.dataUltimaMenstruacao;
    expect(faseNaData(mais(ultima, 27 + 7), perfil, inicios)?.fase).toBe('LUTEA');
    expect(faseNaData(mais(ultima, 27 + 8), perfil, inicios)).toBeNull();
  });
});

describe('calcularSintomasPorFase', () => {
  // 3 ciclos de 28 dias; inchaco forte na lutea (dias 22-28), leve no resto
  const h = historicoDe('2026-06-01', [28, 28, 28]);
  const perfil = perfilDe(h);
  const registros: RegistroBase[] = [];
  for (let c = 0; c < 3; c++) {
    for (let dia = 1; dia <= 28; dia++) {
      const data = mais(d('2026-06-01'), c * 28 + dia - 1);
      registros.push({
        dataRegistro: data,
        inchaco: dia >= 16 ? 3 : 0,
        fomeCompulsao: 1,
        humorIrritacao: null,
        qualidadeSono: dia % 2,
      });
    }
  }

  const r = calcularSintomasPorFase(perfil, h, registros);

  it('agrupa os registros pela fase real', () => {
    expect(r.registrosConsiderados).toBe(84);
    const lutea = r.fases.find((f) => f.fase === 'LUTEA')!;
    expect(lutea.registros).toBe(39); // dias 16-28
    expect(lutea.medias.inchaco).toBe(3);
    expect(lutea.medias.humorIrritacao).toBeNull();
  });

  it('destaca so sintomas que destoam entre as fases', () => {
    expect(r.destaques.map((x) => x.sintoma)).toEqual(['inchaco']);
    expect(r.destaques[0]).toMatchObject({ fase: 'LUTEA', media: 3, mediaOutrasFases: 0 });
  });

  it('sem registros suficientes nao gera destaques', () => {
    const poucos = calcularSintomasPorFase(perfil, h, registros.slice(60, 64));
    expect(poucos.destaques).toEqual([]);
  });
});
