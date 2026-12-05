import { Linking, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { ScreenHeader } from '@/components/ScreenHeader';
import { estilosCiclo } from '@/components/ciclo/CartoesCiclo';
import { Colors } from '@/constants/Colors';
import { SOBRE, TemaSobre } from '@/constants/sobreCiclo';

// Explicacao da duracao do ciclo ou da menstruacao, com as referencias medicas.
export default function SobreCiclo() {
  const { tema } = useLocalSearchParams<{ tema?: string }>();
  const conteudo = SOBRE[(tema === 'menstruacao' ? 'menstruacao' : 'ciclo') as TemaSobre];

  return (
    <View style={estilosCiclo.tela}>
      <ScreenHeader title={conteudo.titulo} />
      <ScrollView contentContainerStyle={estilosCiclo.conteudo}>
        {conteudo.secoes.map((s) => (
          <View key={s.titulo} style={styles.cartao}>
            <Text style={styles.titulo}>{s.titulo}</Text>
            {s.paragrafos?.map((p, i) => (
              <Text key={i} style={styles.paragrafo}>
                {p}
              </Text>
            ))}
            {s.itens?.map((item) => (
              <View key={item} style={styles.item}>
                <Text style={styles.marcador}>•</Text>
                <Text style={styles.itemTexto}>{item}</Text>
              </View>
            ))}
          </View>
        ))}

        <View style={styles.cartao}>
          <Text style={styles.titulo}>Referências</Text>
          {conteudo.referencias.map((r, i) => (
            <TouchableOpacity
              key={r.url}
              onPress={() => Linking.openURL(r.url)}
              style={styles.referencia}
              accessibilityRole="link"
            >
              <Text style={styles.referenciaTexto}>
                {i + 1}. {r.texto}
              </Text>
              <View style={styles.link}>
                <Text style={styles.linkTexto}>Abrir fonte</Text>
                <MaterialIcons name="open-in-new" size={14} color={Colors.primary.dark} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={estilosCiclo.nota}>
          Estas informações são educativas e não substituem a consulta com um profissional de saúde.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: { backgroundColor: Colors.surface, borderRadius: 20, padding: 18, gap: 8 },
  titulo: { fontSize: 16, fontWeight: '800', color: Colors.text },
  paragrafo: { fontSize: 14, color: Colors.text, lineHeight: 21 },
  item: { flexDirection: 'row', gap: 8 },
  marcador: { fontSize: 14, color: Colors.primary.DEFAULT, lineHeight: 21, fontWeight: '900' },
  itemTexto: { flex: 1, fontSize: 14, color: Colors.text, lineHeight: 21 },
  referencia: { paddingVertical: 6 },
  referenciaTexto: { fontSize: 12, color: Colors.textLight, lineHeight: 18 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  linkTexto: { fontSize: 12, fontWeight: '800', color: Colors.primary.dark },
});
