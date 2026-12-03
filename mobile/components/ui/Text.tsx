// Text e TextInput com a fonte Roboto embutida no app.
//
// Por que: em alguns Android (ex.: Motorola Moto G04s) a fonte do sistema e medida com uma largura
// e desenhada com outra, e a ultima letra some ("Avança" no lugar de "Avançar", ano virando "19...").
// Com a fonte dentro do app, medir e desenhar usam o mesmo arquivo, em qualquer celular.
//
// Uso: igual ao do react-native. O fontWeight do estilo escolhe o arquivo da Roboto certo
// (Android nao escolhe peso sozinho em fonte customizada). Texto aninhado herda o peso do pai.
import { createContext, useContext, type ComponentProps } from 'react';
import { StyleSheet, Text as RNText, TextInput as RNTextInput, type TextStyle } from 'react-native';
// Importa so os pesos usados (o pacote tem 18 estilos; importar a raiz embutiria todos).
import { Roboto_400Regular } from '@expo-google-fonts/roboto/400Regular';
import { Roboto_500Medium } from '@expo-google-fonts/roboto/500Medium';
import { Roboto_600SemiBold } from '@expo-google-fonts/roboto/600SemiBold';
import { Roboto_700Bold } from '@expo-google-fonts/roboto/700Bold';
import { Roboto_800ExtraBold } from '@expo-google-fonts/roboto/800ExtraBold';
import { Roboto_900Black } from '@expo-google-fonts/roboto/900Black';

/** Arquivos carregados no app/_layout.tsx (useFonts). */
export const FONTES = {
  Roboto_400Regular,
  Roboto_500Medium,
  Roboto_600SemiBold,
  Roboto_700Bold,
  Roboto_800ExtraBold,
  Roboto_900Black,
};

const FAMILIA: Record<number, keyof typeof FONTES> = {
  400: 'Roboto_400Regular',
  500: 'Roboto_500Medium',
  600: 'Roboto_600SemiBold',
  700: 'Roboto_700Bold',
  800: 'Roboto_800ExtraBold',
  900: 'Roboto_900Black',
};

function pesoDe(fontWeight: TextStyle['fontWeight'] | undefined): number | undefined {
  if (fontWeight == null) return undefined;
  if (fontWeight === 'bold') return 700;
  if (fontWeight === 'normal') return 400;
  const n = Number(fontWeight);
  if (!Number.isFinite(n)) return undefined;
  // Pesos abaixo de 400 nao sao usados no app: caem no Regular.
  return Math.min(900, Math.max(400, Math.round(n / 100) * 100));
}

// Peso do Text pai, para o aninhado herdar (ex.: <Text bold>Olá <Text>Maria</Text></Text>).
const PesoPai = createContext<number>(400);

function useFonte(style: ComponentProps<typeof RNText>['style']) {
  const pai = useContext(PesoPai);
  const plano = StyleSheet.flatten(style) as TextStyle | undefined;
  // Fonte definida na mao: respeita.
  if (plano?.fontFamily) return { peso: pai, estilo: style };
  const peso = pesoDe(plano?.fontWeight) ?? pai;
  // fontWeight 'normal': o arquivo ja tem o peso; sem isso o Android engrossa a fonte de novo.
  return { peso, estilo: [style, { fontFamily: FAMILIA[peso], fontWeight: 'normal' as const }] };
}

export function Text(props: ComponentProps<typeof RNText>) {
  const { peso, estilo } = useFonte(props.style);
  return (
    <PesoPai.Provider value={peso}>
      <RNText {...props} style={estilo} />
    </PesoPai.Provider>
  );
}

export function TextInput(props: ComponentProps<typeof RNTextInput>) {
  const { estilo } = useFonte(props.style);
  return <RNTextInput {...props} style={estilo} />;
}
