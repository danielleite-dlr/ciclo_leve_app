// Dois atalhos da Home no lugar da antiga ilustracao decorativa: "Meu ciclo" e "Historico".
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/Text';
import { Colors } from '@/constants/Colors';

export function AtalhosCiclo() {
  const router = useRouter();
  return (
    <View style={styles.linha}>
      <Atalho
        icone="donut-large"
        titulo="Meu ciclo"
        texto="Duração do ciclo e da menstruação"
        onPress={() => router.push('/(app)/meu-ciclo')}
      />
      <Atalho
        icone="history"
        titulo="Histórico"
        texto="Ciclo atual e anterior"
        onPress={() => router.push('/(app)/ciclos')}
      />
    </View>
  );
}

function Atalho({
  icone,
  titulo,
  texto,
  onPress,
}: {
  icone: keyof typeof MaterialIcons.glyphMap;
  titulo: string;
  texto: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.atalho} onPress={onPress} activeOpacity={0.85} accessibilityRole="button">
      <View style={styles.icone}>
        <MaterialIcons name={icone} size={24} color={Colors.primary.dark} />
      </View>
      <Text style={styles.titulo}>{titulo}</Text>
      <Text style={styles.texto}>{texto}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', gap: 12, marginTop: 4, marginBottom: 20 },
  atalho: { flex: 1, backgroundColor: Colors.surface, borderRadius: 24, padding: 16, minHeight: 132 },
  icone: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary.light,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  titulo: { fontSize: 16, fontWeight: '800', color: Colors.text },
  texto: { fontSize: 12, color: Colors.textLight, marginTop: 4, lineHeight: 16 },
});
