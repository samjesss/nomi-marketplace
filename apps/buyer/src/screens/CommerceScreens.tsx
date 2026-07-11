import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, EmptyState, ProductCard, ProductVisual, Screen, Text } from '../components/ui';
import { productById, products, sellerById } from '../data/catalog';
import { useApp } from '../store/AppContext';
import { colors, fonts, formatMoney, radii, shadow, spacing } from '../theme';
import type { MainTabsParamList, Product, RootStackParamList } from '../types';

export function ProductScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Product'>) {
  const product = productById(route.params.productId);
  const { addToCart, favorites, toggleFavorite } = useApp();
  const [selectedColor, setSelectedColor] = useState(product?.colors?.[0]);
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addScale = useRef(new Animated.Value(1)).current;
  if (!product) return null;
  const seller = sellerById(product.sellerId);
  const favorite = favorites.includes(product.id);
  const handleAddToCart = () => {
    addToCart(product.id, quantity);
    setAdded(true);
    Animated.sequence([
      Animated.spring(addScale, { toValue: 0.94, useNativeDriver: true, speed: 32 }),
      Animated.spring(addScale, { toValue: 1, useNativeDriver: true, friction: 4 }),
    ]).start();
    setTimeout(() => setAdded(false), 1800);
  };
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.productContent}>
        <View style={styles.productTopActions}>
          <Pressable onPress={() => navigation.goBack()} style={styles.circleButton}><Ionicons name="arrow-back" size={21} color={colors.ink} /></Pressable>
          <Pressable onPress={() => toggleFavorite(product.id)} style={styles.circleButton}><Ionicons name={favorite ? 'heart' : 'heart-outline'} size={22} color={favorite ? colors.coral : colors.ink} /></Pressable>
        </View>
        <ProductVisual product={product} style={styles.productHero} />
        <View style={styles.productInfo}>
          <View style={styles.productMeta}><Text style={styles.sellerName}>{seller?.name}</Text><View style={styles.rating}><Ionicons name="star" size={15} color={colors.warning} /><Text style={styles.ratingText}>{product.rating} ({product.reviewCount})</Text></View></View>
          <Text style={styles.productName}>{product.title}</Text>
          <View style={styles.priceRow}><Text style={styles.price}>{formatMoney(product.price)}</Text>{product.previousPrice ? <Text style={styles.oldPrice}>{formatMoney(product.previousPrice)}</Text> : null}</View>
          <View style={styles.trustCard}><Ionicons name="shield-checkmark" size={24} color={colors.tealDark} /><View style={styles.trustCopy}><Text style={styles.trustTitle}>Compra protegida por NOMI</Text><Text style={styles.trustBody}>Tu pago se libera cuando confirmás la entrega.</Text></View></View>
          {product.colors?.length ? <OptionGroup title="Color" values={product.colors} selected={selectedColor} onSelect={setSelectedColor} /> : null}
          {product.sizes?.length ? <OptionGroup title="Tamaño" values={product.sizes} selected={selectedSize} onSelect={setSelectedSize} /> : null}
          <View style={styles.productQuantityRow}><View><Text style={styles.blockTitle}>Cantidad</Text><Text style={styles.quantityHint}>Seleccioná cuántas unidades querés añadir</Text></View><QuantityStepper value={quantity} onDecrease={() => setQuantity((current) => Math.max(1, current - 1))} onIncrease={() => setQuantity((current) => Math.min(10, current + 1))} /></View>
          <View style={styles.divider} />
          <Text style={styles.blockTitle}>Descripción</Text>
          <Text style={styles.description}>{product.description}</Text>
          <View style={styles.sellerCard}><View style={styles.storeIcon}><Ionicons name="storefront" size={22} color={colors.tealDark} /></View><View style={styles.sellerCopy}><Text style={styles.sellerCardName}>{seller?.name}</Text><Text style={styles.sellerDetails}>{seller?.location} · {seller?.rating} estrellas</Text></View><Ionicons name="chevron-forward" size={18} color={colors.muted} /></View>
          <Text style={styles.blockTitle}>Opiniones verificadas</Text>
          <Review name="Ana M." text="Llegó bien empacado y el seguimiento fue muy claro." />
          <Review name="Carlos R." text="El producto coincide con la descripción. Volvería a comprar." />
          <Text style={styles.blockTitle}>También te puede gustar</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>{products.filter((item) => item.categoryId === product.categoryId && item.id !== product.id).slice(0, 5).map((item) => <ProductCard key={item.id} product={item} onPress={() => navigation.push('Product', { productId: item.id })} />)}</ScrollView>
        </View>
      </ScrollView>
      {added ? <View style={styles.cartToast}><View style={styles.toastCheck}><Ionicons name="checkmark" size={16} color={colors.white} /></View><View style={styles.toastCopy}><Text style={styles.toastTitle}>{quantity} {quantity === 1 ? 'unidad añadida' : 'unidades añadidas'}</Text><Text style={styles.toastBody}>El carrito se actualizó correctamente.</Text></View><Pressable onPress={() => navigation.navigate('Main', { screen: 'Carrito' })} style={styles.toastAction}><Text style={styles.toastActionText}>Ver carrito</Text></Pressable></View> : null}
      <View style={styles.stickyBar}><View><Text style={styles.stickyLabel}>{quantity} {quantity === 1 ? 'unidad' : 'unidades'}</Text><Text style={styles.stickyPrice}>{formatMoney(product.price * quantity)}</Text></View><Animated.View style={[styles.addButtonWrap, { transform: [{ scale: addScale }] }]}><Pressable onPress={handleAddToCart} style={[styles.addButton, added && styles.addButtonAdded]}><Ionicons name={added ? 'checkmark-circle' : 'bag-add-outline'} size={20} color={colors.white} /><Text style={styles.addButtonText}>{added ? 'Añadido' : 'Añadir al carrito'}</Text></Pressable></Animated.View></View>
    </SafeAreaView>
  );
}

function OptionGroup({ title, values, selected, onSelect }: { title: string; values: string[]; selected?: string; onSelect: (value: string) => void }) {
  return <View style={styles.optionGroup}><Text style={styles.blockTitle}>{title}: <Text style={styles.optionSelected}>{selected}</Text></Text><View style={styles.optionRow}>{values.map((value) => <Pressable key={value} onPress={() => onSelect(value)} style={[styles.option, selected === value && styles.optionActive]}><Text style={[styles.optionText, selected === value && styles.optionTextActive]}>{value}</Text></Pressable>)}</View></View>;
}

function Review({ name, text }: { name: string; text: string }) {
  return <View style={styles.review}><View style={styles.reviewTop}><Text style={styles.reviewName}>{name}</Text><View style={styles.rating}><Ionicons name="star" size={13} color={colors.warning} /><Text style={styles.ratingText}>5.0</Text></View></View><Text style={styles.reviewText}>{text}</Text></View>;
}

function QuantityStepper({ value, onDecrease, onIncrease, compact = false }: { value: number; onDecrease: () => void; onIncrease: () => void; compact?: boolean }) {
  return <View style={[styles.quantityStepper, compact && styles.quantityStepperCompact]}><Pressable accessibilityLabel="Reducir cantidad" onPress={onDecrease} style={styles.quantityStepButton}><Ionicons name="remove" size={compact ? 16 : 19} color={colors.ink} /></Pressable><Text style={[styles.quantityStepValue, compact && styles.quantityStepValueCompact]}>{value}</Text><Pressable accessibilityLabel="Aumentar cantidad" onPress={onIncrease} style={styles.quantityStepButton}><Ionicons name="add" size={compact ? 16 : 19} color={colors.ink} /></Pressable></View>;
}

type CartProps = CompositeScreenProps<BottomTabScreenProps<MainTabsParamList, 'Carrito'>, NativeStackScreenProps<RootStackParamList>>;

export function CartScreen({ navigation }: CartProps) {
  const { cart, changeQuantity, cartSubtotal } = useApp();
  const grouped = useMemo(() => {
    return cart.reduce<Record<string, { product: Product; quantity: number }[]>>((groups, item) => {
      const product = productById(item.productId);
      if (!product) return groups;
      groups[product.sellerId] = [...(groups[product.sellerId] ?? []), { product, quantity: item.quantity }];
      return groups;
    }, {});
  }, [cart]);
  const deliveryEstimate = Object.keys(grouped).length * 75;
  if (!cart.length) return <Screen><Text style={styles.pageTitle}>Tu carrito</Text><EmptyState icon="bag-handle-outline" title="Tu carrito está esperando" body="Explorá productos de negocios locales y agregá tus favoritos." action={<Button label="Explorar productos" onPress={() => navigation.navigate('Buscar')} />} /></Screen>;
  return (
    <Screen>
      <Text style={styles.pageTitle}>Tu carrito</Text>
      <View style={styles.splitNotice}><Ionicons name="information-circle-outline" size={22} color={colors.tealDark} /><Text style={styles.splitText}>Una sola compra, {Object.keys(grouped).length} {Object.keys(grouped).length === 1 ? 'pedido' : 'pedidos'}. Cada vendedor confirma disponibilidad y NOMI coordina una entrega independiente.</Text></View>
      {Object.entries(grouped).map(([sellerId, items], index) => (
        <View key={sellerId} style={styles.sellerGroup}>
          <View style={styles.sellerGroupHeader}><View style={styles.orderIndex}><Text style={styles.orderIndexText}>{index + 1}</Text></View><View><Text style={styles.sellerGroupEyebrow}>PEDIDO {index + 1}</Text><Text style={styles.sellerGroupName}>{sellerById(sellerId)?.name}</Text></View></View>
          {items.map(({ product, quantity }) => <View key={product.id} style={styles.cartItem}><ProductVisual product={product} style={styles.cartImage} /><View style={styles.cartCopy}><Text numberOfLines={2} style={styles.cartTitle}>{product.title}</Text><Text style={styles.cartPrice}>{formatMoney(product.price)}</Text><View style={styles.stepper}><Pressable onPress={() => changeQuantity(product.id, -1)} style={styles.stepButton}><Ionicons name="remove" size={18} color={colors.ink} /></Pressable><Text style={styles.quantity}>{quantity}</Text><Pressable onPress={() => changeQuantity(product.id, 1)} style={styles.stepButton}><Ionicons name="add" size={18} color={colors.ink} /></Pressable></View></View></View>)}
          <View style={styles.deliveryEstimate}><Ionicons name="calendar-clear-outline" size={18} color={colors.success} /><Text style={styles.deliveryText}>Entrega estimada: 2–4 días hábiles · {formatMoney(75)}</Text></View>
        </View>
      ))}
      <View style={styles.summary}><SummaryRow label="Productos" value={formatMoney(cartSubtotal)} /><SummaryRow label="Envíos estimados" value={formatMoney(deliveryEstimate)} /><View style={styles.divider} /><SummaryRow label="Total estimado" value={formatMoney(cartSubtotal + deliveryEstimate)} strong /></View>
      <Button label="Continuar al checkout" onPress={() => navigation.navigate('Checkout')} />
    </Screen>
  );
}

export function CheckoutScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Checkout'>) {
  const { address, cart, cartSubtotal, isAuthenticated, changeQuantity, clearCart } = useApp();
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>('card');
  const orderGroups = useMemo(() => cart.reduce<Record<string, { product: Product; quantity: number }[]>>((groups, item) => {
    const product = productById(item.productId);
    if (!product) return groups;
    groups[product.sellerId] = [...(groups[product.sellerId] ?? []), { product, quantity: item.quantity }];
    return groups;
  }, {}), [cart]);
  const sellerCount = Object.keys(orderGroups).length;
  const shipping = sellerCount * 75;
  if (!isAuthenticated) return <Screen><Pressable onPress={() => navigation.goBack()} style={styles.checkoutBackText}><Ionicons name="arrow-back" size={20} color={colors.ink} /><Text style={styles.checkoutBackLabel}>Volver al carrito</Text></Pressable><Text style={styles.pageTitle}>Finalizar compra</Text><EmptyState icon="lock-closed-outline" title="Ingresá para continuar" body="Necesitamos tus datos para proteger el pago y coordinar cada pedido." action={<Button label="Iniciar sesión o registrarme" onPress={() => navigation.navigate('Auth', { mode: 'login' })} />} /></Screen>;
  const finish = () => { clearCart(); navigation.replace('OrderSuccess', { purchaseId: 'NOMI-2407' }); };
  return (
    <Screen style={styles.checkoutScreen}>
      <View style={styles.checkoutHero}>
        <View style={styles.checkoutPatternOne} /><View style={styles.checkoutPatternTwo} />
        <Pressable onPress={() => navigation.goBack()} style={styles.checkoutBack}><Ionicons name="arrow-back" size={21} color={colors.white} /></Pressable>
        <Text style={styles.checkoutEyebrow}>CHECKOUT PROTEGIDO</Text>
        <Text style={styles.checkoutTitle}>Todo listo para comprar</Text>
        <Text style={styles.checkoutSubtitle}>Un pago · {sellerCount} {sellerCount === 1 ? 'pedido' : 'pedidos'} independientes</Text>
      </View>

      <Text style={styles.checkoutStep}>1 · MÉTODO DE PAGO</Text>
      <Pressable onPress={() => setPaymentMethod('card')} style={[styles.cardPayment, paymentMethod === 'card' && styles.cardPaymentActive]}>
        <View style={styles.cardPaymentTop}><View style={styles.addCardIcon}><Ionicons name="add" size={25} color={colors.tealDark} /></View><View style={styles.cardBrands}><Text style={styles.brandVisa}>VISA</Text><View style={styles.brandMaster}><View style={styles.brandCircleRed} /><View style={styles.brandCircleGold} /></View></View></View>
        <Text style={styles.cardPaymentTitle}>Añadir tarjeta</Text><Text style={styles.cardPaymentHint}>Crédito o débito · cargo simulado</Text>
        {paymentMethod === 'card' ? <View style={styles.selectedCheck}><Ionicons name="checkmark" size={14} color={colors.white} /></View> : null}
      </Pressable>
      {cartSubtotal <= 5000 ? <Pressable onPress={() => setPaymentMethod('cash')} style={[styles.cashPayment, paymentMethod === 'cash' && styles.cashPaymentActive]}><View style={styles.cashIcon}><Ionicons name="cash-outline" size={22} color={colors.ink} /></View><View style={styles.paymentCopy}><Text style={styles.paymentTitle}>Pago contra entrega</Text><Text style={styles.paymentBody}>Pagás al recibir · máximo C$5,000</Text></View><View style={styles.paymentRadio}>{paymentMethod === 'cash' ? <View style={styles.paymentRadioDot} /> : null}</View></Pressable> : null}
      <View style={styles.protection}><Ionicons name="shield-checkmark" size={29} color={colors.success} /><View style={styles.protectionCopy}><Text style={styles.protectionTitle}>Tu compra está protegida</Text><Text style={styles.protectionBody}>Cada pedido se confirma por separado. Este prototipo no realiza cargos reales.</Text></View></View>

      <Text style={styles.checkoutStep}>2 · PRODUCTOS POR VENDEDOR</Text>
      {Object.entries(orderGroups).map(([sellerId, items], index) => <View key={sellerId} style={styles.checkoutOrder}><View style={styles.checkoutOrderHeader}><View style={styles.checkoutSellerCopy}><Text style={styles.orderSmall}>PEDIDO {index + 1}</Text><Text numberOfLines={1} style={styles.checkoutSeller}>{sellerById(sellerId)?.name}</Text></View><Text style={styles.checkoutDelivery}>2–4 días hábiles</Text></View>{items.map(({ product, quantity }) => <View key={product.id} style={styles.checkoutProduct}><ProductVisual compact product={product} style={styles.checkoutProductVisual} /><View style={styles.checkoutProductCopy}><Text numberOfLines={2} style={styles.checkoutProductName}>{product.title}</Text><View style={styles.checkoutProductBottom}><QuantityStepper compact value={quantity} onDecrease={() => changeQuantity(product.id, -1)} onIncrease={() => changeQuantity(product.id, 1)} /><Text style={styles.checkoutProductPrice}>{formatMoney(product.price * quantity)}</Text></View></View></View>)}</View>)}

      <Text style={styles.checkoutStep}>3 · DIRECCIÓN DE ENTREGA</Text>
      <View style={styles.addressCard}><View style={styles.addressIcon}><Ionicons name="home" size={21} color={colors.tealDark} /></View><View style={styles.addressCopy}><Text style={styles.addressLabel}>{address.label}</Text><Text style={styles.addressText}>{address.neighborhood}, {address.municipality}</Text><Text style={styles.addressText}>{address.addressLine}</Text><Text style={styles.addressReference}>Referencia: {address.reference}</Text><Text style={styles.addressRecipient}>{address.recipient} · {address.phone}</Text></View><Pressable><Text style={styles.edit}>Editar</Text></Pressable></View>

      <Text style={styles.checkoutStep}>4 · RESUMEN</Text>
      <View style={styles.summary}><SummaryRow label={`${cart.reduce((sum, item) => sum + item.quantity, 0)} productos`} value={formatMoney(cartSubtotal)} /><SummaryRow label={`${sellerCount} entregas`} value={formatMoney(shipping)} /><View style={styles.divider} /><SummaryRow label="Total" value={formatMoney(cartSubtotal + shipping)} strong /></View>
      <Button label={`Comprar · ${formatMoney(cartSubtotal + shipping)}`} onPress={finish} icon="lock-closed-outline" />
    </Screen>
  );
}

function SummaryRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return <View style={styles.summaryRow}><Text style={[styles.summaryLabel, strong && styles.summaryStrong]}>{label}</Text><Text style={[styles.summaryValue, strong && styles.summaryStrong]}>{value}</Text></View>;
}

export function OrderSuccessScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'OrderSuccess'>) {
  return <SafeAreaView style={styles.successSafe}><View style={styles.successIcon}><Ionicons name="checkmark" size={54} color={colors.white} /></View><Text style={styles.successTitle}>¡Compra confirmada!</Text><Text style={styles.successBody}>Tu compra {route.params.purchaseId} se dividió en pedidos separados. Cada vendedor confirmará disponibilidad antes de la recolección.</Text><View style={styles.successOrders}><Text style={styles.successOrder}>Pedido 1 · Disponibilidad confirmada</Text><Text style={styles.successOrder}>Pedido 2 · Esperando confirmación</Text></View><View style={styles.successActions}><Button label="Ver mis pedidos" onPress={() => navigation.replace('Main')} /><Button label="Seguir comprando" secondary onPress={() => navigation.replace('Main')} /></View></SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  productContent: { paddingBottom: 130 },
  productTopActions: { position: 'absolute', top: spacing.md, left: spacing.lg, right: spacing.lg, zIndex: 3, flexDirection: 'row', justifyContent: 'space-between' },
  circleButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center', ...shadow },
  productHero: { width: '100%', aspectRatio: 1, backgroundColor: colors.surface },
  productInfo: { padding: spacing.lg },
  productMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  sellerName: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 13 },
  rating: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  ratingText: { color: colors.muted, fontSize: 12 },
  productName: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 34, lineHeight: 36, letterSpacing: -0.2 },
  priceRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', marginVertical: spacing.md },
  price: { fontFamily: fonts.displayBold, fontSize: 28, color: colors.text },
  oldPrice: { color: colors.muted, textDecorationLine: 'line-through' },
  trustCard: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', backgroundColor: colors.mint, borderRadius: radii.md, padding: spacing.lg, marginVertical: spacing.md },
  trustCopy: { flex: 1 },
  trustTitle: { color: colors.ink, fontFamily: fonts.bodyBold, marginBottom: 3 },
  trustBody: { color: colors.muted, fontSize: 13, lineHeight: 18 },
  optionGroup: { marginTop: spacing.lg, gap: spacing.md },
  blockTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 21, marginTop: spacing.xl, marginBottom: spacing.md },
  optionSelected: { color: colors.muted, fontFamily: fonts.bodyMedium },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: { paddingHorizontal: 15, paddingVertical: 10, borderWidth: 1, borderColor: colors.line, borderRadius: radii.pill },
  optionActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  optionText: { color: colors.text, fontFamily: fonts.bodySemiBold },
  optionTextActive: { color: colors.white },
  productQuantityRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: spacing.lg, marginTop: spacing.sm },
  quantityHint: { color: colors.muted, fontSize: 11, lineHeight: 16, maxWidth: 210, marginTop: -8 },
  quantityStepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.ink, borderRadius: radii.pill, minHeight: 44, overflow: 'hidden' },
  quantityStepperCompact: { minHeight: 34, borderColor: colors.line, backgroundColor: colors.surface },
  quantityStepButton: { width: 38, minHeight: 34, alignItems: 'center', justifyContent: 'center' },
  quantityStepValue: { minWidth: 32, color: colors.ink, fontFamily: fonts.displayBold, fontSize: 19, textAlign: 'center' },
  quantityStepValueCompact: { minWidth: 24, fontSize: 15 },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: spacing.lg },
  description: { color: colors.muted, fontSize: 15, lineHeight: 23 },
  sellerCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, borderRadius: radii.md, borderWidth: 1, borderColor: colors.line, marginTop: spacing.xl },
  storeIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  sellerCopy: { flex: 1, marginLeft: spacing.md },
  sellerCardName: { color: colors.text, fontFamily: fonts.bodyBold },
  sellerDetails: { color: colors.muted, fontSize: 12, marginTop: 3 },
  review: { borderTopWidth: 1, borderTopColor: colors.line, paddingVertical: spacing.lg, gap: spacing.sm },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between' },
  reviewName: { color: colors.text, fontFamily: fonts.bodyBold },
  reviewText: { color: colors.muted, lineHeight: 20 },
  stickyBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line, padding: spacing.lg, paddingBottom: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stickyLabel: { color: colors.muted, fontSize: 11 },
  stickyPrice: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 22 },
  addButton: { minHeight: 50, backgroundColor: colors.teal, paddingHorizontal: spacing.xl, borderRadius: radii.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  addButtonWrap: { maxWidth: '67%', flexShrink: 1 },
  addButtonAdded: { backgroundColor: colors.success },
  addButtonText: { color: colors.white, fontFamily: fonts.displayBold, fontSize: 16 },
  cartToast: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: 105, zIndex: 10, flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.ink, borderRadius: radii.md, padding: spacing.md, ...shadow },
  toastCheck: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' },
  toastCopy: { flex: 1 },
  toastTitle: { color: colors.white, fontFamily: fonts.bodyBold, fontSize: 13 },
  toastBody: { color: '#C7D9D7', fontSize: 11, marginTop: 2 },
  toastAction: { paddingVertical: 9, paddingHorizontal: 11, borderRadius: radii.pill, backgroundColor: colors.white },
  toastActionText: { color: colors.ink, fontFamily: fonts.bodyBold, fontSize: 11 },
  pageTitle: { fontFamily: fonts.displayHeavy, fontSize: 35, color: colors.ink, marginVertical: spacing.lg, letterSpacing: -0.3 },
  splitNotice: { flexDirection: 'row', gap: spacing.md, backgroundColor: colors.mint, borderRadius: radii.md, padding: spacing.lg, marginBottom: spacing.xl },
  splitText: { flex: 1, color: colors.ink, lineHeight: 20, fontSize: 13 },
  sellerGroup: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg, marginBottom: spacing.lg },
  sellerGroupHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.line, paddingBottom: spacing.md },
  orderIndex: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  orderIndexText: { color: colors.white, fontFamily: fonts.displayBold },
  sellerGroupEyebrow: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1 },
  sellerGroupName: { color: colors.text, fontFamily: fonts.bodyBold, marginTop: 2 },
  cartItem: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.lg },
  cartImage: { width: 90, height: 90, borderRadius: radii.md, backgroundColor: colors.surface },
  cartCopy: { flex: 1 },
  cartTitle: { color: colors.text, fontFamily: fonts.bodySemiBold, lineHeight: 19 },
  cartPrice: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 19, marginTop: 5 },
  stepper: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.line, borderRadius: radii.pill, marginTop: spacing.md },
  stepButton: { width: 34, height: 32, alignItems: 'center', justifyContent: 'center' },
  quantity: { minWidth: 28, textAlign: 'center', fontFamily: fonts.displayBold },
  deliveryEstimate: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center', backgroundColor: '#EDF8F3', padding: spacing.md, borderRadius: radii.sm },
  deliveryText: { color: colors.success, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  summary: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.md, marginVertical: spacing.xl },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { color: colors.muted },
  summaryValue: { color: colors.text, fontFamily: fonts.bodySemiBold },
  summaryStrong: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 20 },
  checkoutScreen: { paddingHorizontal: spacing.md },
  checkoutBackText: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center', alignSelf: 'flex-start', marginTop: spacing.md },
  checkoutBackLabel: { color: colors.ink, fontFamily: fonts.bodySemiBold },
  checkoutHero: { minHeight: 215, backgroundColor: colors.ink, borderRadius: 26, padding: spacing.xl, overflow: 'hidden', justifyContent: 'flex-end' },
  checkoutPatternOne: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: colors.teal, right: -50, top: -65, opacity: 0.72 },
  checkoutPatternTwo: { position: 'absolute', width: 78, height: 78, borderRadius: 39, backgroundColor: colors.sand, right: 78, bottom: -36, opacity: 0.8 },
  checkoutBack: { position: 'absolute', left: spacing.lg, top: spacing.lg, width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
  checkoutEyebrow: { color: '#8FE0D5', fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2 },
  checkoutTitle: { color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 34, lineHeight: 35, marginTop: 4, maxWidth: 280 },
  checkoutSubtitle: { color: '#D2E6E3', fontFamily: fonts.bodyMedium, fontSize: 13, marginTop: 7 },
  checkoutStep: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 1.1, marginTop: spacing.xl, marginBottom: spacing.md },
  cardPayment: { minHeight: 150, borderWidth: 1.5, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg, backgroundColor: colors.white, position: 'relative' },
  cardPaymentActive: { borderColor: colors.teal, backgroundColor: '#F5FBFA' },
  cardPaymentTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  addCardIcon: { width: 46, height: 46, borderRadius: 23, borderWidth: 1.5, borderColor: colors.teal, alignItems: 'center', justifyContent: 'center' },
  cardBrands: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  brandVisa: { color: '#193B8F', fontFamily: fonts.displayHeavy, fontSize: 16, fontStyle: 'italic' },
  brandMaster: { width: 36, height: 20, position: 'relative' },
  brandCircleRed: { position: 'absolute', left: 1, width: 20, height: 20, borderRadius: 10, backgroundColor: '#EB4D3D' },
  brandCircleGold: { position: 'absolute', right: 1, width: 20, height: 20, borderRadius: 10, backgroundColor: '#F6A800', opacity: 0.86 },
  cardPaymentTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 22, marginTop: spacing.lg },
  cardPaymentHint: { color: colors.muted, fontSize: 12, marginTop: 3 },
  selectedCheck: { position: 'absolute', right: spacing.md, bottom: spacing.md, width: 23, height: 23, borderRadius: 12, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' },
  cashPayment: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.lg, marginTop: spacing.md },
  cashPaymentActive: { borderColor: colors.teal, backgroundColor: '#F5FBFA' },
  cashIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  checkoutOrder: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg, marginBottom: spacing.md, backgroundColor: colors.white },
  checkoutOrderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.line },
  checkoutSellerCopy: { flex: 1, paddingRight: spacing.md },
  orderSmall: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 9, letterSpacing: 1 },
  checkoutSeller: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 19, marginTop: 2 },
  checkoutDelivery: { color: colors.success, fontFamily: fonts.bodySemiBold, fontSize: 10, maxWidth: 88, textAlign: 'right', lineHeight: 14 },
  checkoutProduct: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: spacing.md },
  checkoutProductVisual: { width: 58, height: 58, borderRadius: radii.sm },
  checkoutProductCopy: { flex: 1 },
  checkoutProductName: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 12, lineHeight: 16 },
  checkoutProductBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  checkoutProductPrice: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 16 },
  addressCard: { flexDirection: 'row', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg },
  addressIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  addressCopy: { flex: 1, gap: 3 },
  addressLabel: { color: colors.ink, fontFamily: fonts.bodyBold },
  addressText: { color: colors.text, fontSize: 13, lineHeight: 18 },
  addressReference: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 4 },
  addressRecipient: { color: colors.tealDark, fontFamily: fonts.bodySemiBold, fontSize: 12, marginTop: 5 },
  edit: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 13 },
  paymentCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.lg, marginBottom: spacing.md },
  paymentCardActive: { borderColor: colors.teal, backgroundColor: '#F5FBFA' },
  paymentRadio: { width: 21, height: 21, borderRadius: 11, borderWidth: 2, borderColor: colors.teal, alignItems: 'center', justifyContent: 'center' },
  paymentRadioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.teal },
  paymentCopy: { flex: 1 },
  paymentTitle: { color: colors.text, fontFamily: fonts.bodyBold },
  paymentBody: { color: colors.muted, fontSize: 12, marginTop: 3 },
  protection: { flexDirection: 'row', gap: spacing.md, padding: spacing.lg, backgroundColor: '#EDF8F3', borderRadius: radii.md, marginTop: spacing.md },
  protectionCopy: { flex: 1 },
  protectionTitle: { color: colors.success, fontFamily: fonts.bodyBold },
  protectionBody: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  successSafe: { flex: 1, backgroundColor: colors.white, padding: spacing.xl, justifyContent: 'center', alignItems: 'center' },
  successIcon: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl },
  successTitle: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 36, textAlign: 'center' },
  successBody: { color: colors.muted, fontSize: 16, lineHeight: 24, textAlign: 'center', marginTop: spacing.md },
  successOrders: { alignSelf: 'stretch', backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.lg, gap: spacing.md, marginTop: spacing.xl },
  successOrder: { color: colors.text, fontFamily: fonts.bodySemiBold },
  successActions: { alignSelf: 'stretch', gap: spacing.md, marginTop: spacing.xl },
});
