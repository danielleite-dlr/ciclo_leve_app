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
          Alert.alert('Sessão expirada', 'Por segurança, entre novamente na sua conta.');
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

export default api;
