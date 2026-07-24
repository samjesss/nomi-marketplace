import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, PageHeader, Screen, Text } from '../components/ui';
import { colors, fonts, radii, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'SellerInfo'>;

const steps = [
  ['business-outline', 'Datos del negocio', 'Nombre comercial, categoría y ubicación.'],
  ['document-text-outline', 'Verificación', 'Identidad y documentos definidos para el MVP.'],
  ['cube-outline', 'Catálogo inicial', 'Productos, precios, stock y políticas.'],
  ['checkmark-done-outline', 'Revisión NOMI', 'Aprobación antes de publicar la tienda.'],
] as const;

export function SellerInfoScreen({ navigation }: Props) {
  const [requested, setRequested] = useState(false);

  return (
    <Screen header={<PageHeader title="Vender en NOMI" onBack={() => navigation.goBack()} />}>
      <View style={styles.hero}>
        <View style={styles.heroIcon}><Ionicons name="storefront" size={37} color={colors.white} /></View>
        <Text style={styles.heroEyebrow}>CUENTA DE VENDEDOR</Text>
        <Text style={styles.heroTitle}>Tu negocio puede llegar más lejos</Text>
        <Text style={styles.heroBody}>La cuenta compradora y el registro del negocio son procesos separados.</Text>
      </View>
      <Text style={styles.sectionTitle}>¿Cómo funcionará?</Text>
      <View style={styles.steps}>{steps.map(([icon, title, body], index) => <View key={title} style={styles.step}><View style={styles.stepIndex}><Text style={styles.stepIndexText}>{index + 1}</Text></View><View style={styles.stepIcon}><Ionicons name={icon} size={21} color={colors.tealDark} /></View><View style={styles.stepCopy}><Text style={styles.stepTitle}>{title}</Text><Text style={styles.stepBody}>{body}</Text></View></View>)}</View>
      {requested ? <View style={styles.requested}><Ionicons name="checkmark-circle" size={22} color={colors.success} /><View style={styles.requestedCopy}><Text style={styles.requestedTitle}>Interés registrado</Text><Text style={styles.requestedBody}>Te avisaremos cuando el proceso de vendedores esté listo para probarse.</Text></View></View> : <Button label="Quiero vender en NOMI" onPress={() => setRequested(true)} />}
      <Text style={styles.disclaimer}>Todavía no solicitamos documentos ni enviamos datos. Este recorrido solo valida el interés dentro del prototipo comprador.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.ink, borderRadius: radii.lg, padding: spacing.xl, overflow: 'hidden' },
  heroIcon: { width: 66, height: 66, borderRadius: 22, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' },
  heroEyebrow: { color: '#8FE0D5', fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2, marginTop: spacing.xl },
  heroTitle: { color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 32, lineHeight: 34, marginTop: spacing.sm },
  heroBody: { color: '#D2E6E3', fontSize: 13, lineHeight: 20, marginTop: spacing.sm },
  sectionTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 24, marginVertical: spacing.xl },
  steps: { gap: spacing.md, marginBottom: spacing.xl },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stepIndex: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  stepIndexText: { color: colors.white, fontFamily: fonts.bodyBold, fontSize: 10 },
  stepIcon: { width: 44, height: 44, borderRadius: 15, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  stepCopy: { flex: 1 },
  stepTitle: { color: colors.text, fontFamily: fonts.bodyBold },
  stepBody: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 2 },
  requested: { flexDirection: 'row', gap: spacing.md, backgroundColor: '#EDF8F3', borderRadius: radii.md, padding: spacing.lg },
  requestedCopy: { flex: 1 },
  requestedTitle: { color: colors.success, fontFamily: fonts.bodyBold },
  requestedBody: { color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 3 },
  disclaimer: { color: colors.muted, fontSize: 10, lineHeight: 16, textAlign: 'center', marginTop: spacing.lg },
});
