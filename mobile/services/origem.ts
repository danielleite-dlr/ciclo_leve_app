import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import Constants, { ExecutionEnvironment } from 'expo-constants';

// Origem da instalacao. O link da Play Store que a divulgacao usa leva
// "referrer=utm_source%3D...": a Play guarda isso e entrega ao app pelo Install Referrer.
// Lemos uma vez, guardamos, e mandamos no cadastro para o painel admin comparar canais
// (quantas de cada origem registram, testam e pagam). Nao e dado de saude: e so de onde veio.
//
// A biblioteca e nativa: entra no app so na proxima build da loja. Por isso o require e
// tardio e protegido: numa build antiga (ou no Expo Go) ela nao existe e nada quebra, so
// nao ha origem para mandar.

const CHAVE = 'cicloleve_origem_referrer';
/** Marcador gravado quando a Play respondeu e nao havia referrer: nao vale tentar de novo. */
const NENHUM = '-';
const ESPERA_MS = 5000;

type InfoReferrer = { installReferrer?: string | null } | null | undefined;
type Lib = {
  PlayInstallReferrer: {
    getInstallReferrerInfo(cb: (info: InfoReferrer, erro: unknown) => void): void;
  };
};

function carregarLib(): Lib | null {
  try {
    const lib = require('react-native-play-install-referrer') as Lib;
    return lib?.PlayInstallReferrer ? lib : null;
  } catch {
    return null;
  }
}

/** Pergunta a Play uma vez; resolve null se der erro ou demorar demais (sem cachear). */
function perguntarPlay(lib: Lib): Promise<{ ok: boolean; referrer: string | null }> {
  return new Promise((resolve) => {
    let respondido = false;
    const timer = setTimeout(() => {
      if (!respondido) { respondido = true; resolve({ ok: false, referrer: null }); }
    }, ESPERA_MS);
    try {
      lib.PlayInstallReferrer.getInstallReferrerInfo((info, erro) => {
        if (respondido) return;
        respondido = true;
        clearTimeout(timer);
        if (erro) return resolve({ ok: false, referrer: null });
        const r = typeof info?.installReferrer === 'string' ? info.installReferrer.trim() : '';
        resolve({ ok: true, referrer: r ? r.slice(0, 500) : null });
      });
    } catch {
      if (!respondido) { respondido = true; clearTimeout(timer); resolve({ ok: false, referrer: null }); }
    }
  });
}

let emMemoria: string | null | undefined;

/**
 * Le e guarda o referrer da instalacao. Chamar na abertura do app; e barato e nunca lanca.
 * So Android com build da loja: no iOS, na web e no Expo Go nao faz nada.
 */
export async function carregarOrigem(): Promise<void> {
  if (Platform.OS !== 'android' || Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return;
  try {
    const salvo = await SecureStore.getItemAsync(CHAVE);
    if (salvo !== null) {
      emMemoria = salvo === NENHUM ? null : salvo;
      return;
    }
    const lib = carregarLib();
    if (!lib) return;
    const { ok, referrer } = await perguntarPlay(lib);
    // Falhou ou demorou: tenta de novo na proxima abertura, sem gravar nada
    if (!ok) return;
    emMemoria = referrer;
    await SecureStore.setItemAsync(CHAVE, referrer ?? NENHUM);
  } catch {
    // origem nunca pode atrapalhar o app
  }
}

/** Campo "origem" do cadastro, ou undefined quando nao ha referrer conhecido. */
export async function origemParaCadastro(): Promise<{ referrer: string } | undefined> {
  try {
    if (emMemoria === undefined) {
      const salvo = await SecureStore.getItemAsync(CHAVE);
      emMemoria = salvo === null || salvo === NENHUM ? null : salvo;
    }
    return emMemoria ? { referrer: emMemoria } : undefined;
  } catch {
    return undefined;
  }
}
