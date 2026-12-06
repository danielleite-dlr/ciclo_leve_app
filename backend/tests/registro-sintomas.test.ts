import { limparNotas, limparSintomas, MAX_NOTAS } from '../src/services/registro.service';

describe('limparSintomas', () => {
  it('mantem so chaves conhecidas, sem repetir', () => {
    expect(limparSintomas(['colica', 'xyz', 'colica', 'acne', 3])).toEqual(['colica', 'acne']);
  });
  it('lista vazia limpa os sintomas do dia', () => {
    expect(limparSintomas([])).toEqual([]);
  });
  it('sem lista nao mexe (undefined)', () => {
    expect(limparSintomas(undefined)).toBeUndefined();
    expect(limparSintomas('colica')).toBeUndefined();
  });
});

describe('limparNotas', () => {
  it('apara e limita o tamanho', () => {
    expect(limparNotas('  oi  ')).toBe('oi');
    expect(limparNotas('a'.repeat(MAX_NOTAS + 50))).toHaveLength(MAX_NOTAS);
  });
  it('texto vazio apaga (null) e ausente nao mexe (undefined)', () => {
    expect(limparNotas('   ')).toBeNull();
    expect(limparNotas(null)).toBeNull();
    expect(limparNotas(undefined)).toBeUndefined();
  });
});
