import * as SecureStore from 'expo-secure-store';

// Pedido de avaliacao na loja (In-App Review do Google Play / App Store).
// A janela e do sistema: aparece por cima da tela, sem sair do app, e a loja decide
// se mostra ou nao (tem cota por usuaria). Por isso nunca prometemos nada na tela
// nem tratamos a falha como erro.
//
// Regra: so depois de 5 registros diarios (habito formado = sentimento positivo)
// e no maximo uma vez por aparelho. Nada disso vai para o servidor.

const REGISTROS = 'cicloleve_avaliacao_registros';
const PEDIDA = 'cicloleve_avaliacao_pedida';

/** Registros diarios antes de pedir a avaliacao. */
export const MINIMO_REGISTROS = 5;

// expo-store-review quebra no import quando a build nao tem o modulo nativo
// (requireNativeModule lanca). Uma atualizacao OTA pode cair numa build dessas,
// entao carregamos so na hora de usar: sem o modulo, o app segue sem pedir nada.
function carregarStoreReview(): typeof import('expo-store-review') | null {
  try {
    return require('expo-store-review');
  } catch {
    return null;
  }
}

async function ler(chave: string) {
  try {
    return await SecureStore.getItemAsync(chave);
  } catch {
    return null;
  }
}

async function gravar(chave: string, valor: string) {
  try {
    await SecureStore.setItemAsync(chave, valor);
  } catch {
    // Sem espaco ou keystore indisponivel: perde a contagem, nunca quebra o fluxo.
  }
}

/** Conta mais um registro diario e devolve o total (1 no primeiro). */
export async function contarRegistro(): Promise<number> {
  const total = Number(await ler(REGISTROS)) + 1 || 1;
  await gravar(REGISTROS, String(total));
  return total;
}

/**
 * Pede a avaliacao se ja houver registros suficientes e ela nunca foi pedida.
 * Nao faz nada no resto dos casos. Nunca lanca erro: o retorno diz se a janela foi aberta.
 */
export async function pedirAvaliacaoSePuder(): Promise<boolean> {
  try {
    if ((await ler(PEDIDA)) === '1') return false;
    if (Number(await ler(REGISTROS)) < MINIMO_REGISTROS) return false;

    const StoreReview = carregarStoreReview();
    if (!StoreReview) return false;
    // isAvailableAsync: a plataforma tem a API. hasAction: ha uma loja para onde mandar.
    if (!(await StoreReview.isAvailableAsync()) || !(await StoreReview.hasAction())) return false;

    // Marca antes de abrir: se a loja engolir o pedido (cota), nao insistimos em outro dia.
    await gravar(PEDIDA, '1');
    // A janela e desenhada por cima da tela atual, sem mandar o app para o background:
    // nao precisa do semBloqueio (e o AppLock so trava depois de 10 min fora).
    await StoreReview.requestReview();
    return true;
  } catch {
    return false;
  }
}

/** Apaga a contagem e o pedido do aparelho (exclusao da conta). */
export async function limparAvaliacao() {
  try {
    await SecureStore.deleteItemAsync(REGISTROS);
    await SecureStore.deleteItemAsync(PEDIDA);
  } catch {
    // nada a fazer
  }
}
