import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useIsFocused, type CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { SignOutConfirmationModal } from '../components/SignOutConfirmationModal';
import { Button, EmptyState, NomiMark, Screen, Text } from '../components/ui';
import { useApp } from '../store/AppContext';
import { colors, fonts, radii, spacing } from '../theme';
import type { MainTabsParamList, OrderStatus, RootStackParamList } from '../types';

type OrdersProps = CompositeScreenProps<BottomTabScreenProps<MainTabsParamList, 'Pedidos'>, NativeStackScreenProps<RootStackParamList>>;

const orderStatusContent: Record<OrderStatus, { label: string; detail: string; icon: keyof typeof Ionicons.glyphMap; highlight?: boolean }> = {
  pending_seller: { label: 'Confirmación del vendedor', detail: 'Esperando disponibilidad · hasta 24 h', icon: 'time-outline' },
  confirmed: { label: 'Disponibilidad confirmada', detail: 'Preparando la recolección', icon: 'checkmark-circle-outline' },
  pickup_scheduled: { label: 'Recolección programada', detail: 'NOMI coordina la visita al vendedor', icon: 'calendar-outline' },
  collected: { label: 'Recolectado por NOMI', detail: 'En traslado al centro logístico', icon: 'cube-outline', highlight: true },
  sorting: { label: 'En centro de clasificación', detail: 'Preparando la siguiente ruta', icon: 'git-compare-outline', highlight: true },
  in_transit: { label: 'En tránsito', detail: 'Tu pedido sigue avanzando', icon: 'car-outline', highlight: true },
  last_mile: { label: 'En ruta hacia vos', detail: 'Seguimiento de última milla', icon: 'navigate-outline', highlight: true },
  delivered: { label: 'Entregado', detail: 'Confirmá que recibiste el pedido', icon: 'home-outline', highlight: true },
  buyer_confirmed: { label: 'Entrega confirmada', detail: 'Pedido completado', icon: 'checkmark-done-outline', highlight: true },
  cancelled: { label: 'Cancelado', detail: 'Consultá el estado del reembolso', icon: 'close-circle-outline' },
  disputed: { label: 'En revisión', detail: 'El equipo de soporte está revisando el caso', icon: 'alert-circle-outline' },
};

const orderStatusIndex: Record<OrderStatus, number> = {
  pending_seller: 0,
  confirmed: 1,
  pickup_scheduled: 2,
  collected: 3,
  sorting: 4,
  in_transit: 5,
  last_mile: 6,
  delivered: 7,
  buyer_confirmed: 8,
  cancelled: 0,
  disputed: 0,
};

type OrderStatusDetails = (typeof orderStatusContent)[OrderStatus];

const unknownOrderStatus: OrderStatusDetails = {
  label: 'Estado no disponible',
  detail: 'Estamos actualizando el estado de tu pedido.',
  icon: 'help-circle-outline',
};

function isKnownOrderStatus(status: OrderStatus | string | undefined): status is OrderStatus {
  return typeof status === 'string' && Object.prototype.hasOwnProperty.call(orderStatusContent, status);
}

function getOrderStatusContent(status: OrderStatus | string | undefined): OrderStatusDetails {
  return isKnownOrderStatus(status) ? orderStatusContent[status] : unknownOrderStatus;
}

function getOrderStatusIndex(status: OrderStatus | string | undefined): number {
  return isKnownOrderStatus(status) ? orderStatusIndex[status] : 0;
}

export function OrdersScreen({ navigation }: OrdersProps) {
  const { isAuthenticated, purchases } = useApp();
  if (!isAuthenticated) return <Screen tabScreen><Text style={styles.pageTitle}>Mis pedidos</Text><EmptyState icon="receipt-outline" title="Ingresá para ver tus pedidos" body="Encontrarás el seguimiento y detalle de cada entrega en un solo lugar." action={<Button label="Iniciar sesión" onPress={() => navigation.navigate('Auth', { mode: 'login' })} />} /></Screen>;
  return (
    <Screen tabScreen>
      <Text style={styles.pageTitle}>Mis pedidos</Text>
      {purchases.map((purchase) => (
        <View key={purchase.id} style={styles.purchaseGroup}>
          <Pressable accessibilityRole="button" onPress={() => navigation.navigate('OrderTracking', { orderId: purchase.orders[0]!.id })} style={({ pressed }) => [styles.purchaseCard, pressed && styles.pressed]}><View><Text style={styles.purchaseEyebrow}>COMPRA {purchase.id}</Text><Text style={styles.purchaseTitle}>{purchase.orders.length} {purchase.orders.length === 1 ? 'pedido' : 'pedidos'} · {purchase.orders.length} {purchase.orders.length === 1 ? 'vendedor' : 'vendedores'}</Text></View><Ionicons name="chevron-forward" size={20} color={colors.muted} /></Pressable>
          {purchase.orders.map((order) => {
            const content = getOrderStatusContent(order.status);
            return (
              <Pressable accessibilityRole="button" key={order.id} onPress={() => navigation.navigate('OrderTracking', { orderId: order.id })} style={styles.orderCard}>
                <View style={[styles.orderIcon, content.highlight && styles.orderIconActive]}><Ionicons name={content.icon} size={26} color={content.highlight ? colors.white : colors.tealDark} /></View>
                <View style={styles.orderCopy}><Text style={styles.orderId}>{order.id}</Text><Text style={styles.orderSeller}>{order.sellerName}</Text><Text style={[styles.orderStatus, content.highlight && styles.orderStatusActive]}>{content.label}</Text><Text style={styles.orderTime}>{order.status === 'pending_seller' || !isKnownOrderStatus(order.status) ? content.detail : order.eta}</Text></View>
                <Ionicons name="chevron-forward" size={20} color={colors.muted} />
              </Pressable>
            );
          })}
        </View>
      ))}
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Support')} style={({ pressed }) => [styles.helpCard, pressed && styles.pressed]}><Ionicons name="headset-outline" size={25} color={colors.tealDark} /><View style={styles.helpCopy}><Text style={styles.helpTitle}>¿Necesitás ayuda?</Text><Text style={styles.helpBody}>Cancelaciones, devoluciones y problemas con una entrega.</Text></View><Ionicons name="chevron-forward" size={18} color={colors.tealDark} /></Pressable>
    </Screen>
  );
}

export function OrderTrackingScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'OrderTracking'>) {
  const { purchases } = useApp();
  const order = purchases.flatMap((purchase) => purchase.orders).find((item) => item.id === route.params.orderId);
  if (!order) return <Screen header={<View style={styles.trackingTop}><Pressable accessibilityLabel="Volver" accessibilityRole="button" onPress={() => navigation.goBack()} style={styles.back}><Ionicons name="arrow-back" size={22} color={colors.ink} /></Pressable><Text style={styles.trackingTitle}>Seguimiento</Text></View>}><EmptyState icon="receipt-outline" title="No encontramos este pedido" body="Volvé a Mis pedidos para elegir una compra disponible." /></Screen>;
  const content = getOrderStatusContent(order.status);
  const statusIndex = getOrderStatusIndex(order.status);
  const active = statusIndex >= orderStatusIndex.collected;
  return (
    <Screen
      header={<View style={styles.trackingTop}><Pressable accessibilityLabel="Volver" accessibilityRole="button" onPress={() => navigation.goBack()} style={styles.back}><Ionicons name="arrow-back" size={22} color={colors.ink} /></Pressable><Text style={styles.trackingTitle}>Seguimiento</Text><Pressable accessibilityLabel="Ayuda con este pedido" accessibilityRole="button" onPress={() => navigation.navigate('Support', { orderId: route.params.orderId })} style={styles.helpIconButton}><Ionicons name="help-circle-outline" size={24} color={colors.ink} /></Pressable></View>}
      style={styles.trackingScreen}
    >
      <View style={styles.journeyHero}>
        <View style={styles.journeyOrb} />
        <Text style={styles.journeyEyebrow}>RUTA DEL PEDIDO</Text>
        <Text style={styles.journeyCode}>{route.params.orderId}</Text>
        <View style={styles.journeyNodes}>
          <View style={styles.journeyLine} />
          <JourneyNode icon="storefront-outline" label="Vendedor" complete />
          <JourneyNode icon="git-compare-outline" label="Centro NOMI" complete={statusIndex >= orderStatusIndex.sorting} />
          <JourneyNode icon="home-outline" label="Tu dirección" complete={statusIndex >= orderStatusIndex.delivered} />
        </View>
      </View>
      <View style={styles.trackingCard}>
        <Text style={styles.trackingEyebrow}>ESTADO ACTUAL</Text>
        <Text style={styles.trackingStatus}>{content.label}</Text>
        <Text style={styles.trackingEta}>{order.status === 'pending_seller' || !isKnownOrderStatus(order.status) ? content.detail : order.eta}</Text>
        <View style={styles.trackingNote}><Ionicons name="information-circle-outline" size={20} color={colors.tealDark} /><Text style={styles.trackingNoteText}>{active ? 'El seguimiento GPS aparecerá cuando el pedido salga a última milla.' : 'Si el producto no está disponible, el pago protegido se reversa automáticamente.'}</Text></View>
        <View style={styles.timeline}>
          <TimelineItem active={statusIndex === 0} complete detail="Lunes · 10:12 a. m." label="Compra y pago protegidos" />
          <TimelineItem active={statusIndex === 1} complete={statusIndex > 1} detail={statusIndex >= 1 ? 'Confirmado por el vendedor' : 'Pendiente del vendedor'} label="Disponibilidad confirmada" />
          <TimelineItem active={statusIndex === 3} complete={statusIndex > 3} detail={statusIndex >= 3 ? 'Recolección completada' : 'Se programará al confirmar'} label="Recolectado por NOMI Logística" />
          <TimelineItem active={statusIndex === 4} complete={statusIndex > 4} detail={statusIndex >= 4 ? 'Procesando para la siguiente ruta' : 'Pendiente'} label="Centro de clasificación Managua" />
          <TimelineItem active={statusIndex === 6} complete={statusIndex > 6} detail={statusIndex >= 6 ? 'En ruta hacia tu dirección' : 'Pendiente'} label="Salida a última milla" />
          <TimelineItem active={statusIndex >= 7} complete={statusIndex >= 7} detail={statusIndex >= 7 ? 'Entrega registrada' : 'Pendiente'} isLast label="Entregado y listo para confirmar" />
        </View>
        <Pressable accessibilityRole="button" onPress={() => Share.share({ message: `Seguimiento NOMI ${route.params.orderId} · NM-0716-2607` })} style={styles.logisticsCard}><View style={styles.logisticsIcon}><Ionicons name="cube-outline" size={24} color={colors.tealDark} /></View><View style={styles.logisticsCopy}><Text style={styles.logisticsTitle}>NOMI Logística</Text><Text style={styles.logisticsBody}>Código de seguimiento: NM-0716-2607</Text></View><Ionicons name="share-outline" size={19} color={colors.muted} /></Pressable>
        <Button label={active ? 'Reportar un problema' : 'Cancelar o pedir ayuda'} secondary icon="chatbubble-ellipses-outline" onPress={() => navigation.navigate('Support', { orderId: route.params.orderId, initialReason: active ? 'damaged' : 'cancel' })} />
      </View>
    </Screen>
  );
}

function JourneyNode({ icon, label, complete = false }: { icon: keyof typeof Ionicons.glyphMap; label: string; complete?: boolean }) {
  return <View style={styles.journeyNode}><View style={[styles.journeyNodeIcon, complete && styles.journeyNodeIconComplete]}><Ionicons name={icon} size={20} color={complete ? colors.white : colors.ink} /></View><Text style={[styles.journeyNodeLabel, complete && styles.journeyNodeLabelComplete]}>{label}</Text></View>;
}

function TimelineItem({ label, detail, complete = false, active = false, isLast = false }: { label: string; detail: string; complete?: boolean; active?: boolean; isLast?: boolean }) {
  return (
    <View style={styles.timelineItem}>
      <View style={styles.timelineLeftColumn}>
        {!isLast ? <View style={[styles.timelineLine, (complete || active) && styles.timelineLineActive]} /> : null}
        <View style={[styles.timelineDot, complete && styles.timelineDotComplete, active && styles.timelineDotActive]}>
          {active && !complete ? <View style={styles.activePulseRing} /> : null}
          {complete ? <Ionicons name="checkmark" size={12} color={colors.white} /> : active ? <View style={styles.activeDotInner} /> : null}
        </View>
      </View>
      <View style={styles.timelineCopy}>
        <Text style={[styles.timelineLabel, (complete || active) && styles.timelineLabelComplete]}>{label}</Text>
        <Text style={styles.timelineDetail}>{detail}</Text>
      </View>
    </View>
  );
}

type ProfileProps = CompositeScreenProps<BottomTabScreenProps<MainTabsParamList, 'Cuenta'>, NativeStackScreenProps<RootStackParamList>>;

const menuItems = [
  ['person-outline', 'Información personal', 'personal'],
  ['card-outline', 'Métodos de pago', 'payments'],
  ['location-outline', 'Direcciones', 'addresses'],
  ['heart-outline', 'Favoritos', 'favorites'],
  ['notifications-outline', 'Notificaciones', 'notifications'],
  ['shield-checkmark-outline', 'Protección y privacidad', 'protection'],
] as const;

const profilePatternSequence: Array<{ name: keyof typeof Ionicons.glyphMap; color: string; rotation: string }> = [
  { name: 'storefront', color: colors.white, rotation: '-12deg' },
  { name: 'bag-handle', color: '#8FE0D5', rotation: '12deg' },
  { name: 'cart', color: colors.white, rotation: '-10deg' },
  { name: 'pricetag', color: '#8FE0D5', rotation: '0deg' },
  { name: 'cube', color: '#8FE0D5', rotation: '11deg' },
  { name: 'card', color: colors.white, rotation: '-12deg' },
];
const profilePatternRows = [0, 1, 2, 3, 4] as const;
const profilePatternColumns = Array.from({ length: 11 }, (_, column) => column);
const profilePatternTileWidth = 52;
const profilePatternRowHeight = 44;
const profilePatternDiagonalOffset = 22;

function ProfileHeaderPattern() {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" accessible={false} pointerEvents="none" style={styles.profilePattern}>
      {profilePatternRows.map((row) => (
        <View key={row} style={[styles.profilePatternRow, { top: row * profilePatternRowHeight, transform: [{ translateX: row * profilePatternDiagonalOffset }] }]}>
          {profilePatternColumns.map((column) => {
            const item = profilePatternSequence[(row + column) % profilePatternSequence.length]!;
            return <View key={`${row}-${column}`} style={styles.profilePatternTile}><Ionicons color={item.color} name={item.name} size={30} style={[styles.profilePatternIcon, { transform: [{ rotate: item.rotation }] }]} /></View>;
          })}
        </View>
      ))}
    </View>
  );
}

export function ProfileScreen({ navigation }: ProfileProps) {
  const { isAuthenticated, profile, signOut, unreadNotificationCount } = useApp();
  const [signOutOpen, setSignOutOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'N';
  if (!isAuthenticated) return <><StatusBar style="dark" /><Screen tabScreen><View style={styles.guestHeader}><NomiMark /><Text style={styles.guestTitle}>Tu cuenta NOMI</Text><Text style={styles.guestBody}>Guardá direcciones, seguí pedidos y comprá con pago protegido.</Text><Button label="Iniciar sesión" onPress={() => navigation.navigate('Auth', { mode: 'login' })} /><Button label="Crear cuenta" secondary onPress={() => navigation.navigate('Auth', { mode: 'register' })} /></View></Screen></>;
  return (
    <>
      <StatusBar style={isFocused ? 'light' : 'dark'} />
      <SafeAreaView edges={['left', 'right']} style={styles.profileSafe}>
        <LinearGradient colors={[colors.inkDeep, colors.tealDark]} style={[styles.profileHeader, { paddingTop: insets.top + spacing.lg }]}>
          <ProfileHeaderPattern />
          <NomiMark light />
          <View style={styles.profileIdentity}><View style={styles.profileAvatar}><Text style={styles.profileInitials}>{initials}</Text></View><View><Text style={styles.profileName}>{profile.name}</Text><Text style={styles.profileEmail}>{profile.email}</Text></View></View>
        </LinearGradient>
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={styles.profileContent}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          style={styles.profileScroll}
        >
      <View style={styles.menu}>{menuItems.map(([icon, label, destination]) => <Pressable accessibilityRole="button" key={label} onPress={() => {
        if (destination === 'personal') navigation.navigate('PersonalInfo');
        if (destination === 'payments') navigation.navigate('PaymentMethods');
        if (destination === 'addresses') navigation.navigate('Addresses');
        if (destination === 'favorites') navigation.navigate('Favorites');
        if (destination === 'notifications') navigation.navigate('Notifications');
        if (destination === 'protection') navigation.navigate('BuyerProtection');
      }} style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}><View style={styles.menuIcon}><Ionicons name={icon} size={21} color={colors.tealDark} /></View><Text style={styles.menuLabel}>{label}</Text>{destination === 'notifications' && unreadNotificationCount ? <View style={styles.menuBadge}><Text style={styles.menuBadgeText}>{unreadNotificationCount}</Text></View> : null}<Ionicons name="chevron-forward" size={18} color={colors.muted} /></Pressable>)}</View>
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('SellerInfo')} style={({ pressed }) => [styles.sellerInvite, pressed && styles.pressed]}><Ionicons name="storefront-outline" size={29} color={colors.ink} /><View style={styles.sellerInviteCopy}><Text style={styles.sellerInviteTitle}>¿Tenés un negocio?</Text><Text style={styles.sellerInviteBody}>El registro de vendedor usa un proceso de verificación independiente.</Text></View><Ionicons name="arrow-forward" size={20} color={colors.ink} /></Pressable>
      <Pressable accessibilityRole="button" onPress={() => setSignOutOpen(true)} style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}>
        <View style={styles.signOutIcon}><Ionicons name="log-out-outline" size={20} color={colors.danger} /></View>
        <Text style={styles.signOutText}>Cerrar sesión</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </Pressable>
        </ScrollView>
      <SignOutConfirmationModal
        onCancel={() => setSignOutOpen(false)}
        onConfirm={() => {
          setSignOutOpen(false);
          signOut();
        }}
        visible={signOutOpen}
      />
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  pageTitle: { fontFamily: fonts.displayHeavy, fontSize: 35, color: colors.ink, marginVertical: spacing.lg, letterSpacing: -0.3 },
  purchaseGroup: { marginBottom: spacing.xl },
  purchaseCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.mint, padding: spacing.lg, borderRadius: radii.md, marginBottom: spacing.sm },
  purchaseEyebrow: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1 },
  purchaseTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 18, marginTop: 4 },
  orderCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.line },
  orderIcon: { width: 54, height: 54, borderRadius: 18, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  orderIconActive: { backgroundColor: colors.teal },
  orderCopy: { flex: 1, gap: 3 },
  orderId: { color: colors.muted, fontFamily: fonts.bodyBold, fontSize: 10 },
  orderSeller: { color: colors.text, fontFamily: fonts.bodyBold },
  orderStatus: { color: colors.muted, fontFamily: fonts.bodyBold, fontSize: 13 },
  orderStatusActive: { color: colors.success },
  orderTime: { color: colors.muted, fontSize: 12 },
  helpCard: { flexDirection: 'row', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.lg, marginTop: spacing.xl },
  helpCopy: { flex: 1 },
  helpTitle: { color: colors.ink, fontFamily: fonts.bodyBold },
  helpBody: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 3 },
  trackingScreen: { paddingHorizontal: 0, paddingBottom: 80 },
  trackingTop: { minHeight: 58, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  trackingTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 21 },
  back: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  helpIconButton: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  journeyHero: { minHeight: 260, marginHorizontal: spacing.lg, backgroundColor: colors.ink, borderRadius: 26, padding: spacing.xl, overflow: 'hidden' },
  journeyOrb: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: colors.teal, right: -60, top: -72, opacity: 0.72 },
  journeyEyebrow: { color: '#8FE0D5', fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2 },
  journeyCode: { color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 30, marginTop: 3 },
  journeyNodes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 56, position: 'relative' },
  journeyLine: { position: 'absolute', height: 3, backgroundColor: '#6B9390', left: 36, right: 36, top: 23 },
  journeyNode: { width: '30%', alignItems: 'center', gap: spacing.sm, zIndex: 2 },
  journeyNodeIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#DDE9E7', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: colors.ink },
  journeyNodeIconComplete: { backgroundColor: colors.teal, borderColor: '#87D9D0' },
  journeyNodeLabel: { color: '#9FB8B6', fontFamily: fonts.bodySemiBold, fontSize: 10, textAlign: 'center' },
  journeyNodeLabelComplete: { color: colors.white },
  trackingCard: { marginTop: -24, backgroundColor: colors.white, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: spacing.xl },
  trackingEyebrow: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 1 },
  trackingStatus: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 29, lineHeight: 31, marginTop: spacing.sm },
  trackingEta: { color: colors.success, fontFamily: fonts.bodyBold, marginTop: spacing.sm },
  trackingNote: { flexDirection: 'row', gap: spacing.sm, backgroundColor: colors.mint, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.lg },
  trackingNoteText: { flex: 1, color: colors.ink, fontSize: 12, lineHeight: 18 },
  timeline: { marginVertical: spacing.xl },
  timelineItem: { flexDirection: 'row', gap: spacing.md, minHeight: 65 },
  timelineLeftColumn: { width: 24, alignItems: 'center', position: 'relative' },
  timelineLine: { position: 'absolute', top: 12, bottom: -12, width: 2, backgroundColor: colors.line, zIndex: 1 },
  timelineLineActive: { backgroundColor: colors.teal },
  timelineDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  timelineDotComplete: { backgroundColor: colors.teal, borderColor: colors.teal },
  timelineDotActive: { backgroundColor: colors.white, borderColor: colors.teal },
  activePulseRing: { position: 'absolute', width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(7,147,146,0.22)' },
  activeDotInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.teal },
  timelineCopy: { flex: 1, paddingBottom: spacing.lg },
  timelineLabel: { color: colors.muted, fontFamily: fonts.bodySemiBold },
  timelineLabelComplete: { color: colors.text, fontFamily: fonts.bodyBold },
  timelineDetail: { color: colors.muted, fontSize: 12, marginTop: 4 },
  logisticsCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.lg },
  logisticsIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  logisticsCopy: { flex: 1 },
  logisticsTitle: { color: colors.text, fontFamily: fonts.bodyBold },
  logisticsBody: { color: colors.muted, fontSize: 12, marginTop: 3 },
  guestHeader: { paddingTop: 70, gap: spacing.lg },
  guestTitle: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 37, marginTop: spacing.xl },
  guestBody: { color: colors.muted, fontSize: 16, lineHeight: 24, marginBottom: spacing.md },
  profileSafe: { flex: 1, backgroundColor: colors.white },
  profileScroll: { flex: 1 },
  profileContent: { paddingBottom: spacing.xl },
  profileHeader: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden' },
  profilePattern: { ...StyleSheet.absoluteFillObject },
  profilePatternRow: { position: 'absolute', left: -52, flexDirection: 'row' },
  profilePatternTile: { width: profilePatternTileWidth, height: profilePatternRowHeight, alignItems: 'center', justifyContent: 'center' },
  profilePatternIcon: { opacity: 0.12 },
  profileIdentity: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', marginTop: spacing.xl },
  profileAvatar: { width: 62, height: 62, borderRadius: 31, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  profileInitials: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 19 },
  profileName: { color: colors.white, fontFamily: fonts.displayBold, fontSize: 25 },
  profileEmail: { color: '#D2E6E3', marginTop: 4 },
  menu: { paddingHorizontal: spacing.lg, marginTop: spacing.lg },
  menuItem: { flexDirection: 'row', alignItems: 'center', minHeight: 58, borderBottomWidth: 1, borderBottomColor: colors.line },
  menuIcon: { width: 36 },
  menuLabel: { flex: 1, color: colors.text, fontFamily: fonts.bodySemiBold },
  menuBadge: { minWidth: 22, height: 22, borderRadius: 11, backgroundColor: colors.coral, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm },
  menuBadgeText: { color: colors.white, fontFamily: fonts.bodyBold, fontSize: 10 },
  sellerInvite: { margin: spacing.lg, padding: spacing.lg, borderRadius: radii.lg, backgroundColor: colors.mint, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sellerInviteCopy: { flex: 1 },
  sellerInviteTitle: { color: colors.ink, fontFamily: fonts.bodyBold },
  sellerInviteBody: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 4 },
  signOut: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', minHeight: 64, marginHorizontal: spacing.lg, marginTop: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radii.md, borderWidth: 1, borderColor: '#F2DCDC', backgroundColor: '#FFFAFA' },
  signOutIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#FFF0F0', alignItems: 'center', justifyContent: 'center' },
  signOutText: { flex: 1, color: colors.danger, fontFamily: fonts.bodyBold },
  pressed: { opacity: 0.72, transform: [{ scale: 0.99 }] },
});
