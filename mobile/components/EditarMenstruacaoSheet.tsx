import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Platform, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';
import { addDays, format, isAfter, startOfDay, subYears } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Text } from '@/components/ui/Text';
import api, { mensagemErro } from '@/services/api';
import { parseDateOnly } from '@/services/cycle';
import { sincronizarSaude } from '@/services/saude';
import { Colors } from '@/constants/Colors';

/** Registro a editar; null = registrar uma menstruacao anterior (inicio e fim de uma vez). */
export type RegistroMenstruacao = { id: string; dataInicio: string; dataFim?: string | null } | null;

type Campo = 'inicio' | 'fim';

const iso = (d: Date) => format(d, 'yyyy-MM-dd');
const dataLonga = (d: Date) => format(d, "d 'de' MMMM 'de' yyyy", { locale: ptBR });

// Editar inicio e fim de uma menstruacao (ou registrar uma anterior completa).
// Abre da lista de menstruacoes, dos detalhes do ciclo e do menu "+".
export function EditarMenstruacaoSheet({
  visible,
  registro,
  ultima = false,
  onClose,
  onSaved,
}: {
  visible: boolean;
  registro: RegistroMenstruacao;
  /** e a menstruacao mais recente: sem fim = "ainda estou menstruada" */
  ultima?: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const hoje = startOfDay(new Date());
  const [inicio, setInicio] = useState(hoje);
  const [fim, setFim] = useState(hoje);
  const [semFim, setSemFim] = useState(false);
  const [campo, setCampo] = useState<Campo | null>(null);
  const [salvando, setSalvando] = useState(false);

  // Preenche ao abrir
  useEffect(() => {
    if (!visible) return;
    setCampo(null);
    if (registro) {
      const i = parseDateOnly(registro.dataInicio);
      setInicio(i);
      setFim(registro.dataFim ? parseDateOnly(registro.dataFim) : addDays(i, 4) > hoje ? hoje : addDays(i, 4));
      setSemFim(!registro.dataFim);
    } else {
      const i = addDays(hoje, -30);
      setInicio(i);
      setFim(addDays(i, 4));
      setSemFim(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, registro?.id]);

  const textoSemFim = registro && ultima ? 'Ainda estou menstruada' : 'Não lembro quando terminou';

  const escolher = (c: Campo, d?: Date) => {
    if (!d) return;
    const dia = startOfDay(d);
    if (c === 'inicio') {
      setInicio(dia);
      // Mantem o fim depois do inicio
      if (isAfter(dia, fim)) setFim(dia);
    } else {
      setFim(dia);
    }
  };

  const onChange = (c: Campo) => (e: DateTimePickerEvent, d?: Date) => {
    // Android abre um dialogo: fecha ao escolher ou cancelar
    if (Platform.OS === 'android') setCampo(null);
    if (e.type === 'set' || Platform.OS === 'ios') escolher(c, d);
  };

  const salvar = async () => {
    setSalvando(true);
    try {
      const dataFim = semFim ? null : iso(fim);
      if (registro) {
        await api.patch(`/menstruacao/${registro.id}`, { dataInicio: iso(inicio), dataFim });
      } else {
        await api.post('/menstruacao/inicio', { data: iso(inicio), fim: dataFim });
      }
      sincronizarSaude({ forcar: true }).catch(() => null);
      onSaved();
    } catch (error: any) {
      Alert.alert('Não foi possível salvar', mensagemErro(error, 'Confira as datas e tente novamente.'));
    } finally {
      setSalvando(false);
    }
  };

  const apagar = () => {
    if (!registro) return;
    Alert.alert('Apagar esta menstruação?', 'As previsões serão recalculadas.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/menstruacao/${registro.id}`);
            sincronizarSaude({ forcar: true }).catch(() => null);
            onSaved();
          } catch (error: any) {
            Alert.alert('Erro', mensagemErro(error, 'Não foi possível apagar.'));
          }
        },
      },
    ]);
  };

  const picker = (c: Campo) => (
    <DateTimePicker
      value={c === 'inicio' ? inicio : fim}
      mode="date"
      display={Platform.OS === 'ios' ? 'inline' : 'default'}
      maximumDate={hoje}
      minimumDate={c === 'fim' ? inicio : subYears(hoje, 2)}
      accentColor={Colors.primary.DEFAULT}
      locale="pt-BR"
      onChange={onChange(c)}
    />
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.titulo}>{registro ? 'Editar menstruação' : 'Registrar menstruação anterior'}</Text>

        <CampoData rotulo="Começou em" valor={dataLonga(inicio)} ativo={campo === 'inicio'} onPress={() => setCampo(campo === 'inicio' ? null : 'inicio')} />
        {campo === 'inicio' ? picker('inicio') : null}

        <CampoData
          rotulo="Terminou em"
          valor={semFim ? '—' : dataLonga(fim)}
          ativo={campo === 'fim'}
          desabilitado={semFim}
          onPress={() => setCampo(campo === 'fim' ? null : 'fim')}
        />
        {campo === 'fim' && !semFim ? picker('fim') : null}

        <TouchableOpacity
          style={styles.checkLinha}
          onPress={() => {
            setSemFim(!semFim);
            setCampo(null);
          }}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: semFim }}
        >
          <MaterialIcons
            name={semFim ? 'check-box' : 'check-box-outline-blank'}
            size={22}
            color={semFim ? Colors.primary.DEFAULT : Colors.textLight}
          />
          <Text style={styles.checkTexto}>{textoSemFim}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.salvar} onPress={salvar} disabled={salvando} activeOpacity={0.85}>
          {salvando ? <ActivityIndicator color={Colors.onPrimary} /> : <Text style={styles.salvarTexto}>Salvar</Text>}
        </TouchableOpacity>
        {registro ? (
          <TouchableOpacity onPress={apagar} style={styles.apagar}>
            <MaterialIcons name="delete-outline" size={18} color={Colors.error} />
            <Text style={styles.apagarTexto}>Apagar esta menstruação</Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity onPress={onClose} style={styles.cancelar}>
          <Text style={styles.cancelarTexto}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

function CampoData({
  rotulo,
  valor,
  ativo,
  desabilitado,
  onPress,
}: {
  rotulo: string;
  valor: string;
  ativo: boolean;
  desabilitado?: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.campo, ativo && styles.campoAtivo, desabilitado && { opacity: 0.5 }]}
      onPress={onPress}
      disabled={desabilitado}
      activeOpacity={0.8}
    >
      <Text style={styles.campoRotulo}>{rotulo}</Text>
      <View style={styles.campoValorLinha}>
        <Text style={styles.campoValor}>{valor}</Text>
        <MaterialIcons name="edit-calendar" size={20} color={Colors.primary.dark} />
      </View>
    </TouchableOpacity>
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
    gap: 10,
  },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: Colors.border, marginBottom: 6 },
  titulo: { fontSize: 20, fontWeight: '900', color: Colors.text, textAlign: 'center', marginBottom: 6 },
  campo: {
    backgroundColor: Colors.background,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  campoAtivo: { borderColor: Colors.primary.DEFAULT, backgroundColor: Colors.primary.light },
  campoRotulo: { fontSize: 12, fontWeight: '700', color: Colors.textLight },
  campoValorLinha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  campoValor: { fontSize: 16, fontWeight: '800', color: Colors.text },
  checkLinha: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  checkTexto: { fontSize: 14, color: Colors.text },
  salvar: { marginTop: 6, backgroundColor: Colors.primary.DEFAULT, borderRadius: 999, paddingVertical: 16, alignItems: 'center' },
  salvarTexto: { color: Colors.onPrimary, fontSize: 17, fontWeight: '900' },
  apagar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  apagarTexto: { color: Colors.error, fontWeight: '800' },
  cancelar: { alignItems: 'center', paddingVertical: 6 },
  cancelarTexto: { color: Colors.textLight, fontWeight: '700' },
});
