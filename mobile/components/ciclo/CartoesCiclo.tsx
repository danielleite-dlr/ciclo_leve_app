// Pecas das telas "Meu ciclo", "Historico" e "Detalhes do ciclo".
import { ReactNode } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Colors } from '@/constants/Colors';

export function Cartao({ children, onPress }: { children: ReactNode; onPress?: () => void }) {
  if (!onPress) return <View style={styles.cartao}>{children}</View>;
  return (
    <TouchableOpacity style={styles.cartao} onPress={onPress} activeOpacity={0.8} accessibilityRole="button">
      {children}
    </TouchableOpacity>
  );
}

/** Duracao com selo "Dentro / Fora do esperado" e o (i) que abre a explicacao. */
export function CartaoDuracao({
  titulo,
  valor,
  rotulo,
  dentro,
  texto,
  onInfo,
}: {
  titulo: string;
  valor: string;
  rotulo: string | null;
  dentro: boolean;
  texto?: string | null;
  onInfo?: () => void;
}) {
  return (
    <View style={styles.cartao}>
      <View style={styles.tituloLinha}>
        <Text style={styles.titulo}>{titulo}</Text>
        {onInfo ? (
          <TouchableOpacity onPress={onInfo} hitSlop={12} accessibilityLabel={`Saiba mais: ${titulo}`}>
            <MaterialIcons name="info-outline" size={22} color={Colors.textLight} />
          </TouchableOpacity>
        ) : null}
      </View>
      <View style={styles.valorLinha}>
        <Text style={styles.valor}>{valor}</Text>
        {rotulo ? (
          <View style={[styles.selo, dentro ? styles.seloDentro : styles.seloFora]}>
            <MaterialIcons
              name={dentro ? 'check-circle' : 'error-outline'}
              size={16}
              color={dentro ? Colors.accent.dark : '#B45309'}
            />
            <Text style={[styles.seloTexto, { color: dentro ? Colors.accent.dark : '#B45309' }]}>{rotulo}</Text>
          </View>
        ) : null}
      </View>
      {texto ? (
        <>
          <View style={styles.divisor} />
          <Text style={styles.texto}>{texto}</Text>
        </>
      ) : null}
    </View>
  );
}

/** Um ponto por dia do ciclo; os dias de menstruacao em rosa. */
export function PontosCiclo({ total, menstruacao }: { total: number; menstruacao: number }) {
  const n = Math.max(1, Math.min(total, 60));
  return (
    <View style={styles.pontos} accessibilityLabel={`${menstruacao} de ${total} dias com menstruação`}>
      {Array.from({ length: n }, (_, i) => (
        <View key={i} style={[styles.ponto, i < menstruacao ? styles.pontoMenstruacao : null]} />
      ))}
    </View>
  );
}

export function Vazio({ texto }: { texto: string }) {
  return (
    <View style={styles.cartao}>
      <Text style={styles.texto}>{texto}</Text>
    </View>
  );
}

export const estilosCiclo = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Colors.background },
  conteudo: { padding: 16, paddingBottom: 120, gap: 12 },
  nota: { fontSize: 13, color: Colors.textLight, lineHeight: 19, paddingHorizontal: 4 },
});

const styles = StyleSheet.create({
  cartao: { backgroundColor: Colors.surface, borderRadius: 20, padding: 18 },
  tituloLinha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { fontSize: 16, fontWeight: '800', color: Colors.text },
  valorLinha: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  valor: { fontSize: 34, fontWeight: '900', color: Colors.text },
  selo: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, marginBottom: 6 },
  seloDentro: { backgroundColor: Colors.accent.light },
  seloFora: { backgroundColor: '#FEF3C7' },
  seloTexto: { fontSize: 12, fontWeight: '800' },
  divisor: { height: 1, backgroundColor: Colors.background, marginVertical: 12 },
  texto: { fontSize: 14, color: Colors.text, lineHeight: 20 },
  pontos: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 12 },
  ponto: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#E5E7EB' },
  pontoMenstruacao: { backgroundColor: Colors.primary.DEFAULT },
});
