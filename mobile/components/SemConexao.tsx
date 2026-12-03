import { useState } from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';

/** Tela cheia para quando os dados nao carregaram (sem internet ou servidor fora do ar). */
export function SemConexao({
  mensagem,
  semInternet = true,
  onTentar,
}: {
  mensagem: string;
  semInternet?: boolean;
  onTentar: () => Promise<unknown> | void;
}) {
  const [tentando, setTentando] = useState(false);

  const tentar = async () => {
    setTentando(true);
    try {
      await onTentar();
    } finally {
      setTentando(false);
    }
  };

  return (
    <View style={styles.tela}>
      <View style={styles.icone}>
        <MaterialIcons name={semInternet ? 'wifi-off' : 'error-outline'} size={40} color={Colors.primary.DEFAULT} />
      </View>
      <Text style={styles.titulo}>{semInternet ? 'Sem conexão' : 'Não foi possível carregar'}</Text>
      <Text style={styles.texto}>{mensagem}</Text>
      <TouchableOpacity style={styles.botao} onPress={tentar} disabled={tentando} activeOpacity={0.8}>
        {tentando ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.botaoTexto}>Tentar de novo</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    backgroundColor: Colors.background,
  },
  icone: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: 'rgba(227,124,150, 0.20)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  titulo: { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: 8, textAlign: 'center' },
  texto: { fontSize: 15, color: '#6B7280', textAlign: 'center', lineHeight: 22, maxWidth: 300 },
  botao: {
    marginTop: 28,
    backgroundColor: Colors.primary.DEFAULT,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 32,
    minWidth: 200,
    alignItems: 'center',
  },
  botaoTexto: { color: '#FFFFFF', fontWeight: '800', fontSize: 16 },
});
