import { create } from 'zustand';

// Respostas do onboarding. Ficam so na memoria ate a conta ser criada (ou, na edicao, ate salvar).

export type Regularidade = 'SIM' | 'NAO' | 'NAO_SEI';
export type Situacao = 'NENHUMA' | 'ANTICONCEPCIONAL' | 'DIU_HORMONAL' | 'DIU_COBRE' | 'MENOPAUSA';
export type ModoCiclo = 'CICLO_REGULAR' | 'CICLO_IRREGULAR' | 'MENOPAUSA' | 'ANTICONCEPCIONAL' | 'DIU_HORMONAL' | 'DIU_COBRE';

export interface OnboardingState {
  nome: string;
  objetivos: string[];
  regularidade: Regularidade | null;
  situacao: Situacao | null;
  dataUltimaMenstruacao: Date | null;
  naoLembraData: boolean;
  duracaoSangramento: number;
  duracaoCiclo: number;
  naoSabeDuracao: boolean;
  anoNascimento: number | null;
  alturaCm: number | null;
  pesoKg: number | null;
  lembreteAtivo: boolean;
  lembreteHora: number;

  // true depois de carregar o que ja esta salvo no perfil (edicao)
  hidratado: boolean;

  setDado: <K extends keyof OnboardingState>(key: K, value: OnboardingState[K]) => void;
  preencher: (dados: Partial<OnboardingState>) => void;
  reset: () => void;
}

const initialState = {
  nome: '',
  objetivos: [] as string[],
  regularidade: null,
  situacao: null,
  dataUltimaMenstruacao: null,
  naoLembraData: false,
  duracaoSangramento: 5,
  duracaoCiclo: 28,
  naoSabeDuracao: false,
  anoNascimento: null,
  alturaCm: null,
  pesoKg: null,
  lembreteAtivo: true, // "Sim" ja vem marcado: e a opcao que queremos que a usuaria escolha
  lembreteHora: 9,
  hidratado: false,
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  ...initialState,
  setDado: (key, value) => set((state) => ({ ...state, [key]: value })),
  preencher: (dados) => set((state) => ({ ...state, ...dados })),
  reset: () => set(initialState),
}));

/** Converte as respostas no modo de ciclo que o backend usa. */
export function modoCicloDe(s: Pick<OnboardingState, 'regularidade' | 'situacao'>): ModoCiclo {
  if (s.situacao === 'ANTICONCEPCIONAL') return 'ANTICONCEPCIONAL';
  if (s.situacao === 'MENOPAUSA') return 'MENOPAUSA';
  // DIU: a regularidade (so perguntada no de cobre) vai separada, em cicloRegular.
  if (s.situacao === 'DIU_HORMONAL') return 'DIU_HORMONAL';
  if (s.situacao === 'DIU_COBRE') return 'DIU_COBRE';
  return s.regularidade === 'SIM' ? 'CICLO_REGULAR' : 'CICLO_IRREGULAR';
}

/** Volta do modo de ciclo salvo para as respostas (edicao). */
export function respostasDe(modo: ModoCiclo | string, cicloRegular?: boolean): { regularidade: Regularidade; situacao: Situacao } {
  if (modo === 'ANTICONCEPCIONAL') return { situacao: 'ANTICONCEPCIONAL', regularidade: cicloRegular ? 'SIM' : 'NAO_SEI' };
  if (modo === 'MENOPAUSA') return { situacao: 'MENOPAUSA', regularidade: 'NAO' };
  if (modo === 'DIU_HORMONAL') return { situacao: 'DIU_HORMONAL', regularidade: 'NAO' };
  if (modo === 'DIU_COBRE') return { situacao: 'DIU_COBRE', regularidade: cicloRegular ? 'SIM' : 'NAO' };
  return { situacao: 'NENHUMA', regularidade: modo === 'CICLO_REGULAR' ? 'SIM' : 'NAO' };
}
