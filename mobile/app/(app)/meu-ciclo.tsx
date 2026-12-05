import { ActivityIndicator, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/Text';
import { ScreenHeader } from '@/components/ScreenHeader';
import { CartaoDuracao, Vazio, estilosCiclo } from '@/components/ciclo/CartoesCiclo';
import { Colors } from '@/constants/Colors';
import { useResumoCiclo } from '@/hooks/useResumoCiclo';
import { NOTA_SEM_CLASSIFICACAO, dias, periodo, rotulo, textoCiclo, textoMenstruacao } from '@/services/resumoCiclo';

// Meu ciclo: duracao do ciclo anterior e da ultima menstruacao, com a faixa esperada.
export default function MeuCiclo() {
  const router = useRouter();
  const { resumo, carregando, erro } = useResumoCiclo();
  const sobre = (tema: 'ciclo' | 'menstruacao') => router.push({ pathname: '/(app)/sobre-ciclo', params: { tema } });

  const anterior = resumo?.cicloAnterior;
  const menstruacao = resumo?.ultimaMenstruacao;

  return (
    <View style={estilosCiclo.tela}>
      <ScreenHeader title="Meu ciclo" />
      {carregando ? (
        <ActivityIndicator color={Colors.primary.DEFAULT} style={{ marginTop: 40 }} />
      ) : erro || !resumo ? (
        <View style={estilosCiclo.conteudo}>
          <Vazio texto="Não foi possível carregar seu ciclo agora. Tente de novo em instantes." />
        </View>
      ) : (
        <ScrollView contentContainerStyle={estilosCiclo.conteudo}>
          {anterior ? (
            <CartaoDuracao
              titulo="Duração do ciclo anterior"
              valor={dias(anterior.dias)}
              rotulo={rotulo(anterior.classificacao)}
              dentro={anterior.classificacao === 'DENTRO'}
              texto={[periodo(anterior.inicio, anterior.fim), textoCiclo(anterior.classificacao, resumo.faixas)]
                .filter(Boolean)
                .join('. ')}
              onInfo={() => sobre('ciclo')}
            />
          ) : (
            <CartaoDuracao
              titulo="Duração do ciclo anterior"
              valor="—"
              rotulo={null}
              dentro
              texto="Quando sua próxima menstruação começar, registre no app para ver a duração do ciclo completo."
              onInfo={() => sobre('ciclo')}
            />
          )}

          {menstruacao ? (
            <CartaoDuracao
              titulo="Duração da menstruação anterior"
              valor={dias(menstruacao.dias)}
              rotulo={rotulo(menstruacao.classificacao)}
              dentro={menstruacao.classificacao === 'DENTRO'}
              texto={[periodo(menstruacao.inicio, menstruacao.fim), textoMenstruacao(menstruacao, resumo.faixas)]
                .filter(Boolean)
                .join('. ')}
              onInfo={() => sobre('menstruacao')}
            />
          ) : (
            <CartaoDuracao
              titulo="Duração da menstruação anterior"
              valor="—"
              rotulo={null}
              dentro
              texto="Registre o início e o fim da sua menstruação para ver quantos dias ela durou."
              onInfo={() => sobre('menstruacao')}
            />
          )}

          {!resumo.classifica ? <Text style={estilosCiclo.nota}>{NOTA_SEM_CLASSIFICACAO}</Text> : null}
          <Text style={estilosCiclo.nota}>
            As faixas servem como referência e não substituem a avaliação do seu médico.
          </Text>
        </ScrollView>
      )}
    </View>
  );
}
