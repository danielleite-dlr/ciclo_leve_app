import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { MaterialIcons } from '@expo/vector-icons';
import { format, isAfter, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { parseDateOnly } from '@/services/cycle';
import { Colors } from '@/constants/Colors';
import { SINTOMAS, SintomaKey } from '@/constants/sintomas';

// Resposta de GET /menstruacao/padroes (backend/src/services/padroes.service.ts)
type Fase = 'MENSTRUAL' | 'FOLICULAR' | 'OVULATORIA' | 'LUTEA';

export type Padroes = {
  variabilidade: {
    ciclosConsiderados: number;
    duracaoMedia: number | null;
    desvioPadrao: number | null;
    menorCiclo: number | null;
    maiorCiclo: number | null;
    amplitude: number | null;
    classificacao: 'POUCOS_DADOS' | 'REGULAR' | 'VARIAVEL';
    proximaMenstruacao: { prevista: string; janelaInicio: string; janelaFim: string; margemDias: number };
  };
  sintomasPorFase: {
    registrosConsiderados: number;
    periodoDias: number;
    fases: { fase: Fase; nomeFase: string; registros: number; medias: Record<SintomaKey, number | null> }[];
    destaques: { sintoma: SintomaKey; fase: Fase; media: number; mediaOutrasFases: number }[];
  };
};

const CICLOS_PARA_PADRAO = 3;
const MIN_REGISTROS = 8;

const FASE_CURTA: Record<Fase, string> = {
  MENSTRUAL: 'Menstr.',
  FOLICULAR: 'Folic.',
  OVULATORIA: 'Ovul.',
  LUTEA: 'Lútea',
};

const NA_FASE: Record<Fase, string> = {
  MENSTRUAL: 'durante a menstruação',
  FOLICULAR: 'na fase folicular',
  OVULATORIA: 'na fase ovulatória',
  LUTEA: 'na fase lútea (antes da menstruação)',
};

// Escala 0-3 em que maior = pior para todos (inclusive sono).
const COSTUMA: Record<SintomaKey, string> = {
  inchaco: 'O inchaço costuma aumentar',
  fomeCompulsao: 'A fome costuma aumentar',
  humorIrritacao: 'A irritação costuma aumentar',
  qualidadeSono: 'O sono costuma piorar',
};

const dataCurta = (iso: string) => format(parseDateOnly(iso), "d 'de' MMM", { locale: ptBR });
const numero = (v: number) => v.toFixed(1).replace('.', ',');

type Janela = Padroes['variabilidade']['proximaMenstruacao'];

// "Entre 26 e 30 de nov" (mesmo mes) ou "Entre 26 de nov e 2 de dez". Usado na Home e nos Insights.
export function textoJanela({ janelaInicio, janelaFim }: Janela) {
  const ini = parseDateOnly(janelaInicio);
  const fim = parseDateOnly(janelaFim);
  const mesmoMes = ini.getMonth() === fim.getMonth() && ini.getFullYear() === fim.getFullYear();
  return mesmoMes
    ? `Entre ${format(ini, 'd')} e ${dataCurta(janelaFim)}`
    : `Entre ${dataCurta(janelaInicio)} e ${dataCurta(janelaFim)}`;
}

export const janelaPassou = ({ janelaFim }: Janela) => isAfter(startOfDay(new Date()), parseDateOnly(janelaFim));
export const fimDaJanela = ({ janelaFim }: Janela) => dataCurta(janelaFim);

export function CardVariabilidade({ v }: { v: Padroes['variabilidade'] }) {
  const passouDaJanela = janelaPassou(v.proximaMenstruacao);
  const faltam = Math.max(0, CICLOS_PARA_PADRAO - v.ciclosConsiderados);

  let resumo: string;
  if (v.classificacao === 'POUCOS_DADOS') {
    resumo =
      `Registre o início das próximas ${faltam === 1 ? 'menstruação' : `${faltam} menstruações`} ` +
      'para conhecermos quanto o seu ciclo varia. Até lá, a janela é uma estimativa.';
  } else if (v.classificacao === 'REGULAR') {
    resumo = `Seu ciclo é regular: entre ${v.menorCiclo} e ${v.maiorCiclo} dias (média de ${numero(v.duracaoMedia!)}).`;
  } else {
    resumo =
      `Seu ciclo varia bastante: entre ${v.menorCiclo} e ${v.maiorCiclo} dias. Por isso a janela da previsão é maior. ` +
      'Variações assim podem ser normais, mas vale comentar na sua próxima consulta.';
  }

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>Seu padrão</Text>
      <Text style={styles.cardTitle}>Próxima menstruação</Text>
      <View style={styles.janela}>
        <MaterialIcons name="event" size={20} color={Colors.primary.DEFAULT} />
        <Text style={styles.janelaText}>
          {textoJanela(v.proximaMenstruacao)}
        </Text>
      </View>
      {passouDaJanela ? (
        <Text style={styles.aviso}>Já passou da janela prevista. Se a menstruação já veio, registre o início.</Text>
      ) : null}
      <Text style={styles.resumo}>{resumo}</Text>
      {v.ciclosConsiderados > 0 ? (
        <Text style={styles.rodape}>
          Baseado {v.ciclosConsiderados === 1 ? 'no seu último ciclo' : `nos seus últimos ${v.ciclosConsiderados} ciclos`}.
        </Text>
      ) : null}
    </View>
  );
}

export function CardSintomasPorFase({ s }: { s: Padroes['sintomasPorFase'] }) {
  const poucos = s.registrosConsiderados < MIN_REGISTROS;

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>Seu padrão</Text>
      <Text style={styles.cardTitle}>Sintomas em cada fase</Text>

      {s.destaques.length > 0 ? (
        <View style={styles.destaques}>
          {s.destaques.map((d) => (
            <View key={d.sintoma} style={styles.destaque}>
              <MaterialIcons name="auto-awesome" size={18} color={Colors.primary.dark} />
              <Text style={styles.destaqueText}>
                {COSTUMA[d.sintoma]} <Text style={styles.bold}>{NA_FASE[d.fase]}</Text>.
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.resumo}>
          {poucos
            ? 'Continue registrando seu dia: com mais alguns registros vamos mostrar como cada fase afeta você.'
            : 'Até agora seus sintomas não mudam muito de uma fase para outra.'}
        </Text>
      )}

      {s.registrosConsiderados > 0 ? (
        <View style={styles.grade}>
          <View style={styles.linha}>
            <View style={styles.rotulo} />
            {s.fases.map((f) => (
              <Text key={f.fase} style={styles.cabecalho}>
                {FASE_CURTA[f.fase]}
              </Text>
            ))}
          </View>
          {SINTOMAS.map((sint) => (
            <View key={sint.key} style={styles.linha}>
              <Text style={styles.rotulo} numberOfLines={1}>
                {sint.titulo}
              </Text>
              {s.fases.map((f) => {
                const m = f.medias[sint.key];
                return (
                  <View key={f.fase} style={styles.celula}>
                    {m != null ? <View style={[styles.preenchido, { width: `${(m / 3) * 100}%` }]} /> : null}
                    <Text style={styles.celulaText}>{m == null ? '–' : numero(m)}</Text>
                  </View>
                );
              })}
            </View>
          ))}
          <Text style={styles.rodape}>
            Média de 0 (sem queixa) a 3 (forte) em {s.registrosConsiderados} registros dos últimos{' '}
            {Math.round(s.periodoDias / 30)} meses. A fase de cada dia vem das menstruações que você registrou.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: 24, padding: 20, marginTop: 16 },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.primary.DEFAULT,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  cardTitle: { fontSize: 17, fontWeight: '900', color: Colors.text, marginTop: 4 },
  janela: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: Colors.primary.light,
  },
  janelaText: { flex: 1, fontSize: 16, fontWeight: '900', color: Colors.primary.dark },
  aviso: { fontSize: 14, fontWeight: '700', color: Colors.primary.dark, marginTop: 10, lineHeight: 20 },
  resumo: { fontSize: 15, color: Colors.text, opacity: 0.8, lineHeight: 22, marginTop: 12 },
  rodape: { fontSize: 12, color: Colors.textLight, marginTop: 12, lineHeight: 17 },
  bold: { fontWeight: '900' },

  destaques: { marginTop: 12, gap: 8 },
  destaque: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: Colors.primary.light,
  },
  destaqueText: { flex: 1, fontSize: 14, color: Colors.text, lineHeight: 20 },

  grade: { marginTop: 16 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 },
  rotulo: { width: 64, fontSize: 13, fontWeight: '700', color: Colors.text },
  cabecalho: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '800', color: Colors.textLight },
  celula: {
    flex: 1,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.border,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  preenchido: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: Colors.primary.DEFAULT, opacity: 0.45 },
  celulaText: { textAlign: 'center', fontSize: 12, fontWeight: '800', color: Colors.text },
});
