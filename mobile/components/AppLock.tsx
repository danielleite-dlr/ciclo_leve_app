import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { autenticar, bloqueioAtivo, emFluxoExterno, TOLERANCIA_MS } from '@/services/bloqueio';

// Tela de bloqueio (se ativa): pede a biometria ao abrir o app e ao voltar depois de mais de
// TOLERANCIA_MS fora dele. Voltar da compra ou do compartilhar nunca pede.
// Enquanto o app esta fora, uma capa com o logo esconde os dados na lista de apps abertos.
export function AppLock({ children }: { children: ReactNode }) {
  const [travado, setTravadoState] = useState(false);
  const [verificado, setVerificado] = useState(false);
  const [coberto, setCoberto] = useState(false);
  const autenticando = useRef(false);
  const saiuEm = useRef<number | null>(null);
  const travadoRef = useRef(false);
  const setTravado = (v: boolean) => {
    travadoRef.current = v;
    setTravadoState(v);
  };

  const desbloquear = useCallback(async () => {
    if (autenticando.current) return;
    autenticando.current = true;
    try {
      if (await autenticar()) setTravado(false);
    } finally {
      autenticando.current = false;
    }
  }, []);

  // Ao abrir
  useEffect(() => {
    bloqueioAtivo().then((ativo) => {
      setTravado(ativo);
      setVerificado(true);
      if (ativo) desbloquear();
    });
  }, [desbloquear]);

  // Ao sair: anota a hora e cobre a tela. Ao voltar: so pede a biometria se ficou fora alem da tolerancia.
  // ('inactive' fica de fora: o proprio prompt do Face ID deixa o app inativo. E sair durante a
  // autenticacao, como na tela do codigo do aparelho no Android, nao conta como sair do app.)
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (estado) => {
      if (estado === 'background') {
        if (autenticando.current || emFluxoExterno() || !(await bloqueioAtivo())) return;
        saiuEm.current = Date.now();
        setCoberto(true);
      }
      if (estado === 'active') {
        const fora = saiuEm.current === null ? 0 : Date.now() - saiuEm.current;
        saiuEm.current = null;
        if (fora > TOLERANCIA_MS && !emFluxoExterno()) setTravado(true);
        setCoberto(false);
        if (travadoRef.current) desbloquear();
      }
    });
    return () => sub.remove();
  }, [desbloquear]);

  return (
    <View style={styles.flex1}>
      {children}
      {travado || !verificado ? (
        <View style={styles.overlay}>
          {verificado ? (
            <>
              <View style={styles.icon}>
                <MaterialIcons name="lock" size={36} color={Colors.primary.DEFAULT} />
              </View>
              <Text style={styles.title}>CicloLeve bloqueado</Text>
              <Text style={styles.text}>Seus dados estão protegidos.</Text>
              <TouchableOpacity style={styles.btn} onPress={desbloquear} activeOpacity={0.85}>
                <Text style={styles.btnText}>Desbloquear</Text>
              </TouchableOpacity>
            </>
          ) : null}
        </View>
      ) : coberto ? (
        <View style={styles.overlay}>
          <View style={styles.icon}>
            <MaterialIcons name="lock" size={36} color={Colors.primary.DEFAULT} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    zIndex: 100,
  },
  icon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary.light,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 22, fontWeight: '900', color: Colors.text },
  text: { fontSize: 15, color: Colors.textLight, marginTop: 6 },
  btn: { marginTop: 28, backgroundColor: Colors.primary.DEFAULT, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 40 },
  btnText: { color: Colors.onPrimary, fontSize: 16, fontWeight: '900' },
});
