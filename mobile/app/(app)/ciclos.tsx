import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Vazio, estilosCiclo } from '@/components/ciclo/CartoesCiclo';
import { Colors } from '@/constants/Colors';
import { useResumoCiclo } from '@/hooks/useResumoCiclo';
import { diaMes, dias, periodo } from '@/services/resumoCiclo';

// Historico (atalho da Home): ciclo atual e ciclo anterior. Cada um abre os detalhes.
export default function Ciclos() {
  const router = useRouter();
  const { resumo, carregando, erro } = useResumoCiclo();
  const detalhe = (tipo: 'atual' | 'anterior') => router.push({ pathname: '/(app)/ciclo-detalhe', params: { tipo } });

  const atual = resumo?.cicloAtual;
  const anterior = resumo?.cicloAnterior;

  return (
    <View style={estilosCiclo.tela}>
      <ScreenHeader title="Histórico" />
      {carregando ? (
        <ActivityIndicator color={Colors.primary.DEFAULT} style={{ marginTop: 40 }} />
      ) : erro || !resumo ? (
        <View style={estilosCiclo.conteudo}>
          <Vazio texto="Não foi possível carregar seu histórico agora. Tente de novo em instantes." />
        </View>
      ) : (
        <ScrollView contentContainerStyle={estilosCiclo.conteudo}>
          <View style={styles.lista}>
            {atual ? (
              <Linha
                titulo={`Ciclo atual: dia ${atual.dia}`}
                sub={atual.inicioEstimado ? 'Início estimado no cadastro' : `Começou em ${diaMes(atual.inicio)}`}
                onPress={() => detalhe('atual')}
              />
            ) : null}
            {anterior ? (
              <Linha
                titulo={`Ciclo anterior: ${dias(anterior.dias)}`}
                sub={periodo(anterior.inicio, anterior.fim)}
                onPress={() => detalhe('anterior')}
                ultima
              />
            ) : (
              <View style={[styles.linha, styles.ultima]}>
                <View style={styles.flex1}>
                  <Text style={styles.titulo}>Ciclo anterior</Text>
                  <Text style={styles.sub}>Aparece aqui quando você registrar sua próxima menstruação.</Text>
                </View>
              </View>
            )}
          </View>

          <TouchableOpacity style={styles.todas} onPress={() => router.push('/(app)/historico')} activeOpacity={0.8}>
            <MaterialIcons name="list" size={20} color={Colors.primary.dark} />
            <Text style={styles.todasTexto}>Ver todas as menstruações</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
}

function Linha({ titulo, sub, onPress, ultima }: { titulo: string; sub: string; onPress: () => void; ultima?: boolean }) {
  return (
    <TouchableOpacity style={[styles.linha, ultima && styles.ultima]} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.ponto} />
      <View style={styles.flex1}>
        <Text style={styles.titulo}>{titulo}</Text>
        <Text style={styles.sub}>{sub}</Text>
      </View>
      <MaterialIcons name="chevron-right" size={22} color={Colors.textLight} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  lista: { backgroundColor: Colors.surface, borderRadius: 20, overflow: 'hidden' },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.background,
  },
  ultima: { borderBottomWidth: 0 },
  ponto: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.primary.DEFAULT },
  titulo: { fontSize: 16, fontWeight: '800', color: Colors.text },
  sub: { fontSize: 13, color: Colors.textLight, marginTop: 2 },
  todas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: Colors.primary.light,
  },
  todasTexto: { color: Colors.primary.dark, fontWeight: '800', fontSize: 15 },
});
