import { ReactNode, useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { Picker } from '@react-native-picker/picker';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';

// Pecas visuais do onboarding: uma pergunta por tela, barra de progresso, voltar e "Pular".

export function Etapa({
  progresso,
  titulo,
  subtitulo,
  onVoltar,
  onPular,
  children,
  rodape,
  rolar = true,
}: {
  progresso: number; // 0..1
  titulo: string;
  subtitulo?: string;
  onVoltar?: () => void;
  onPular?: () => void;
  children?: ReactNode;
  rodape?: ReactNode;
  rolar?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const corpo = (
    <>
      <Text style={styles.titulo}>{titulo}</Text>
      {subtitulo ? <Text style={styles.subtitulo}>{subtitulo}</Text> : null}
      <View style={styles.conteudo}>{children}</View>
    </>
  );
  return (
    <View style={[styles.tela, { paddingTop: insets.top + 8 }]}>
      <View style={styles.topo}>
        <TouchableOpacity
          onPress={onVoltar}
          disabled={!onVoltar}
          style={[styles.icone, !onVoltar && { opacity: 0 }]}
          accessibilityLabel="Voltar"
        >
          <MaterialIcons name="arrow-back-ios-new" size={20} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.trilho}>
          <View style={[styles.barra, { width: `${Math.max(4, Math.min(1, progresso) * 100)}%` }]} />
        </View>
        <TouchableOpacity onPress={onPular} disabled={!onPular} style={[styles.pular, !onPular && { opacity: 0 }]}>
          <Text style={styles.pularTexto}>Pular</Text>
        </TouchableOpacity>
      </View>

      {rolar ? (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {corpo}
        </ScrollView>
      ) : (
        <View style={[styles.scroll, { flex: 1 }]}>{corpo}</View>
      )}

      {rodape ? <View style={[styles.rodape, { paddingBottom: insets.bottom + 12 }]}>{rodape}</View> : null}
    </View>
  );
}

export function BotaoAvancar({
  titulo = 'Avançar',
  onPress,
  desabilitado,
  carregando,
}: {
  titulo?: string;
  onPress: () => void;
  desabilitado?: boolean;
  carregando?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.botao, (desabilitado || carregando) && { opacity: 0.45 }]}
      onPress={onPress}
      disabled={desabilitado || carregando}
      activeOpacity={0.85}
    >
      {carregando ? <ActivityIndicator color={Colors.onPrimary} /> : <Text style={styles.botaoTexto}>{titulo}</Text>}
    </TouchableOpacity>
  );
}

/** Opcao de resposta. Quando escolhida, mostra o texto explicando o que o app faz com ela. */
export function Opcao({
  titulo,
  explicacao,
  selecionada,
  onPress,
  multipla,
  icone,
}: {
  titulo: string;
  explicacao?: string;
  selecionada: boolean;
  onPress: () => void;
  multipla?: boolean;
  icone?: keyof typeof MaterialIcons.glyphMap;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[styles.opcao, selecionada && styles.opcaoAtiva]}
      accessibilityRole={multipla ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selecionada }}
    >
      <View style={styles.opcaoLinha}>
        {icone ? (
          <MaterialIcons name={icone} size={22} color={selecionada ? Colors.onPrimary : Colors.primary.DEFAULT} />
        ) : null}
        <Text style={[styles.opcaoTitulo, selecionada && styles.opcaoTituloAtivo]}>{titulo}</Text>
        {multipla ? (
          <MaterialIcons
            name={selecionada ? 'check-circle' : 'radio-button-unchecked'}
            size={22}
            color={selecionada ? Colors.onPrimary : '#C4C4C4'}
          />
        ) : null}
      </View>
      {selecionada && explicacao ? <Text style={styles.opcaoExplicacao}>{explicacao}</Text> : null}
    </TouchableOpacity>
  );
}

/** Seletor de rolagem (roda do iOS; no Android, campo que abre a lista nativa). */
export function Roda({
  valor,
  opcoes,
  onChange,
  largura,
}: {
  valor: number;
  opcoes: { label: string; value: number }[];
  onChange: (v: number) => void;
  largura?: number;
}) {
  const picker = (
    <Picker
      selectedValue={valor}
      onValueChange={(v) => onChange(Number(v))}
      style={{ width: largura ?? '100%' }}
      itemStyle={styles.rodaItem}
    >
      {opcoes.map((o) => (
        // No Android a lista e um dialogo nativo: fundo branco explicito para nao herdar o tema escuro do celular.
        <Picker.Item
          key={o.value}
          label={o.label}
          value={o.value}
          color={Colors.text}
          style={{ backgroundColor: '#FFFFFF', color: Colors.text }}
        />
      ))}
    </Picker>
  );

  if (Platform.OS !== 'android') return picker;

  // O Picker do Android abre uma lista em dialogo. Para ficar igual ao iOS, usamos uma roda propria.
  return <RodaAndroid valor={valor} opcoes={opcoes} onChange={onChange} largura={largura} />;
}

const ITEM = 44; // altura de cada linha da roda
const VISIVEIS = 5; // linhas visiveis (a do meio e a selecionada)
const MEIO = Math.floor(VISIVEIS / 2);

/** Roda no estilo iOS para Android: rola, encaixa em cada valor e esmaece as linhas longe do centro. */
function RodaAndroid({
  valor,
  opcoes,
  onChange,
  largura,
}: {
  valor: number;
  opcoes: { label: string; value: number }[];
  onChange: (v: number) => void;
  largura?: number;
}) {
  const ref = useRef<ScrollView>(null);
  const indice = Math.max(0, opcoes.findIndex((o) => o.value === valor));
  // Comeca ja na posicao do valor: no Android o scroll inicial nao dispara onScroll.
  const y = useRef(new Animated.Value(indice * ITEM)).current;
  const atual = useRef(indice);

  // Valor mudou por fora (ex.: carregou o registro do dia): leva a roda ate ele.
  useEffect(() => {
    if (indice !== atual.current) {
      atual.current = indice;
      ref.current?.scrollTo({ y: indice * ITEM, animated: false });
      y.setValue(indice * ITEM);
    }
  }, [indice, y]);

  const parou = (offsetY: number) => {
    const i = Math.min(opcoes.length - 1, Math.max(0, Math.round(offsetY / ITEM)));
    if (i !== atual.current) {
      atual.current = i;
      onChange(opcoes[i].value);
    }
  };

  const escolher = (i: number) => {
    ref.current?.scrollTo({ y: i * ITEM, animated: true });
    parou(i * ITEM);
  };

  return (
    <View style={[styles.roda, { width: largura ?? '100%' }]}>
      <View pointerEvents="none" style={styles.rodaFaixa} />
      <Animated.ScrollView
        ref={ref}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM}
        decelerationRate="fast"
        contentContainerStyle={{ paddingVertical: ITEM * MEIO }}
        onLayout={() => ref.current?.scrollTo({ y: atual.current * ITEM, animated: false })}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => parou(e.nativeEvent.contentOffset.y)}
        onScrollEndDrag={(e) => {
          // Soltou sem embalo: nao vem onMomentumScrollEnd.
          if (Math.abs(e.nativeEvent.velocity?.y ?? 0) < 0.05) parou(e.nativeEvent.contentOffset.y);
        }}
      >
        {opcoes.map((o, i) => {
          const faixaY = [(i - 2) * ITEM, (i - 1) * ITEM, i * ITEM, (i + 1) * ITEM, (i + 2) * ITEM];
          const opacity = y.interpolate({ inputRange: faixaY, outputRange: [0.2, 0.45, 1, 0.45, 0.2], extrapolate: 'clamp' });
          const scale = y.interpolate({ inputRange: faixaY, outputRange: [0.8, 0.9, 1, 0.9, 0.8], extrapolate: 'clamp' });
          return (
            <Pressable key={o.value} onPress={() => escolher(i)}>
              <Animated.View style={[styles.rodaLinha, { opacity, transform: [{ scale }] }]}>
                <Text style={styles.rodaTexto}>{o.label}</Text>
              </Animated.View>
            </Pressable>
          );
        })}
      </Animated.ScrollView>
    </View>
  );
}

export const faixa = (de: number, ate: number, sufixo = '') =>
  Array.from({ length: ate - de + 1 }, (_, i) => ({ label: `${de + i}${sufixo}`, value: de + i }));

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Colors.background },
  topo: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8, height: 44 },
  icone: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  trilho: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E8DDE0', overflow: 'hidden' },
  barra: { height: 4, borderRadius: 2, backgroundColor: Colors.primary.DEFAULT },
  pular: { minWidth: 52, alignItems: 'flex-end', paddingHorizontal: 4 },
  // Largura folgada: em alguns Android (fonte do fabricante) o texto renderiza mais largo do que foi medido e corta a ultima letra.
  pularTexto: { fontSize: 15, color: Colors.textLight, fontWeight: '600', minWidth: 48, textAlign: 'right' },
  scroll: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 24 },
  titulo: { fontSize: 26, fontWeight: '900', color: Colors.text, textAlign: 'center', lineHeight: 32 },
  subtitulo: { fontSize: 15, color: Colors.textLight, textAlign: 'center', marginTop: 10, lineHeight: 21 },
  conteudo: { marginTop: 24, gap: 10 },
  rodape: { paddingHorizontal: 20, paddingTop: 8 },
  botao: {
    backgroundColor: Colors.primary.DEFAULT,
    borderRadius: 999,
    paddingVertical: 17,
    alignItems: 'center',
  },
  botaoTexto: { color: Colors.onPrimary, fontSize: 17, fontWeight: '900', alignSelf: 'stretch', textAlign: 'center' },
  opcao: { backgroundColor: Colors.surface, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 18 },
  opcaoAtiva: { backgroundColor: Colors.primary.DEFAULT },
  opcaoLinha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  opcaoTitulo: { flex: 1, fontSize: 17, color: Colors.text, fontWeight: '600' },
  opcaoTituloAtivo: { color: Colors.onPrimary },
  opcaoExplicacao: { color: Colors.onPrimary, fontSize: 14, lineHeight: 20, marginTop: 10, opacity: 0.95 },
  rodaItem: { fontSize: 22, color: Colors.text, height: 200 },
  roda: { height: ITEM * VISIVEIS, justifyContent: 'center' },
  rodaFaixa: {
    position: 'absolute',
    left: 8,
    right: 8,
    top: ITEM * MEIO,
    height: ITEM,
    borderRadius: 12,
    backgroundColor: 'rgba(17, 24, 19, 0.06)',
  },
  rodaLinha: { height: ITEM, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  // Ocupa a linha toda: sem isso, em alguns Android o ano virava "19..." (texto medido menor do que renderiza).
  rodaTexto: { fontSize: 22, color: Colors.text, alignSelf: 'stretch', textAlign: 'center' },
});
