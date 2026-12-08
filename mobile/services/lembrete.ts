import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { addDays, format } from 'date-fns';

// Lembrete diario local (fica no aparelho, sem servidor). A preferencia e salva no SecureStore.

const KEY = 'cicloleve_lembrete';

export type LembretePref = { ativo: boolean; hora: number; minuto: number };
export const LEMBRETE_PADRAO: LembretePref = { ativo: false, hora: 9, minuto: 0 };

// Mostra a notificacao mesmo com o app aberto
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function lerLembrete(): Promise<LembretePref> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    return raw ? { ...LEMBRETE_PADRAO, ...JSON.parse(raw) } : LEMBRETE_PADRAO;
  } catch {
    return LEMBRETE_PADRAO;
  }
}

// Em vez de um gatilho DAILY (que nao da para pular), agenda um lembrete avulso por dia para os
// proximos DIAS_AGENDADOS dias. Assim, se os sintomas de hoje ja foram registrados, o lembrete de
// hoje e cancelado. A fila e refeita sempre que o app abre ou um registro e salvo
// (iOS aceita no maximo 64 notificacoes locais pendentes).
const NOTIF_PREFIX = 'lembrete-dia-';
const NOTIF_ID_ANTIGO = 'lembrete-diario'; // gatilho DAILY das versoes anteriores
const DIAS_AGENDADOS = 30;
const SINTOMAS_KEY = 'cicloleve_sintomas_registrados_em'; // AAAA-MM-DD do ultimo registro de sintomas

const diaLocal = (d: Date) => format(d, 'yyyy-MM-dd');

async function cancelarAgendados() {
  await Notifications.cancelScheduledNotificationAsync(NOTIF_ID_ANTIGO).catch(() => null);
  const agendadas = await Notifications.getAllScheduledNotificationsAsync().catch(() => []);
  await Promise.all(
    agendadas
      .filter((n) => n.identifier.startsWith(NOTIF_PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier).catch(() => null))
  );
}

async function agendar(pref: LembretePref) {
  await cancelarAgendados();
  if (!pref.ativo) return;

  const agora = new Date();
  const registradoHoje = (await SecureStore.getItemAsync(SINTOMAS_KEY).catch(() => null)) === diaLocal(agora);

  for (let i = 0; i < DIAS_AGENDADOS; i++) {
    if (i === 0 && registradoHoje) continue;
    const quando = addDays(agora, i);
    quando.setHours(pref.hora, pref.minuto, 0, 0);
    if (quando <= agora) continue;
    await Notifications.scheduleNotificationAsync({
      identifier: `${NOTIF_PREFIX}${diaLocal(quando)}`,
      content: {
        title: 'Como você está se sentindo hoje?',
        body: 'Leva menos de 1 minuto registrar seus sintomas.',
        data: { rota: '/(app)/registro' },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: quando },
    });
  }
}

// Reagendamentos em fila: evita duas chamadas cancelando/agendando ao mesmo tempo
let fila: Promise<unknown> = Promise.resolve();
function enfileirar<T>(fn: () => Promise<T>): Promise<T> {
  const p = fila.then(fn, fn);
  fila = p.catch(() => null);
  return p;
}

/** Salva a preferencia e (re)agenda. Retorna false se a permissao de notificacao foi negada. */
export function salvarLembrete(pref: LembretePref): Promise<boolean> {
  return enfileirar(async () => {
    if (pref.ativo) {
      const atual = await Notifications.getPermissionsAsync();
      const status = atual.granted ? atual : await Notifications.requestPermissionsAsync();
      if (!status.granted) {
        await cancelarAgendados();
        await SecureStore.setItemAsync(KEY, JSON.stringify({ ...pref, ativo: false }));
        return false;
      }
    }
    await agendar(pref);
    await SecureStore.setItemAsync(KEY, JSON.stringify(pref));
    return true;
  });
}

/**
 * Refaz a fila de lembretes (ao abrir o app e quando o status do dia muda).
 * Com sintomasHoje informado, guarda se hoje ja tem registro: se tiver, o lembrete de hoje nao toca.
 * Nao pede permissao: se ela foi retirada nas configuracoes, so deixa de agendar.
 */
export function atualizarLembrete(sintomasHoje?: boolean): Promise<void> {
  return enfileirar(async () => {
    if (sintomasHoje === true) await SecureStore.setItemAsync(SINTOMAS_KEY, diaLocal(new Date()));
    if (sintomasHoje === false) await SecureStore.deleteItemAsync(SINTOMAS_KEY).catch(() => null);

    const pref = await lerLembrete();
    if (!pref.ativo) return;
    const permissao = await Notifications.getPermissionsAsync().catch(() => null);
    if (!permissao?.granted) return;
    await agendar(pref);
  }).catch(() => undefined);
}

/** Desliga e remove o lembrete (ex.: ao sair da conta). */
export async function limparLembrete() {
  await enfileirar(async () => {
    await cancelarAgendados();
    await SecureStore.deleteItemAsync(KEY).catch(() => null);
    await SecureStore.deleteItemAsync(SINTOMAS_KEY).catch(() => null);
  }).catch(() => null);
}

export const formatarHora = (p: LembretePref) => `${String(p.hora).padStart(2, '0')}:${String(p.minuto).padStart(2, '0')}`;
