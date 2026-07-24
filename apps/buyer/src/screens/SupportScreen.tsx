import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Field, PageHeader, Screen, Text } from '../components/ui';
import { useApp } from '../store/AppContext';
import { colors, fonts, radii, spacing } from '../theme';
import type { OrderStatus, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Support'>;
type Reason = 'cancel' | 'return' | 'damaged' | 'missing' | 'other';

const reasons: { id: Reason; label: string; detail: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'cancel', label: 'Cancelar pedido', detail: 'Disponible antes de la recolección', icon: 'close-circle-outline' },
  { id: 'return', label: 'Devolver un producto', detail: 'Después de recibirlo', icon: 'return-down-back-outline' },
  { id: 'damaged', label: 'Llegó dañado', detail: 'Revisión de empaque y custodia', icon: 'bandage-outline' },
  { id: 'missing', label: 'Falta algo', detail: 'Producto o pieza incompleta', icon: 'cube-outline' },
  { id: 'other', label: 'Otra consulta', detail: 'Hablar con soporte NOMI', icon: 'chatbubble-ellipses-outline' },
];

const collectedStatuses = new Set<OrderStatus>(['collected', 'sorting', 'in_transit', 'last_mile', 'delivered', 'buyer_confirmed']);

export function SupportScreen({ route, navigation }: Props) {
  const { purchases } = useApp();
  const [reason, setReason] = useState<Reason | null>(route.params?.initialReason ?? null);
  const [detail, setDetail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const orderId = route.params?.orderId;
  const orderStatus = purchases.flatMap((purchase) => purchase.orders).find((order) => order.id === orderId)?.status;
  const orderAlreadyCollected = orderStatus ? collectedStatuses.has(orderStatus) : false;
  const cancellationBlocked = reason === 'cancel' && orderAlreadyCollected;

  if (submitted) {
    return (
      <Screen scroll={false} style={styles.successScreen}>
        <View style={styles.successIcon}><Ionicons name="checkmark" size={38} color={colors.white} /></View>
        <Text style={styles.successTitle}>Solicitud recibida</Text>
        <Text style={styles.successBody}>Creamos el caso AYU-2607-18{orderId ? ` para ${orderId}` : ''}. Te notificaremos cada actualización dentro de NOMI.</Text>
        <View style={styles.successNote}><Ionicons name="shield-checkmark-outline" size={20} color={colors.success} /><Text style={styles.successNoteText}>Si existe un pago protegido, permanece retenido mientras revisamos el caso.</Text></View>
        <Button label="Volver a mis pedidos" onPress={() => navigation.navigate('Main', { screen: 'Pedidos' })} />
        <Button label="Cerrar" secondary onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  return (
    <Screen header={<PageHeader title="Ayuda con tu compra" onBack={() => navigation.goBack()} />}>
      {orderId ? <View style={styles.orderPill}><Ionicons name="receipt-outline" size={16} color={colors.tealDark} /><Text style={styles.orderPillText}>{orderId}</Text></View> : null}
      <Text style={styles.heading}>¿Qué necesitás resolver?</Text>
      <Text style={styles.intro}>Elegí una opción y te mostraremos la regla aplicable antes de enviar la solicitud.</Text>
      <View style={styles.reasonList}>
        {reasons.map((item) => (
          <Pressable accessibilityRole="radio" accessibilityState={{ checked: reason === item.id }} key={item.id} onPress={() => setReason(item.id)} style={[styles.reason, reason === item.id && styles.reasonSelected]}>
            <View style={[styles.reasonIcon, reason === item.id && styles.reasonIconSelected]}><Ionicons name={item.icon} size={21} color={reason === item.id ? colors.white : colors.tealDark} /></View>
            <View style={styles.reasonCopy}><Text style={styles.reasonLabel}>{item.label}</Text><Text style={styles.reasonDetail}>{item.detail}</Text></View>
            <View style={[styles.radio, reason === item.id && styles.radioSelected]}>{reason === item.id ? <View style={styles.radioDot} /> : null}</View>
          </Pressable>
        ))}
      </View>
      {reason ? (
        <View style={styles.ruleCard}>
          <View style={styles.ruleHeader}><Ionicons name={cancellationBlocked ? 'alert-circle-outline' : 'information-circle-outline'} size={21} color={cancellationBlocked ? colors.warning : colors.tealDark} /><Text style={styles.ruleTitle}>Regla del prototipo</Text></View>
          <Text style={styles.ruleBody}>{getRuleCopy(reason, cancellationBlocked)}</Text>
        </View>
      ) : null}
      {reason && !cancellationBlocked ? (
        <View style={styles.requestForm}>
          <View>
            <Field label="Contanos brevemente qué ocurrió" multiline maxLength={500} placeholder="Incluí detalles útiles para revisar el caso" value={detail} onChangeText={setDetail} />
            <Text style={styles.characterCount}>{detail.length}/500</Text>
          </View>
          {reason === 'damaged' ? <View style={styles.photoPlaceholder}><Ionicons name="camera-outline" size={24} color={colors.tealDark} /><View style={styles.photoCopy}><Text style={styles.photoTitle}>Evidencia fotográfica</Text><Text style={styles.photoBody}>En el MVP podrás adjuntar fotos del producto, la caja y la etiqueta de custodia.</Text></View></View> : null}
          <Button disabled={detail.trim().length < 5} label="Enviar solicitud" onPress={() => setSubmitted(true)} />
        </View>
      ) : null}
      {cancellationBlocked ? <View style={styles.blockedAction}><Button label="Solicitar revisión con soporte" onPress={() => { setReason('other'); setDetail('Quiero consultar si todavía es posible detener la entrega.'); }} /></View> : null}
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('BuyerProtection')} style={styles.policyLink}><Text style={styles.policyLinkText}>Ver políticas de protección, cancelación y devolución</Text><Ionicons name="arrow-forward" size={17} color={colors.tealDark} /></Pressable>
    </Screen>
  );
}

function getRuleCopy(reason: Reason, cancellationBlocked: boolean): string {
  if (reason === 'cancel') return cancellationBlocked
    ? 'Este pedido ya fue recolectado. La cancelación automática terminó, pero soporte puede revisar si aún es posible detener la entrega y qué costos ya se generaron.'
    : 'Antes de la recolección, la cancelación es completa. Si el pago ya fue autorizado, NOMI inicia la reversión al medio original.';
  if (reason === 'return') return 'Las devoluciones se solicitan desde la entrega. NOMI revisa la categoría, el estado del producto y la política publicada por el vendedor.';
  if (reason === 'damaged') return 'Reportá el daño tan pronto como sea posible. NOMI pausa la liberación del pago y revisa las evidencias de empaque y los registros de custodia.';
  if (reason === 'missing') return 'NOMI compara la publicación, el contenido recibido y el registro del vendedor antes de proponer reposición o reembolso parcial.';
  return 'Soporte revisará el estado del pedido y responderá dentro de la aplicación. Las reglas finales requieren validación comercial y legal.';
}

const styles = StyleSheet.create({
  successScreen: { alignItems: 'center', justifyContent: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl },
  successIcon: { width: 78, height: 78, borderRadius: 39, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' },
  successTitle: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 32, textAlign: 'center' },
  successBody: { color: colors.muted, fontSize: 15, lineHeight: 23, textAlign: 'center' },
  successNote: { flexDirection: 'row', gap: spacing.sm, backgroundColor: '#EDF8F3', borderRadius: radii.md, padding: spacing.md },
  successNoteText: { flex: 1, color: colors.success, fontSize: 12, lineHeight: 18 },
  orderPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radii.pill, backgroundColor: colors.mint, paddingHorizontal: spacing.md, paddingVertical: 8 },
  orderPillText: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 11 },
  heading: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 29, marginTop: spacing.xl },
  intro: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: spacing.sm },
  reasonList: { gap: spacing.sm, marginVertical: spacing.xl },
  reason: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.md },
  reasonSelected: { borderColor: colors.teal, backgroundColor: '#F4FBF9' },
  reasonIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  reasonIconSelected: { backgroundColor: colors.teal },
  reasonCopy: { flex: 1 },
  reasonLabel: { color: colors.text, fontFamily: fonts.bodyBold, fontSize: 13 },
  reasonDetail: { color: colors.muted, fontSize: 11, marginTop: 2 },
  radio: { width: 21, height: 21, borderRadius: 11, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: colors.teal },
  radioDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.teal },
  ruleCard: { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.lg, marginBottom: spacing.lg },
  ruleHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  ruleTitle: { color: colors.ink, fontFamily: fonts.bodyBold },
  ruleBody: { color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: spacing.sm },
  requestForm: { gap: spacing.xl },
  characterCount: { color: colors.muted, fontSize: 10, textAlign: 'right', marginTop: spacing.xs },
  blockedAction: { marginTop: spacing.sm },
  photoPlaceholder: { flexDirection: 'row', gap: spacing.md, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.sage, borderRadius: radii.md, padding: spacing.lg },
  photoCopy: { flex: 1 },
  photoTitle: { color: colors.ink, fontFamily: fonts.bodyBold },
  photoBody: { color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 3 },
  policyLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, marginTop: spacing.lg, paddingVertical: spacing.md },
  policyLinkText: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 12, textAlign: 'center' },
});
