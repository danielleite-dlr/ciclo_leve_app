import axios from 'axios';
import Constants from 'expo-constants';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { getToken, removeToken } from './storage';
import { sairCompras } from './compras';
import { limparLembrete } from './lembrete';
import { limparBloqueio } from './bloqueio';

// Base URL por ambiente:
// 1) app.json -> extra.apiUrl (mais "à prova de build")
// 2) EXPO_PUBLIC_API_URL (EAS env / Expo env)
// 3) fallback (localhost = EMULADOR/SIMULATOR, NUNCA device real)
const extraApiUrl = (Constants.expoConfig?.extra as any)?.apiUrl as string | undefined;
const envApiUrl = (process.env.EXPO_PUBLIC_API_URL || '').trim();

// IMPORTANTE: em APK, env pode vir vazio. Preferimos o valor embutido em app.config.js (extra.apiUrl).
const baseURL = (extraApiUrl || envApiUrl || '').trim() || 'http://localhost:3000/api/v1';

// eslint-disable-next-line no-console
console.log('[API] baseURL =', baseURL, '| extra?', !!extraApiUrl, '| env?', !!envApiUrl);

const api = axios.create({
  baseURL,
  timeout: 10000,
});

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Sessao expirada/invalida (token de 7 dias, sem refresh): em vez de cada tela mostrar
// "Token inválido" com dados vazios, encerra a sessao e manda para o login uma vez so.
// Rotas /auth/* ficam de fora: la o 401 significa senha errada e a propria tela trata.
let encerrandoSessao = false;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const url: string = error?.config?.url || '';
    const enviouToken = !!error?.config?.headers?.Authorization;

    if (status === 401 && enviouToken && !url.includes('/auth/')) {
      if (!encerrandoSessao) {
        encerrandoSessao = true;
        try {
          await removeToken();
          await Promise.allSettled([sairCompras(), limparLembrete(), limparBloqueio()]);
        } finally {
          router.replace('/(auth)/login');
          // Conta suspensa pelo painel admin: mostra o motivo em vez de "sessao expirada"
          if (error?.response?.data?.bloqueada) {
            Alert.alert('Conta suspensa', error.response.data.error);
          } else {
            Alert.alert('Sessão expirada', 'Por segurança, entre novamente na sua conta.');
          }
          setTimeout(() => {
            encerrandoSessao = false;
          }, 3000);
        }
      }
      // Nunca resolve: a tela que fez a chamada sera desmontada pelo redirect,
      // e assim ela nao mostra o proprio alerta de erro por cima.
      return new Promise(() => {});
    }

    return Promise.reject(error);
  }
);

/** A chamada nao chegou ao servidor (sem internet, rede instavel ou servidor fora do ar). */
export function semInternet(error: any) {
  return !!error?.isAxiosError && !error.response;
}

export const MSG_SEM_INTERNET = 'Não conseguimos conectar. Confira se o Wi-Fi ou os dados móveis estão ligados e tente de novo.';

/** Mensagem de erro para a usuaria: avisa quando e falta de internet; senao, usa a do servidor ou a padrao. */
export function mensagemErro(error: any, padrao: string) {
  if (semInternet(error)) {
    return error?.code === 'ECONNABORTED'
      ? 'O servidor demorou para responder. Confira sua internet e tente de novo.'
      : MSG_SEM_INTERNET;
  }
  const d = error?.response?.data;
  return d?.error || d?.message || d?.errors?.[0]?.message || padrao;
}

export default api;
