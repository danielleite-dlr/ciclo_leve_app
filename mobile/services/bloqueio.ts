import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Bloqueio do app com biometria (Face ID/Touch ID/digital) ou o codigo do aparelho.
// A preferencia fica so no aparelho.

const KEY = 'cicloleve_bloqueio';

/** Tempo fora do app sem pedir a biometria de novo (como nos apps de banco). */
export const TOLERANCIA_MS = 10 * 60 * 1000;

// Fluxos do proprio app que abrem uma tela do sistema por cima (compra do Google Play,
// compartilhar o relatorio): voltar deles nunca pede a biometria, mesmo que demore.
let fluxosExternos = 0;
export const emFluxoExterno = () => fluxosExternos > 0;

/** Roda `fn` sem que a saida para a tela do sistema trave o app. */
export async function semBloqueio<T>(fn: () => Promise<T>): Promise<T> {
  fluxosExternos++;
  try {
    return await fn();
  } finally {
    // o 'active' da volta pode chegar logo depois da promessa resolver
    setTimeout(() => { fluxosExternos--; }, 1000);
  }
}

export async function bloqueioAtivo(): Promise<boolean> {
  try {
    return (await SecureStore.getItemAsync(KEY)) === '1';
  } catch {
    return false;
  }
}

/** Nome amigavel do metodo disponivel (para os textos da tela).
 *  "Face ID"/"Touch ID" sao nomes da Apple: no Android usamos os nomes genericos. */
export async function nomeDoMetodo(): Promise<string> {
  const tipos: LocalAuthentication.AuthenticationType[] = await LocalAuthentication.supportedAuthenticationTypesAsync().catch(() => []);
  const ios = Platform.OS === 'ios';
  if (tipos.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) return ios ? 'Face ID' : 'reconhecimento facial';
  if (tipos.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) return ios ? 'Touch ID' : 'digital';
  if (tipos.includes(LocalAuthentication.AuthenticationType.IRIS)) return 'íris';
  return 'código do aparelho';
}

export async function autenticar(motivo = 'Desbloquear o CicloLeve'): Promise<boolean> {
  const res = await LocalAuthentication.authenticateAsync({
    promptMessage: motivo,
    cancelLabel: 'Cancelar',
    disableDeviceFallback: false, // permite usar o codigo do aparelho se a biometria falhar
  });
  return res.success;
}

/** Liga/desliga. Para ligar, exige que o aparelho tenha bloqueio configurado e confirma a identidade. */
export async function definirBloqueio(ativo: boolean): Promise<{ ok: boolean; motivo?: string }> {
  if (ativo) {
    const temSeguranca = await LocalAuthentication.getEnrolledLevelAsync().catch(() => LocalAuthentication.SecurityLevel.NONE);
    if (temSeguranca === LocalAuthentication.SecurityLevel.NONE) {
      return { ok: false, motivo: 'Configure um código ou biometria nos Ajustes do aparelho para usar o bloqueio.' };
    }
    if (!(await autenticar('Confirme para ativar o bloqueio'))) {
      return { ok: false, motivo: 'Não foi possível confirmar sua identidade. Tente novamente.' };
    }
    await SecureStore.setItemAsync(KEY, '1');
  } else {
    // O app ja esta desbloqueado nesse momento; nao precisa pedir a biometria de novo.
    await SecureStore.deleteItemAsync(KEY);
  }
  return { ok: true };
}

export async function limparBloqueio() {
  await SecureStore.deleteItemAsync(KEY).catch(() => null);
}
