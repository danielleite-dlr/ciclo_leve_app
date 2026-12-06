import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Cartao, CartaoDuracao, PontosCiclo, Vazio, estilosCiclo } from '@/components/ciclo/CartoesCiclo';
import { Colors } from '@/constants/Colors';
import { useResumoCiclo } from '@/hooks/useResumoCiclo';
import { useQuickLog } from '@/contexts/QuickLogContext';
import { EditarMenstruacaoSheet, RegistroMenstruacao } from '@/components/EditarMenstruacaoSheet';
import {
  MenstruacaoResumo,
  NOTA_SEM_CLASSIFICACAO,
  diaMes,
  dias,
  periodo,
  rotulo,
  textoCiclo,
  textoMenstruacao,
} from '@/services/resumoCiclo';

// Detalhes de um ciclo: o atual (dia, inicio e previsao) ou o anterior (duracoes e classificacao).
export default function CicloDetalhe() {
  const router = useRouter();
  const { tipo } = useLocalSearchParams<{ tipo?: string }>();
  const { resumo, carregando, erro, recarregar } = useResumoCiclo();
  const quickLog = useQuickLog();
  const [editando, setEditando] = useState<{ registro: RegistroMenstruacao; ultima: boolean } | null>(null);
  const sobre = (tema: 'ciclo' | 'menstruacao') => router.push({ pathname: '/(app)/sobre-ciclo', params: { tema } });
  const ehAtual = tipo === 'atual';

  const conteudo = () => {
    if (!resumo) return <Vazio texto="Não foi possível carregar este ciclo agora. Tente de novo em instantes." />;

    if (ehAtual) {
      const atual = resumo.cicloAtual;
      if (!atual) return <Vazio texto="Registre sua menstruação para acompanhar o ciclo atual." />;
      const prox = atual.proximaMenstruacao;
      return (
        <>
          <Cartao>
            <Text style={styles.periodo}>Dia {atual.dia} do ciclo</Text>
            <Text style={styles.sub}>
              {atual.inicioEstimado ? 'Início estimado no cadastro' : `Começou em ${diaMes(atual.inicio)}`}
            </Text>
            <PontosCiclo total={atual.dia} menstruacao={atual.menstruacao?.dias ?? 0} />
          </Cartao>
          {atual.menstruacao ? (
            <BlocoMenstruacao
              m={atual.menstruacao}
              resumo={resumo}
              onInfo={() => sobre('menstruacao')}
              onEditar={() =>
                setEditando({
                  registro: { id: atual.menstruacao!.id, dataInicio: atual.menstruacao!.inicio, dataFim: atual.menstruacao!.fim },
                  ultima: true,
                })
              }
            />
          ) : atual.registroId ? (
            <Cartao>
              <View style={styles.previsao}>
                <View style={styles.icone}>
                  <MaterialIcons name="water-drop" size={22} color={Colors.onPrimary} />
                </View>
                <Text style={[styles.previsaoTitulo, styles.flex1]}>Menstruação desde {diaMes(atual.inicio)}</Text>
              </View>
              <BotaoEditar
                onPress={() =>
                  setEditando({ registro: { id: atual.registroId!, dataInicio: atual.inicio, dataFim: null }, ultima: true })
                }
              />
            </Cartao>
          ) : null}
          <Cartao>
            <View style={styles.previsao}>
              <View style={styles.icone}>
                <MaterialIcons name="event" size={22} color={Colors.onPrimary} />
              </View>
              <View style={styles.flex1}>
                <Text style={styles.previsaoTitulo}>Próxima menstruação: {diaMes(prox.prevista)}</Text>
                <Text style={styles.sub}>Previsão entre {periodo(prox.janelaInicio, prox.janelaFim)}</Text>
              </View>
            </View>
          </Cartao>
          {atual.inicioEstimado ? (
            <Text style={estilosCiclo.nota}>
              A previsão fica mais certeira depois que você registrar o início da próxima menstruação.
            </Text>
          ) : null}
        </>
      );
    }

    const anterior = resumo.cicloAnterior;
    if (!anterior) return <Vazio texto="O ciclo anterior aparece quando você registrar sua próxima menstruação." />;
    return (
      <>
        <Cartao>
          <Text style={styles.periodo}>{periodo(anterior.inicio, anterior.fim)}</Text>
          <PontosCiclo total={anterior.dias} menstruacao={anterior.menstruacao?.dias ?? 0} />
        </Cartao>
        <CartaoDuracao
          titulo="Duração do ciclo"
          valor={dias(anterior.dias)}
          rotulo={rotulo(anterior.classificacao)}
          dentro={anterior.classificacao === 'DENTRO'}
          texto={textoCiclo(anterior.classificacao, resumo.faixas)}
          onInfo={() => sobre('ciclo')}
        />
        {anterior.menstruacao ? (
          <BlocoMenstruacao
            m={anterior.menstruacao}
            resumo={resumo}
            onInfo={() => sobre('menstruacao')}
            onEditar={() =>
              setEditando({
                registro: { id: anterior.menstruacao!.id, dataInicio: anterior.menstruacao!.inicio, dataFim: anterior.menstruacao!.fim },
                ultima: false,
              })
            }
          />
        ) : null}
        {!resumo.classifica ? <Text style={estilosCiclo.nota}>{NOTA_SEM_CLASSIFICACAO}</Text> : null}
      </>
    );
  };

  return (
    <View style={estilosCiclo.tela}>
      <ScreenHeader title={ehAtual ? 'Ciclo atual' : 'Detalhes do ciclo'} />
      {carregando ? (
        <ActivityIndicator color={Colors.primary.DEFAULT} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={estilosCiclo.conteudo}>
          {erro ? <Vazio texto="Não foi possível carregar este ciclo agora. Tente de novo em instantes." /> : conteudo()}
        </ScrollView>
      )}
      <EditarMenstruacaoSheet
        visible={!!editando}
        registro={editando?.registro ?? null}
        ultima={editando?.ultima}
        onClose={() => setEditando(null)}
        onSaved={async () => {
          setEditando(null);
          recarregar();
          await quickLog.notifySaved();
        }}
      />
    </View>
  );
}

function BotaoEditar({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.editar} onPress={onPress} activeOpacity={0.8} accessibilityRole="button">
      <MaterialIcons name="edit-calendar" size={18} color={Colors.primary.dark} />
      <Text style={styles.editarTexto}>Editar datas</Text>
    </TouchableOpacity>
  );
}

function BlocoMenstruacao({
  m,
  resumo,
  onInfo,
  onEditar,
}: {
  m: MenstruacaoResumo;
  resumo: NonNullable<ReturnType<typeof useResumoCiclo>['resumo']>;
  onInfo: () => void;
  onEditar: () => void;
}) {
  return (
    <>
      <CartaoDuracao
        titulo="Duração da menstruação"
        valor={dias(m.dias)}
        rotulo={rotulo(m.classificacao)}
        dentro={m.classificacao === 'DENTRO'}
        texto={textoMenstruacao(m, resumo.faixas)}
        onInfo={onInfo}
      />
      <Cartao>
        <View style={styles.previsao}>
          <View style={styles.icone}>
            <MaterialIcons name="water-drop" size={22} color={Colors.onPrimary} />
          </View>
          <Text style={[styles.previsaoTitulo, styles.flex1]}>
            Você menstruou de {periodo(m.inicio, m.fim).replace(' – ', ' a ')}
          </Text>
        </View>
        <BotaoEditar onPress={onEditar} />
      </Cartao>
    </>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  periodo: { fontSize: 18, fontWeight: '800', color: Colors.text },
  sub: { fontSize: 13, color: Colors.textLight, marginTop: 2 },
  previsao: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  icone: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previsaoTitulo: { fontSize: 15, fontWeight: '800', color: Colors.text },
  editar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: Colors.primary.light,
  },
  editarTexto: { color: Colors.primary.dark, fontWeight: '800', fontSize: 14 },
});
