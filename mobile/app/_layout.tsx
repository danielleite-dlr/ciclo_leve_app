import { useEffect, useState } from 'react';
import { Slot, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { FONTES } from '@/components/ui/Text';
import { AppLock } from '@/components/AppLock';
import { AssinaturaProvider } from '@/contexts/AssinaturaContext';
import { iniciarMonitoramento, registrarTela } from '@/services/monitoramento';
import { avisarAbertura } from '@/services/instalacao';
import { carregarOrigem } from '@/services/origem';
import { aplicarOtaNaPrimeiraAbertura } from '@/services/atualizacao';
import '../global.css';

// Relatorio de falhas: liga antes de qualquer tela renderizar
iniciarMonitoramento();

export default function RootLayout() {
  // Nome da rota sem os ids (ex.: "(app)/conteudo/[id]"), para o Analytics contar telas e nao itens
  const segmentos = useSegments();
  const tela = segmentos.join('/') || 'inicio';
  useEffect(() => registrarTela(tela), [tela]);
  // Primeira abertura de uma build da loja: espera o OTA (ate 3s). Nas outras abre na hora.
  const [otaPronto, setOtaPronto] = useState(false);
  useEffect(() => {
    aplicarOtaNaPrimeiraAbertura().then((reiniciando) => {
      if (!reiniciando) setOtaPronto(true);
    });
  }, []);
  // Primeira abertura depois de instalar ou atualizar (depois do OTA, para nao avisar duas vezes)
  useEffect(() => {
    if (!otaPronto) return;
    avisarAbertura();
    // Le de onde veio a instalacao (utm da Play) para mandar no cadastro
    carregarOrigem();
  }, [otaPronto]);
  // Roboto embutida (ver components/ui/Text.tsx). Vem do proprio app, carrega em milissegundos.
  // Se falhar, segue com a fonte do sistema em vez de travar a abertura.
  const [fontesOk, erroFontes] = useFonts(FONTES);
  if ((!fontesOk && !erroFontes) || !otaPronto) return null;

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <AppLock>
          <AssinaturaProvider>
            <Slot />
          </AssinaturaProvider>
        </AppLock>
        {/* O app so tem tema claro: texto escuro na barra de status mesmo com o celular no modo escuro. */}
        <StatusBar style="dark" />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
});
