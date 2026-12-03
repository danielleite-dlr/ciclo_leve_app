import { Modal, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import type { DetalheDica } from '@/constants/facaHoje';

// Abre ao tocar num item do "Faca hoje" na Home.
// Comida e movimento: tres opcoes, da ideal a que da para fazer com o que tem em casa.
// Descanso: uma leitura curta sobre por que a dica ajuda.

const CABECALHO = {
  comida: { icone: 'restaurant', rotulo: 'Alimentação', sub: 'Escolha a opção que cabe no seu dia.' },
  movimento: { icone: 'directions-run', rotulo: 'Movimento', sub: 'Escolha a opção que cabe no seu dia.' },
  descanso: { icone: 'self-improvement', rotulo: 'Descanso e cuidado', sub: 'Por que essa dica ajuda' },
} as const;

const NIVEIS = {
  comida: [
    { chave: 'ideal', rotulo: 'Ideal', ajuda: 'A sugestão do dia' },
    { chave: 'moderada', rotulo: 'Alternativa', ajuda: 'Fácil de achar no mercado' },
    { chave: 'facil', rotulo: 'Tem em casa', ajuda: 'Com o que quase todo mundo tem' },
  ],
  movimento: [
    { chave: 'ideal', rotulo: 'Ideal', ajuda: 'A sugestão do dia' },
    { chave: 'moderada', rotulo: 'Alternativa', ajuda: 'Mais curta ou mais simples' },
    { chave: 'facil', rotulo: 'Em casa', ajuda: 'Sem sair de casa e sem equipamento' },
  ],
} as const;

export type DicaAberta = { texto: string; detalhe: DetalheDica };

export function FacaHojeSheet({ aberta, onClose }: { aberta: DicaAberta | null; onClose: () => void }) {
  const detalhe = aberta?.detalhe ?? null;
  const cab = detalhe ? CABECALHO[detalhe.tipo] : null;

  return (
    <Modal visible={!!aberta} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Fechar" />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        {detalhe && cab ? (
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            <View style={styles.tag}>
              <MaterialIcons name={cab.icone} size={16} color={Colors.primary.dark} />
              <Text style={styles.tagText}>{cab.rotulo}</Text>
            </View>

            {detalhe.tipo === 'descanso' ? (
              <>
                <Text style={styles.title}>{aberta?.texto}</Text>
                <Text style={styles.sub}>{cab.sub}</Text>
                <Text style={styles.leitura}>{detalhe.porque}</Text>
              </>
            ) : (
              <>
                <Text style={styles.title}>Três jeitos de fazer hoje</Text>
                <Text style={styles.sub}>{cab.sub}</Text>
                <View style={styles.opcoes}>
                  {NIVEIS[detalhe.tipo].map((n, i) => (
                    <View key={n.chave} style={[styles.opcao, i === 0 && styles.opcaoIdeal]}>
                      <View style={styles.opcaoTopo}>
                        <View style={[styles.badge, i === 0 && styles.badgeIdeal]}>
                          <Text style={[styles.badgeText, i === 0 && styles.badgeTextIdeal]}>{n.rotulo}</Text>
                        </View>
                        <Text style={styles.ajuda}>{n.ajuda}</Text>
                      </View>
                      <Text style={styles.opcaoTexto}>{detalhe[n.chave]}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            <TouchableOpacity style={styles.primary} onPress={onClose} activeOpacity={0.85}>
              <Text style={styles.primaryText}>Entendi</Text>
            </TouchableOpacity>
          </ScrollView>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(17,24,19,0.35)' },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 36,
    maxHeight: '85%',
  },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: Colors.border, marginBottom: 16 },
  tag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary.light,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 12,
  },
  tagText: { fontSize: 12, fontWeight: '800', color: Colors.primary.dark },
  title: { fontSize: 20, fontWeight: '900', color: Colors.text, marginBottom: 4 },
  sub: { fontSize: 14, color: Colors.textLight, marginBottom: 16 },
  leitura: { fontSize: 16, color: Colors.text, lineHeight: 25, marginBottom: 8 },
  opcoes: { gap: 10, marginBottom: 4 },
  opcao: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  opcaoIdeal: { backgroundColor: Colors.surface, borderColor: Colors.primary.light, borderWidth: 1.5 },
  opcaoTopo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: Colors.surface },
  badgeIdeal: { backgroundColor: Colors.primary.DEFAULT },
  badgeText: { fontSize: 11, fontWeight: '900', color: Colors.text },
  badgeTextIdeal: { color: Colors.onPrimary },
  ajuda: { fontSize: 12, color: Colors.textLight, flexShrink: 1 },
  opcaoTexto: { fontSize: 15, fontWeight: '700', color: Colors.text, lineHeight: 21 },
  primary: {
    marginTop: 16,
    backgroundColor: Colors.primary.DEFAULT,
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryText: { color: Colors.onPrimary, fontSize: 17, fontWeight: '900' },
});
