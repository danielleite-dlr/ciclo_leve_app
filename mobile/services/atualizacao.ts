import * as Updates from 'expo-updates';
import * as SecureStore from 'expo-secure-store';
import * as Application from 'expo-application';

// Primeira abertura de cada build instalada pela loja: espera ate 3s por um OTA e reinicia com ele,
// para o cadastro ja usar o codigo novo (ex.: padrao do lembrete). Nas demais aberturas nao espera
// nada: com fallbackToCacheTimeout 0 o expo-updates baixa em segundo plano e aplica na proxima.

const CHAVE = 'cicloleve_ota_primeira_abertura';
const LIMITE_MS = 3000;

/** Devolve true quando vai reiniciar o app com o OTA (nao precisa renderizar nada). */
export async function aplicarOtaNaPrimeiraAbertura(): Promise<boolean> {
  if (__DEV__ || !Updates.isEnabled) return false;
  try {
    const build = Application.nativeBuildVersion ?? 'sem-build';
    if ((await SecureStore.getItemAsync(CHAVE)) === build) return false;
    // Ja esta rodando um OTA (nao o codigo embutido): nada a esperar
    if (!Updates.isEmbeddedLaunch) {
      await SecureStore.setItemAsync(CHAVE, build);
      return false;
    }

    const baixou = await Promise.race([
      (async () => {
        const checagem = await Updates.checkForUpdateAsync();
        // So marca depois de conseguir checar: sem internet, tenta de novo na proxima abertura
        await SecureStore.setItemAsync(CHAVE, build);
        if (!checagem.isAvailable) return false;
        const resultado = await Updates.fetchUpdateAsync();
        return resultado.isNew;
      })(),
      new Promise<boolean>((ok) => setTimeout(() => ok(false), LIMITE_MS)),
    ]);
    // Se passar do limite, o download segue em segundo plano e vale na proxima abertura
    if (baixou) {
      await Updates.reloadAsync();
      return true;
    }
  } catch {
    // atualizacao nunca pode travar a abertura
  }
  return false;
}
