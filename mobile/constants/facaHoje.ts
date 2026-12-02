// Detalhe de um item do "Faca hoje", aberto ao tocar nele na Home.
// O conteudo vem da API (insight.facaHojeDetalhes, mesma ordem de facaHoje), definido em
// backend/src/constants/conteudo-diario.ts. So os itens que o app troca por sintoma
// (services/dicaDoDia.ts) tem o detalhe definido no proprio app, junto do texto deles.

export type DetalheDica =
  | { tipo: 'comida' | 'movimento'; ideal: string; moderada: string; facil: string }
  | { tipo: 'descanso'; porque: string };

/** Valida o detalhe vindo da API; qualquer coisa fora do formato vira null (item sem toque). */
export function detalheValido(d: unknown): DetalheDica | null {
  if (!d || typeof d !== 'object') return null;
  const x = d as Record<string, unknown>;
  const texto = (v: unknown) => typeof v === 'string' && v.trim() !== '';
  if ((x.tipo === 'comida' || x.tipo === 'movimento') && texto(x.ideal) && texto(x.moderada) && texto(x.facil)) {
    return { tipo: x.tipo, ideal: x.ideal as string, moderada: x.moderada as string, facil: x.facil as string };
  }
  if (x.tipo === 'descanso' && texto(x.porque)) return { tipo: 'descanso', porque: x.porque as string };
  return null;
}
