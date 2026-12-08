import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isToday,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useDiaAtual } from '@/hooks/useDiaAtual';
import api from '@/services/api';
import { Colors } from '@/constants/Colors';
import {
  buildCalendarHistory,
  CalendarDay,
  DayType,
  Ciclo,
  getCalendarDay,
  getFertilityStatus,
  hasFertileWindow,
  previsaoIncerta,
  HistoricoMenstrual,
} from '@/services/cycle';
import { Padroes, textoJanela } from '@/components/PadroesCiclo';
import { getFertilityGoal, podeVerFertil } from '@/components/FertilityHero';
import { useAssinatura } from '@/contexts/AssinaturaContext';
import { useQuickLog } from '@/contexts/QuickLogContext';

// Paleta do calendario: menstruacao = rose (cor principal), fertil = verde-agua (cor de apoio).
const C = {
  bg: Colors.background,
  card: Colors.surface,
  text: Colors.text,
  muted: Colors.textLight,
  period: Colors.primary.DEFAULT,
  periodSoft: Colors.primary.light,
  fertile: Colors.accent.DEFAULT,
  fertileSoft: Colors.accent.light,
  fertileText: Colors.accent.dark,
};

function capFirst(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default function Calendario() {
  const insets = useSafeAreaInsets();
  const assinatura = useAssinatura();
  const [currentDate, setCurrentDate] = useState(new Date());
  // Redesenha na virada do dia para o destaque de "hoje" andar junto
  useDiaAtual();
  const [ciclo, setCiclo] = useState<Ciclo | null>(null);
  const [historico, setHistorico] = useState<HistoricoMenstrual[]>([]);
  const [variabilidade, setVariabilidade] = useState<Padroes['variabilidade'] | null>(null);
  const [loading, setLoading] = useState(true);
  const quickLog = useQuickLog();
  // Dias (AAAA-MM-DD) do mes visivel com relacao registrada (so para quem quer engravidar)
  const [diasRelacao, setDiasRelacao] = useState<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          const [res, menstruacao, padroes] = await Promise.all([
            api.get('/perfil'),
            api.get('/menstruacao').catch(() => null),
            api.get<Padroes>('/menstruacao/padroes').catch(() => null),
          ]);
          if (active) {
            setCiclo(res.data?.ciclo ?? null);
            setHistorico(menstruacao?.data?.historico ?? []);
            setVariabilidade(padroes?.data?.variabilidade ?? null);
          }
        } catch {
          if (active) setCiclo(null);
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [])
  );

  // Menopausa, anticoncepcional e DIU: sem janela fertil (ver hasFertileWindow).
  const temJanelaFertil = hasFertileWindow(ciclo);
  // Com janela fertil, mostrar e Premium (exceto quem quer evitar gravidez: ver podeVerFertil).
  const showFertile = podeVerFertil(ciclo, assinatura.temModulo('FERTILIDADE'));
  const fertilBloqueado = temJanelaFertil && !showFertile;
  const isIrregular = previsaoIncerta(ciclo);
  const mostrarRelacao = getFertilityGoal(ciclo) === 'ENGRAVIDAR';

  // Menstruacoes registradas + projecao a partir da ultima
  const hist = useMemo(() => (ciclo ? buildCalendarHistory(ciclo, historico) : null), [ciclo, historico]);
  const dayOf = useCallback(
    (date: Date): CalendarDay =>
      ciclo && hist ? getCalendarDay(date, ciclo, hist, showFertile) : { type: null, registered: false },
    [ciclo, hist, showFertile]
  );
  const typeOf = useCallback((date: Date) => dayOf(date).type, [dayOf]);

  // Janela provavel da proxima menstruacao (prevista +/- variacao real dos ciclos)
  const janela = variabilidade?.proximaMenstruacao ?? null;
  const naJanela = useCallback(
    (date: Date) => {
      if (!janela) return false;
      const d = format(date, 'yyyy-MM-dd');
      return d >= janela.janelaInicio && d <= janela.janelaFim;
    },
    [janela]
  );

  const monthStart = startOfMonth(currentDate);
  const days = useMemo(
    () => eachDayOfInterval({ start: monthStart, end: endOfMonth(currentDate) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [monthStart.getTime()]
  );
  const padStart = getDay(monthStart);

  // Relacoes do mes visivel: recarrega ao trocar de mes, ao voltar para a tela e quando algo e salvo
  const [foco, setFoco] = useState(0);
  useFocusEffect(useCallback(() => setFoco((n) => n + 1), []));
  const mesKey = format(monthStart, 'yyyy-MM');
  useEffect(() => {
    if (!mostrarRelacao) {
      setDiasRelacao(new Set());
      return;
    }
    // A API recusa datas futuras (400): busca so ate hoje e nem pede meses que ainda nao chegaram
    const inicio = startOfMonth(currentDate);
    const hojeStr = format(new Date(), 'yyyy-MM-dd');
    const de = format(inicio, 'yyyy-MM-dd');
    const fimMes = format(endOfMonth(inicio), 'yyyy-MM-dd');
    if (de > hojeStr) {
      setDiasRelacao(new Set());
      return;
    }
    let active = true;
    api
      .get('/fertilidade', { params: { de, ate: fimMes < hojeStr ? fimMes : hojeStr } })
      .then((res) => {
        if (!active) return;
        const lista: any[] = res.data?.data ?? [];
        setDiasRelacao(
          new Set(
            lista
              .filter((f) => f.relacao === 'PROTEGIDA' || f.relacao === 'SEM_PROTECAO')
              .map((f) => String(f.data).slice(0, 10))
          )
        );
      })
      .catch(() => {
        // sem rede/consentimento: mantem o que ja estava
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mesKey, mostrarRelacao, quickLog.savedAt, foco]);

  // Resumo: proxima menstruacao e proxima (ou atual) janela fertil, a partir de hoje.
  const summary = useMemo(() => {
    if (!ciclo) return null;
    const st = getFertilityStatus(ciclo);
    return { ...st, inPeriod: st.today === 'period' };
  }, [ciclo]);

  const monthLabel = capFirst(format(currentDate, 'MMMM yyyy', { locale: ptBR }));
  const fmt = (d: Date) => format(d, "d 'de' MMM", { locale: ptBR });

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.headerTitle}>Calendário</Text>
        <View style={styles.monthRow}>
          <TouchableOpacity onPress={() => setCurrentDate(subMonths(currentDate, 1))} style={styles.navBtn}>
            <ChevronLeft color={C.text} size={24} />
          </TouchableOpacity>
          <Text style={styles.monthText}>{monthLabel}</Text>
          <TouchableOpacity onPress={() => setCurrentDate(addMonths(currentDate, 1))} style={styles.navBtn}>
            <ChevronRight color={C.text} size={24} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {loading ? (
          <ActivityIndicator color={C.period} style={{ marginTop: 32 }} />
        ) : !ciclo ? (
          <Text style={styles.emptyText}>Complete seus dados do ciclo para ver a previsão no calendário.</Text>
        ) : (
          <>
            {/* Resumo: o que a usuaria precisa saber sem ler o calendario */}
            <View style={styles.summaryRow}>
              <View style={[styles.summaryCard, { backgroundColor: C.periodSoft }]}>
                <MaterialIcons name="water-drop" size={20} color={C.period} />
                <Text style={styles.summaryLabel}>Menstruação</Text>
                <Text style={[styles.summaryValue, { color: C.period }]}>
                  {summary?.inPeriod
                    ? 'Hoje'
                    : summary?.daysToPeriod != null
                      ? `em ${summary.daysToPeriod} ${summary.daysToPeriod === 1 ? 'dia' : 'dias'}`
                      : '—'}
                </Text>
                {summary?.nextPeriod && !summary.inPeriod ? (
                  <Text style={styles.summaryHint}>{fmt(summary.nextPeriod)}</Text>
                ) : null}
                {janela && !summary?.inPeriod ? (
                  <Text style={styles.summaryHint}>{textoJanela(janela)}</Text>
                ) : null}
              </View>

              {showFertile ? (
                <View style={[styles.summaryCard, { backgroundColor: C.fertileSoft }]}>
                  <MaterialIcons name="favorite" size={20} color={C.fertile} />
                  <Text style={styles.summaryLabel}>Período fértil</Text>
                  <Text style={[styles.summaryValue, { color: C.fertileText }]}>
                    {summary?.inFertile ? 'Agora' : summary?.fertileStart ? fmt(summary.fertileStart) : '—'}
                  </Text>
                  {summary?.fertileStart && summary.fertileEnd ? (
                    <Text style={styles.summaryHint}>
                      {summary.inFertile ? `até ${fmt(summary.fertileEnd)}` : `a ${fmt(summary.fertileEnd)}`}
                    </Text>
                  ) : null}
                </View>
              ) : fertilBloqueado ? (
                <TouchableOpacity
                  style={[styles.summaryCard, styles.summaryLocked]}
                  onPress={() => assinatura.abrirPlanos('FERTILIDADE')}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityHint="Abre os planos Premium"
                >
                  <MaterialIcons name="lock" size={20} color={C.fertileText} />
                  <Text style={styles.summaryLabel}>Período fértil</Text>
                  <Text style={[styles.summaryValue, styles.summaryLockedValue]}>Premium</Text>
                  <Text style={styles.summaryHint}>Veja seus dias férteis no calendário</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            <View style={styles.calendarCard}>
              <View style={styles.grid}>
                {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
                  <View key={`wd-${i}`} style={styles.weekHeaderCell}>
                    <Text style={styles.weekHeaderText}>{d}</Text>
                  </View>
                ))}

                {Array.from({ length: padStart }).map((_, i) => (
                  <View key={`pad-${i}`} style={styles.dayCell} />
                ))}

                {days.map((date) => {
                  const { type, registered } = dayOf(date);
                  const predictedPeriod = type === 'period' && !registered;
                  const today = isToday(date);
                  const weekday = getDay(date);
                  const isRange = type === 'period' || type === 'fertile' || type === 'ovulation';
                  const group = type === 'period' ? 'period' : isRange ? 'fertile' : null;
                  const groupOf = (t: DayType) => (t === 'period' ? 'period' : t ? 'fertile' : null);
                  const prevSame = weekday !== 0 && date.getDate() !== 1 && groupOf(typeOf(addDays(date, -1))) === group;
                  const nextSame =
                    weekday !== 6 && date.getDate() !== days.length && groupOf(typeOf(addDays(date, 1))) === group;

                  return (
                    <View key={date.toISOString()} style={styles.dayCell}>
                      {/* Faixa continua ligando os dias da mesma fase */}
                      {group ? (
                        <View
                          style={[
                            styles.band,
                            { backgroundColor: group === 'period' ? C.periodSoft : C.fertileSoft },
                            !prevSame && styles.bandStart,
                            !nextSame && styles.bandEnd,
                          ]}
                        />
                      ) : null}

                      <View
                        style={[
                          styles.dayBubble,
                          type === 'period' && registered && { backgroundColor: C.period },
                          predictedPeriod && styles.predictedBubble,
                          type === 'ovulation' && { backgroundColor: C.fertile },
                          today && styles.todayRing,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayText,
                            ((type === 'period' && registered) || type === 'ovulation') && styles.dayTextOnColor,
                            predictedPeriod && { color: Colors.primary.dark },
                            type === 'fertile' && { color: C.fertileText },
                          ]}
                        >
                          {format(date, 'd')}
                        </Text>
                      </View>
                      {naJanela(date) ? <View style={styles.janelaDot} /> : null}
                      {mostrarRelacao && diasRelacao.has(format(date, 'yyyy-MM-dd')) ? (
                        <View style={styles.relacaoMark} accessibilityLabel="Relação registrada">
                          <MaterialIcons name="favorite" size={13} color={Colors.primary.DEFAULT} />
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            </View>

            <View style={styles.legend}>
              <LegendItem color={C.period} label="Menstruação registrada" />
              <LegendItem dashed label="Menstruação prevista" />
              {janela ? <LegendItem janela label="Janela provável da menstruação" /> : null}
              {showFertile ? (
                <>
                  <LegendItem color={C.fertileSoft} textColor={C.fertileText} label="Período fértil" />
                  <LegendItem color={C.fertile} label="Dia mais fértil (ovulação)" />
                </>
              ) : null}
              {mostrarRelacao ? <LegendItem relacao label="Relação registrada" /> : null}
              <LegendItem ring label="Hoje" />
            </View>

            <Text style={styles.note}>
              {temJanelaFertil
                ? 'Previsões calculadas com as menstruações que você registrou. Quanto mais você registra, mais precisas elas ficam.'
                : ciclo?.modoCiclo === 'DIU_HORMONAL'
                  ? 'Com DIU hormonal a menstruação costuma mudar: pode vir em escapes, ficar mais fraca ou parar. A previsão é só uma estimativa; registre os sangramentos para acompanhar.'
                  : ciclo?.modoCiclo === 'DIU_COBRE'
                    ? 'Com DIU de cobre não mostramos período fértil, porque o DIU já protege contra a gravidez. Mostramos a previsão da menstruação.'
                    : 'Com anticoncepcional ou na menopausa não há período fértil previsível. Mostramos apenas a previsão de sangramento.'}
              {fertilBloqueado ? ' O período fértil aparece no calendário com o Premium.' : ''}
              {isIrregular && ciclo?.modoCiclo !== 'DIU_HORMONAL' ? ' Como seu ciclo é irregular, as datas podem variar.' : ''}
              {!isIrregular && variabilidade?.classificacao === 'VARIAVEL'
                ? ` Seu ciclo tem variado entre ${variabilidade.menorCiclo} e ${variabilidade.maiorCiclo} dias, por isso a janela é maior.`
                : ''}
              {' Não use como método contraceptivo.'}
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function LegendItem({
  color,
  textColor,
  label,
  ring,
  dashed,
  janela,
  relacao,
}: {
  relacao?: boolean;
  color?: string;
  textColor?: string;
  label: string;
  ring?: boolean;
  dashed?: boolean;
  janela?: boolean;
}) {
  return (
    <View style={styles.legendRow}>
      <View
        style={[
          styles.legendDot,
          ring
            ? styles.legendRing
            : dashed
              ? styles.predictedBubble
              : janela || relacao
                ? null
                : { backgroundColor: color },
        ]}
      >
        {relacao ? <MaterialIcons name="favorite" size={18} color={Colors.primary.DEFAULT} /> : null}
        {textColor ? <Text style={{ color: textColor, fontSize: 9, fontWeight: '900' }}>12</Text> : null}
        {janela ? <View style={[styles.janelaDot, styles.janelaDotLegend]} /> : null}
      </View>
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 24, paddingBottom: 12 },
  headerTitle: { fontSize: 22, fontWeight: '900', color: C.text, marginBottom: 12 },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 6,
  },
  navBtn: { padding: 8 },
  monthText: { fontSize: 16, fontWeight: '800', color: C.text },
  scrollContent: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 120 },
  emptyText: { color: C.muted, textAlign: 'center', marginTop: 32, paddingHorizontal: 24 },

  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  summaryCard: { flex: 1, borderRadius: 18, padding: 14 },
  summaryLabel: { color: C.text, fontWeight: '700', marginTop: 6, fontSize: 13 },
  summaryValue: { fontSize: 20, fontWeight: '900', marginTop: 2 },
  summaryHint: { color: C.muted, fontSize: 12, marginTop: 2 },
  summaryLocked: { backgroundColor: C.card, borderWidth: 1.5, borderColor: C.fertileSoft, borderStyle: 'dashed' },
  summaryLockedValue: { color: C.fertileText, fontSize: 18 },

  calendarCard: { backgroundColor: C.card, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekHeaderCell: { width: '14.2857%', alignItems: 'center', paddingVertical: 8 },
  weekHeaderText: { color: '#9CA3AF', fontWeight: '800' },
  dayCell: { width: '14.2857%', height: 48, alignItems: 'center', justifyContent: 'center' },
  band: { position: 'absolute', left: 0, right: 0, top: 6, bottom: 6 },
  bandStart: { left: 4, borderTopLeftRadius: 18, borderBottomLeftRadius: 18 },
  bandEnd: { right: 4, borderTopRightRadius: 18, borderBottomRightRadius: 18 },
  dayBubble: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  // Previsao: contorno tracejado rose sobre a faixa clara (registrada = preenchida)
  predictedBubble: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.primary.DEFAULT,
    backgroundColor: Colors.surface,
  },
  // Ponto sob o numero: dia dentro da janela provavel da proxima menstruacao
  janelaDot: {
    position: 'absolute',
    bottom: 0,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.primary.DEFAULT,
  },
  // Coracao no canto do dia: relacao registrada (objetivo engravidar)
  relacaoMark: {
    position: 'absolute',
    top: 0,
    right: 1,
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  janelaDotLegend: { position: 'relative', bottom: 0, width: 7, height: 7, borderRadius: 4 },
  todayRing: { borderWidth: 2, borderColor: C.text },
  dayText: { color: C.text, fontWeight: '700' },
  dayTextOnColor: { color: '#FFFFFF', fontWeight: '900' },

  legend: { marginTop: 16, backgroundColor: C.card, borderRadius: 18, padding: 16, gap: 10 },
  legendRow: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 22, height: 22, borderRadius: 11, marginRight: 12, alignItems: 'center', justifyContent: 'center' },
  legendRing: { borderWidth: 2, borderColor: C.text },
  legendText: { color: C.text, fontWeight: '600' },
  note: { color: C.muted, fontSize: 12, marginTop: 12, paddingHorizontal: 4, lineHeight: 17 },
});
