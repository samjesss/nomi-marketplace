import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PageHeader, Screen, Text } from '../components/ui';
import { colors, fonts, radii, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'BuyerProtection'>;

const policySections = [
  {
    id: 'protected',
    icon: 'shield-checkmark-outline' as const,
    title: 'Pago protegido',
    summary: 'NOMI retiene la liberación hasta completar cada pedido.',
    detail: 'El comprador realiza un pago visible por la compra. Internamente, cada pedido conserva su propio estado. Una cancelación o reclamo puede afectar solo al vendedor correspondiente, sin alterar los demás pedidos.',
  },
  {
    id: 'cash',
    icon: 'cash-outline' as const,
    title: 'Pago contra entrega',
    summary: 'Disponible con reglas distintas y cobertura limitada.',
    detail: 'En el prototipo se habilita para compras de hasta C$5,000 dentro de zonas admitidas de Managua. El dinero se cobra al entregar y no funciona como custodia previa. La elegibilidad final dependerá del perfil del comprador, producto, zona y operación logística.',
  },
  {
    id: 'cancel',
    icon: 'close-circle-outline' as const,
    title: 'Cancelaciones',
    summary: 'Automáticas antes de la recolección; revisadas después.',
    detail: 'Antes de que NOMI Logística recolecte el pedido, la cancelación es completa. Después de la recolección, soporte evalúa si puede detenerse la ruta y qué costos operativos ya se generaron.',
  },
  {
    id: 'returns',
    icon: 'return-down-back-outline' as const,
    title: 'Devoluciones y reembolsos',
    summary: 'Se resuelven por pedido, nunca por toda la compra.',
    detail: 'La categoría, condición del producto y política publicada determinan la elegibilidad. Los reembolsos vuelven al medio original cuando sea posible. Una devolución parcial conserva activos los demás pedidos.',
  },
  {
    id: 'damage',
    icon: 'bandage-outline' as const,
    title: 'Daños y custodia',
    summary: 'Las evidencias determinan en qué etapa ocurrió el daño.',
    detail: 'NOMI solicita fotos del producto, empaque y etiqueta. Se revisan preparación del vendedor, recolección, clasificación y entrega. El pago permanece pausado mientras se determina la responsabilidad.',
  },
];

export function BuyerProtectionScreen({ navigation }: Props) {
  const [openId, setOpenId] = useState(policySections[0]!.id);

  return (
    <Screen header={<PageHeader title="Protección NOMI" onBack={() => navigation.goBack()} />}>
      <View style={styles.hero}>
        <View style={styles.heroOrb} />
        <Ionicons name="shield-checkmark" size={45} color="#8FE0D5" />
        <Text style={styles.heroTitle}>Comprá con reglas claras</Text>
        <Text style={styles.heroBody}>Cada vendedor genera un pedido y una entrega independientes, aunque pagués todo junto.</Text>
      </View>
      <View style={styles.sections}>
        {policySections.map((section) => {
          const open = openId === section.id;
          return (
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} key={section.id} onPress={() => setOpenId(open ? '' : section.id)} style={[styles.section, open && styles.sectionOpen]}>
              <View style={styles.sectionHeader}><View style={[styles.sectionIcon, open && styles.sectionIconOpen]}><Ionicons name={section.icon} size={22} color={open ? colors.white : colors.tealDark} /></View><View style={styles.sectionCopy}><Text style={styles.sectionTitle}>{section.title}</Text><Text style={styles.sectionSummary}>{section.summary}</Text></View><Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={19} color={colors.muted} /></View>
              {open ? <Text style={styles.sectionDetail}>{section.detail}</Text> : null}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.pending}>
        <Ionicons name="flask-outline" size={21} color={colors.warning} />
        <Text style={styles.pendingText}>Estas reglas son provisionales para el prototipo. Antes del MVP deben validarse con operaciones, finanzas, pasarela de pago y asesoría legal en Nicaragua.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { minHeight: 220, backgroundColor: colors.ink, borderRadius: radii.lg, padding: spacing.xl, overflow: 'hidden' },
  heroOrb: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: colors.teal, right: -70, top: -70, opacity: 0.65 },
  heroTitle: { color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 31, marginTop: spacing.lg },
  heroBody: { maxWidth: '84%', color: '#D2E6E3', fontSize: 13, lineHeight: 20, marginTop: spacing.sm },
  sections: { gap: spacing.md, marginTop: spacing.xl },
  section: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg },
  sectionOpen: { borderColor: '#B8DDD7', backgroundColor: '#F8FCFB' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sectionIcon: { width: 44, height: 44, borderRadius: 15, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  sectionIconOpen: { backgroundColor: colors.teal },
  sectionCopy: { flex: 1 },
  sectionTitle: { color: colors.text, fontFamily: fonts.bodyBold },
  sectionSummary: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 3 },
  sectionDetail: { color: colors.text, fontSize: 12, lineHeight: 19, paddingTop: spacing.lg, marginTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.line },
  pending: { flexDirection: 'row', gap: spacing.sm, backgroundColor: '#FFF4DF', borderRadius: radii.md, padding: spacing.md, marginTop: spacing.xl },
  pendingText: { flex: 1, color: '#76521D', fontSize: 11, lineHeight: 17 },
});
