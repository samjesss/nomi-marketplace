import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import { PageHeader, Screen, Text } from '../components/ui';
import { quoteCartDeliveries, type DeliveryQuote } from '../domain/commerce';
import { useApp } from '../store/AppContext';
import { colors, fonts, formatMoney, radii, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'DeliveryDetails'>;

export function DeliveryDetailsScreen({ navigation }: Props) {
  const { cart, selectedAddress } = useApp();
  const quotes = quoteCartDeliveries(cart, selectedAddress);
  const total = quotes.reduce((sum, quote) => sum + quote.total, 0);

  return (
    <Screen header={<PageHeader title="Costo de entregas" onBack={() => navigation.goBack()} />}>
      <View style={styles.hero}>
        <View style={styles.heroIcon}><Ionicons name="navigate-circle-outline" size={29} color={colors.white} /></View>
        <View style={styles.heroCopy}><Text style={styles.heroEyebrow}>ESTIMACIÓN TOTAL</Text><Text style={styles.heroTotal}>{formatMoney(total)}</Text><Text style={styles.heroBody}>{quotes.length} {quotes.length === 1 ? 'entrega independiente' : 'entregas independientes'} hacia {selectedAddress.neighborhood}</Text></View>
      </View>
      <View style={styles.explanation}><Ionicons name="information-circle-outline" size={21} color={colors.tealDark} /><Text style={styles.explanationText}>Cada vendedor origina un pedido y una entrega. Por eso calculamos una tarifa por ruta, no una tarifa única para toda la compra.</Text></View>
      <View style={styles.quotes}>
        {quotes.map((quote, index) => <QuoteCard index={index} key={quote.sellerId} quote={quote} />)}
      </View>
      <View style={styles.ruleNote}>
        <Text style={styles.ruleTitle}>Cómo se calcula</Text>
        <Text style={styles.ruleBody}>Base operativa + banda de recorrido + peso adicional + volumen + manejo frágil + unidades adicionales.</Text>
        <Text style={styles.ruleFootnote}>Esta fórmula es provisional para validar la experiencia. Las tarifas finales dependerán de rutas, capacidad y costos reales de NOMI Logística.</Text>
      </View>
    </Screen>
  );
}

function QuoteCard({ quote, index }: { quote: DeliveryQuote; index: number }) {
  const rows = [
    ['Base operativa', quote.baseFee],
    [`Recorrido ${quote.distanceBand}`, quote.distanceFee],
    [`Peso · ${quote.totalWeightKg.toFixed(1)} kg`, quote.weightFee],
    ['Volumen del paquete', quote.volumeFee],
    ['Manejo frágil', quote.fragileFee],
    ['Unidades adicionales', quote.extraItemFee],
  ] as const;
  return (
    <View style={styles.quoteCard}>
      <View style={styles.quoteHeader}><View style={styles.orderIndex}><Text style={styles.orderIndexText}>{index + 1}</Text></View><View style={styles.quoteTitleCopy}><Text style={styles.quoteEyebrow}>PEDIDO {index + 1}</Text><Text style={styles.quoteSeller}>{quote.sellerName}</Text></View><Text style={styles.quoteTotal}>{formatMoney(quote.total)}</Text></View>
      <View style={styles.quoteRows}>{rows.map(([label, value]) => <View key={label} style={styles.quoteRow}><Text style={styles.quoteLabel}>{label}</Text><Text style={styles.quoteValue}>{value ? formatMoney(value) : 'Incluido'}</Text></View>)}</View>
      {quote.freeShippingApplied ? <View style={styles.freeShippingBenefit}><Text style={styles.freeShippingLabel}>Beneficio por compra</Text><Text style={styles.freeShippingValue}>−{formatMoney(quote.standardTotal)}</Text></View> : null}
      <View style={styles.eta}><Ionicons name="calendar-clear-outline" size={16} color={colors.success} /><Text style={styles.etaText}>{quote.eta}</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, backgroundColor: colors.ink, borderRadius: radii.lg, padding: spacing.xl },
  heroIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' },
  heroCopy: { flex: 1 },
  heroEyebrow: { color: '#8FE0D5', fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1 },
  heroTotal: { color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 34, marginTop: 2 },
  heroBody: { color: '#D2E6E3', fontSize: 11, lineHeight: 16, marginTop: 2 },
  explanation: { flexDirection: 'row', gap: spacing.sm, backgroundColor: colors.mint, borderRadius: radii.md, padding: spacing.md, marginVertical: spacing.xl },
  explanationText: { flex: 1, color: colors.ink, fontSize: 12, lineHeight: 18 },
  quotes: { gap: spacing.lg },
  quoteCard: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg },
  quoteHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  orderIndex: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  orderIndexText: { color: colors.tealDark, fontFamily: fonts.displayBold },
  quoteTitleCopy: { flex: 1 },
  quoteEyebrow: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 9, letterSpacing: 1 },
  quoteSeller: { color: colors.text, fontFamily: fonts.bodyBold, marginTop: 2 },
  quoteTotal: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 19 },
  quoteRows: { gap: spacing.sm, paddingVertical: spacing.lg, marginTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.line },
  quoteRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.lg },
  quoteLabel: { flex: 1, color: colors.muted, fontSize: 12 },
  quoteValue: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  freeShippingBenefit: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.lg, backgroundColor: colors.mint, borderRadius: radii.sm, padding: spacing.sm, marginBottom: spacing.md },
  freeShippingLabel: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 12 },
  freeShippingValue: { color: colors.success, fontFamily: fonts.bodyBold, fontSize: 12 },
  eta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: spacing.md },
  etaText: { color: colors.success, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  ruleNote: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, marginTop: spacing.xl },
  ruleTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 19 },
  ruleBody: { color: colors.text, fontSize: 12, lineHeight: 19, marginTop: spacing.sm },
  ruleFootnote: { color: colors.muted, fontSize: 10, lineHeight: 16, marginTop: spacing.md },
});
