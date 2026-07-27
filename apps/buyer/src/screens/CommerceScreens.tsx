import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, ScrollView, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Reanimated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  withSequence,
  runOnJS,
  useReducedMotion,
} from 'react-native-reanimated';

import { Button, EmptyState, PageHeader, ProductCard, ProductVisual, Screen, Text } from '../components/ui';
import { SafeAreaView } from 'react-native-safe-area-context';
import { productById, products, sellerById } from '../data/catalog';
import { reviewsForProduct } from '../data/experience';
import { canUseCashOnDelivery, FREE_SHIPPING_THRESHOLD, getCartVariantLabel, groupCartBySeller, quoteCartDeliveries, quoteDelivery } from '../domain/commerce';
import { motion } from '../motion';
import { useApp } from '../store/AppContext';
import { colors, fonts, formatMoney, radii, shadow, spacing } from '../theme';
import type { MainTabsParamList, RootStackParamList } from '../types';
import { createProductSharePayload, productShareFeedback, shareProduct } from '../utils/productSharing';

export function ProductScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Product'>) {
  const product = productById(route.params.productId);
  const { addToCart, favorites, selectedAddress, toggleFavorite, cartCount } = useApp();
  const [selectedColor, setSelectedColor] = useState(product?.colors?.[0]);
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string>();
  const addScale = useSharedValue(1);
  const toastTranslateY = useSharedValue(200);
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shareInProgress = useRef(false);

  useEffect(() => {
    if (added) {
      toastTranslateY.value = withTiming(0, { duration: motion.duration.standard });
    } else {
      toastTranslateY.value = withTiming(200, { duration: motion.duration.fast });
    }
  }, [added]);

  useEffect(() => () => {
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
  }, []);

  const addScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: addScale.value }],
  }));

  const toastStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: toastTranslateY.value }],
  }));

  if (!product) return null;
  const seller = sellerById(product.sellerId);
  const favorite = favorites.includes(product.id);
  const deliveryQuote = quoteDelivery({
    sellerId: product.sellerId,
    sellerName: seller?.name ?? 'Vendedor NOMI',
    items: [{ product, productId: product.id, quantity, color: selectedColor, size: selectedSize, lineId: product.id }],
  }, selectedAddress);
  const previewReviews = reviewsForProduct(product.id).slice(0, 2);
  const handleShareProduct = async () => {
    if (shareInProgress.current) return;
    shareInProgress.current = true;
    setSharing(true);
    setShareFeedback(undefined);
    try {
      const payload = createProductSharePayload({ priceLabel: formatMoney(product.price), title: product.title });
      const result = Platform.OS === 'web'
        ? await shareProduct(payload, 'web')
        : await shareProduct(payload, 'native', { textShare: ({ title, text }) => Share.share({ message: text, title }) });
      const feedback = productShareFeedback(result);
      setShareFeedback(feedback);
      if (feedback && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(feedback);
    } catch {
      const feedback = 'No pudimos compartir el producto. Intent\u00E1 de nuevo.';
      setShareFeedback(feedback);
      if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(feedback);
    } finally {
      shareInProgress.current = false;
      setSharing(false);
    }
  };
  const handleAddToCart = () => {
    addToCart(product.id, { quantity, color: selectedColor, size: selectedSize });
    setAdded(true);
    addScale.value = withSequence(
      withTiming(0.96, { duration: motion.duration.press }),
      withSpring(1, motion.spring.press)
    );
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    toastTimeout.current = setTimeout(() => setAdded(false), 3500);
  };
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.productTopActions}>
        <Pressable accessibilityLabel="Volver" accessibilityRole="button" onPress={() => navigation.goBack()} style={styles.circleButton}><Ionicons name="arrow-back" size={21} color={colors.ink} /></Pressable>
        <View style={styles.productActionGroup}>
          <Pressable accessibilityLabel="Compartir producto" accessibilityRole="button" accessibilityState={{ busy: sharing, disabled: sharing }} disabled={sharing} onPress={handleShareProduct} style={[styles.circleButton, sharing && styles.shareButtonDisabled]}><Ionicons name="share-outline" size={21} color={colors.ink} /></Pressable>
          <Pressable accessibilityLabel={favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'} accessibilityRole="button" onPress={() => toggleFavorite(product.id)} style={styles.circleButton}><Ionicons name={favorite ? 'heart' : 'heart-outline'} size={22} color={favorite ? colors.coral : colors.ink} /></Pressable>
          <Pressable accessibilityLabel="Ir al carrito" accessibilityRole="button" onPress={() => navigation.navigate('Cart')} style={styles.circleButton}>
            <Ionicons name="cart-outline" size={22} color={colors.ink} />
            {cartCount > 0 ? (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>
      {shareFeedback ? <View accessibilityLiveRegion="polite" style={styles.shareFeedback}><Text style={styles.shareFeedbackText}>{shareFeedback}</Text></View> : null}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.productContent}>
        <ProductVisual product={product} style={styles.productHero} />
        <View style={styles.productInfo}>
          <View style={styles.productMeta}><Pressable accessibilityRole="button" onPress={() => seller && navigation.navigate('SellerStore', { sellerId: seller.id })}><Text style={styles.sellerName}>{seller?.name} {seller?.verified ? '✓' : ''}</Text></Pressable><Pressable accessibilityRole="button" onPress={() => navigation.navigate('Reviews', { productId: product.id })} style={styles.rating}><Ionicons name="star" size={15} color={colors.warning} /><Text style={styles.ratingText}>{product.rating} ({product.reviewCount})</Text><Ionicons name="chevron-forward" size={14} color={colors.muted} /></Pressable></View>
          <Text style={styles.productName}>{product.title}</Text>
          <View style={styles.priceRow}><Text style={styles.price}>{formatMoney(product.price)}</Text>{product.previousPrice ? <Text style={styles.oldPrice}>{formatMoney(product.previousPrice)}</Text> : null}</View>
          <View style={styles.trustCard}><Ionicons name="shield-checkmark" size={24} color={colors.tealDark} /><View style={styles.trustCopy}><Text style={styles.trustTitle}>Compra protegida por NOMI</Text><Text style={styles.trustBody}>Tu pago se libera cuando confirmás la entrega.</Text></View></View>
          <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Addresses', { selectMode: true })} style={styles.productDeliveryCard}>
            <View style={styles.deliveryIcon}><Ionicons name="navigate-outline" size={22} color={colors.tealDark} /></View>
            <View style={styles.productDeliveryCopy}><Text style={styles.productDeliveryTitle}>Entrega a {selectedAddress.neighborhood}</Text><Text style={styles.productDeliveryBody}>{deliveryQuote.eta} · estimado {formatMoney(deliveryQuote.total)}</Text></View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
          {product.colors?.length ? <OptionGroup title="Color" values={product.colors} selected={selectedColor} onSelect={setSelectedColor} /> : null}
          {product.sizes?.length ? <OptionGroup title="Tamaño" values={product.sizes} selected={selectedSize} onSelect={setSelectedSize} /> : null}
          <View style={styles.productQuantityRow}><View style={styles.quantityCopy}><Text style={styles.blockTitle}>Cantidad</Text><Text style={styles.quantityHint}>{product.stock} disponibles · máximo {Math.min(product.stock, 10)} por compra</Text></View><QuantityStepper value={quantity} onDecrease={() => setQuantity((current) => Math.max(1, current - 1))} onIncrease={() => setQuantity((current) => Math.min(product.stock, 10, current + 1))} /></View>
          <View style={styles.divider} />
          <Text style={styles.blockTitle}>Descripción</Text>
          <Text style={styles.description}>{product.description}</Text>
          <Pressable accessibilityRole="button" onPress={() => seller && navigation.navigate('SellerStore', { sellerId: seller.id })} style={styles.sellerCard}><View style={styles.storeIcon}><Ionicons name="storefront" size={22} color={colors.tealDark} /></View><View style={styles.sellerCopy}><Text style={styles.sellerCardName}>{seller?.name}</Text><Text style={styles.sellerDetails}>{seller?.location} · {seller?.rating} estrellas</Text></View><Ionicons name="chevron-forward" size={18} color={colors.muted} /></Pressable>
          <View style={styles.blockHeader}><Text style={styles.blockTitle}>Opiniones verificadas</Text><Pressable accessibilityRole="button" onPress={() => navigation.navigate('Reviews', { productId: product.id })}><Text style={styles.blockAction}>Ver todas</Text></Pressable></View>
          {previewReviews.map((review) => <Review key={review.id} name={review.author} rating={review.rating} text={review.body} />)}
          <Text style={styles.blockTitle}>También te puede gustar</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>{products.filter((item) => item.categoryId === product.categoryId && item.id !== product.id).slice(0, 5).map((item) => <ProductCard key={item.id} product={item} onPress={() => navigation.push('Product', { productId: item.id })} />)}</ScrollView>
        </View>
      </ScrollView>
      <Reanimated.View
        accessibilityElementsHidden={!added}
        importantForAccessibility={added ? 'yes' : 'no-hide-descendants'}
        style={[styles.cartToast, toastStyle, { pointerEvents: added ? 'auto' : 'none' }]}
      >
        <View style={styles.toastCheck}><Ionicons name="checkmark" size={16} color={colors.white} /></View>
        <View style={styles.toastCopy}><Text style={styles.toastTitle}>{quantity} {quantity === 1 ? 'unidad añadida' : 'unidades añadidas'}</Text><Text style={styles.toastBody}>El carrito se actualizó correctamente.</Text></View>
        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Cart')} style={styles.toastAction}><Text style={styles.toastActionText}>Ver carrito</Text></Pressable>
      </Reanimated.View>
      <View style={styles.stickyBar}><View><Text style={styles.stickyLabel}>{quantity} {quantity === 1 ? 'unidad' : 'unidades'}</Text><Text style={styles.stickyPrice}>{formatMoney(product.price * quantity)}</Text></View><Reanimated.View style={[styles.addButtonWrap, addScaleStyle]}><Pressable accessibilityRole="button" onPress={handleAddToCart} style={[styles.addButton, added && styles.addButtonAdded]}><Ionicons name={added ? 'checkmark-circle' : 'bag-add-outline'} size={20} color={colors.white} /><Text style={styles.addButtonText}>{added ? 'Añadido' : 'Añadir al carrito'}</Text></Pressable></Reanimated.View></View>
    </SafeAreaView>
  );
}

function OptionGroup({ title, values, selected, onSelect }: { title: string; values: string[]; selected?: string; onSelect: (value: string) => void }) {
  return <View style={styles.optionGroup}><View style={styles.optionHeader}><Text style={styles.optionLabel}>{title}</Text><Text style={styles.optionSeparator}>·</Text><Text numberOfLines={1} style={styles.optionSelected}>{selected}</Text></View><View style={styles.optionRow}>{values.map((value) => <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected === value }} hitSlop={2} key={value} onPress={() => onSelect(value)} style={[styles.option, selected === value && styles.optionActive]}><Text style={[styles.optionText, selected === value && styles.optionTextActive]}>{value}</Text></Pressable>)}</View></View>;
}

function Review({ name, rating, text }: { name: string; rating: number; text: string }) {
  return <View style={styles.review}><View style={styles.reviewTop}><Text style={styles.reviewName}>{name}</Text><View style={styles.rating}><Ionicons name="star" size={13} color={colors.warning} /><Text style={styles.ratingText}>{rating.toFixed(1)}</Text></View></View><Text style={styles.reviewText}>{text}</Text></View>;
}

function QuantityStepper({ value, onDecrease, onIncrease, compact = false }: { value: number; onDecrease: () => void; onIncrease: () => void; compact?: boolean }) {
  return <View style={[styles.quantityStepper, compact && styles.quantityStepperCompact]}><Pressable accessibilityLabel="Reducir cantidad" accessibilityRole="button" onPress={onDecrease} style={styles.quantityStepButton}><Ionicons name="remove" size={compact ? 16 : 19} color={colors.ink} /></Pressable><Text style={[styles.quantityStepValue, compact && styles.quantityStepValueCompact]}>{value}</Text><Pressable accessibilityLabel="Aumentar cantidad" accessibilityRole="button" onPress={onIncrease} style={styles.quantityStepButton}><Ionicons name="add" size={compact ? 16 : 19} color={colors.ink} /></Pressable></View>;
}

type CartTabProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabsParamList, 'Carrito'>,
  NativeStackScreenProps<RootStackParamList>
>;

type CartStackProps = NativeStackScreenProps<RootStackParamList, 'Cart'>;

type CartContentProps = {
  presentation: 'tab' | 'stack';
  onBack?: () => void;
  onExplore: () => void;
  onOpenAddress: () => void;
  onOpenSeller: (sellerId: string) => void;
  onOpenProduct: (productId: string) => void;
  onOpenDeliveryDetails: () => void;
  onCheckout: () => void;
};

export function CartScreen({ navigation }: CartTabProps) {
  return (
    <CartContent
      presentation="tab"
      onExplore={() => navigation.navigate('Buscar')}
      onOpenAddress={() => navigation.navigate('Addresses', { selectMode: true })}
      onOpenSeller={(sellerId) => navigation.navigate('SellerStore', { sellerId })}
      onOpenProduct={(productId) => navigation.navigate('Product', { productId })}
      onOpenDeliveryDetails={() => navigation.navigate('DeliveryDetails')}
      onCheckout={() => navigation.navigate('Checkout')}
    />
  );
}

export function CartStackScreen({ navigation }: CartStackProps) {
  return (
    <CartContent
      presentation="stack"
      onBack={() => navigation.goBack()}
      onExplore={() => navigation.navigate('Main', { screen: 'Buscar' })}
      onOpenAddress={() => navigation.navigate('Addresses', { selectMode: true })}
      onOpenSeller={(sellerId) => navigation.navigate('SellerStore', { sellerId })}
      onOpenProduct={(productId) => navigation.navigate('Product', { productId })}
      onOpenDeliveryDetails={() => navigation.navigate('DeliveryDetails')}
      onCheckout={() => navigation.navigate('Checkout')}
    />
  );
}

function CartContent({
  presentation,
  onBack,
  onExplore,
  onOpenAddress,
  onOpenSeller,
  onOpenProduct,
  onOpenDeliveryDetails,
  onCheckout,
}: CartContentProps) {
  const { cart, changeQuantity, cartSubtotal, selectedAddress } = useApp();
  const groups = useMemo(() => groupCartBySeller(cart), [cart]);
  const deliveryQuotes = useMemo(() => quoteCartDeliveries(cart, selectedAddress), [cart, selectedAddress]);
  const deliveryEstimate = deliveryQuotes.reduce((sum, quote) => sum + quote.total, 0);
  const isStackPresentation = presentation === 'stack';
  const header = isStackPresentation && onBack ? <PageHeader title="Tu carrito" onBack={onBack} /> : undefined;
  if (!cart.length) return <Screen tabScreen={!isStackPresentation} header={header}>{!isStackPresentation && <Text style={styles.pageTitle}>Tu carrito</Text>}<EmptyState icon="bag-handle-outline" title="Tu carrito está esperando" body="Explorá productos de negocios locales y agregá tus favoritos." action={<Button label="Explorar productos" onPress={onExplore} />} /></Screen>;
  return (
    <View style={styles.cartRoot}>
    <Screen tabScreen={!isStackPresentation} header={header} style={styles.cartContent}>
      {!isStackPresentation && <Text style={styles.pageTitle}>Tu carrito</Text>}
      <View style={styles.splitNotice}><Ionicons name="information-circle-outline" size={22} color={colors.tealDark} /><Text style={styles.splitText}>Una sola compra, {groups.length} {groups.length === 1 ? 'pedido' : 'pedidos'}. Cada vendedor confirma disponibilidad y NOMI coordina una entrega independiente.</Text></View>
      <Pressable accessibilityRole="button" onPress={onOpenAddress} style={styles.cartAddress}><Ionicons name="location-outline" size={20} color={colors.tealDark} /><View style={styles.cartAddressCopy}><Text style={styles.cartAddressLabel}>ENTREGAR EN</Text><Text numberOfLines={1} style={styles.cartAddressValue}>{selectedAddress.label} · {selectedAddress.neighborhood}</Text></View><Text style={styles.cartAddressAction}>Cambiar</Text></Pressable>
      {groups.map((group, index) => {
        const quote = deliveryQuotes.find((item) => item.sellerId === group.sellerId);
        const groupSubtotal = group.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
        const freeShippingProgress = Math.min(1, groupSubtotal / FREE_SHIPPING_THRESHOLD);
        const amountNeeded = FREE_SHIPPING_THRESHOLD - groupSubtotal;
        return (
        <View key={group.sellerId} style={styles.sellerGroup}>
          <Pressable accessibilityRole="button" onPress={() => onOpenSeller(group.sellerId)} style={styles.sellerGroupHeader}><View style={styles.orderIndex}><Text style={styles.orderIndexText}>{index + 1}</Text></View><View style={styles.sellerGroupCopy}><Text style={styles.sellerGroupEyebrow}>PEDIDO {index + 1}</Text><Text style={styles.sellerGroupName}>{group.sellerName} ✓</Text></View><Ionicons name="chevron-forward" size={18} color={colors.muted} /></Pressable>
          <View style={styles.freeShippingCard}>
            <View style={styles.freeShippingHeader}>
              <Ionicons name={freeShippingProgress >= 1 ? 'gift' : 'car-outline'} size={16} color={freeShippingProgress >= 1 ? colors.tealDark : colors.ink} />
              <Text style={styles.freeShippingText}>
                {freeShippingProgress >= 1 ? '¡Envío gratis alcanzado con este vendedor!' : `Faltan ${formatMoney(amountNeeded)} para envío gratis`}
              </Text>
            </View>
            <View style={styles.progressBarTrack}>
              <View style={[styles.progressBarFill, { width: `${freeShippingProgress * 100}%` }]} />
            </View>
          </View>
          {group.items.map(({ product, quantity, lineId, color, size }) => <View key={lineId} style={styles.cartItem}><Pressable accessibilityLabel={`Abrir ${product.title}`} accessibilityRole="button" onPress={() => onOpenProduct(product.id)}><ProductVisual product={product} style={styles.cartImage} /></Pressable><View style={styles.cartCopy}><Pressable accessibilityRole="button" onPress={() => onOpenProduct(product.id)}><Text numberOfLines={2} style={styles.cartTitle}>{product.title}</Text></Pressable>{getCartVariantLabel({ color, size }) ? <Text style={styles.cartVariant}>{getCartVariantLabel({ color, size })}</Text> : null}<Text style={styles.cartPrice}>{formatMoney(product.price)}</Text><View style={styles.stepper}><Pressable accessibilityLabel={quantity === 1 ? 'Eliminar del carrito' : 'Reducir cantidad'} accessibilityRole="button" onPress={() => changeQuantity(lineId, -1)} style={styles.stepButton}><Ionicons name={quantity === 1 ? 'trash-outline' : 'remove'} size={quantity === 1 ? 16 : 18} color={quantity === 1 ? colors.danger : colors.ink} /></Pressable><Text style={styles.quantity}>{quantity}</Text><Pressable accessibilityLabel="Aumentar cantidad" accessibilityRole="button" onPress={() => changeQuantity(lineId, 1)} style={styles.stepButton}><Ionicons name="add" size={18} color={colors.ink} /></Pressable></View></View></View>)}
          <Pressable accessibilityRole="button" onPress={onOpenDeliveryDetails} style={styles.deliveryEstimate}><Ionicons name="calendar-clear-outline" size={18} color={colors.success} /><View style={styles.deliveryEstimateCopy}><Text style={styles.deliveryText}>{quote?.eta ?? 'Calculando entrega'} · {formatMoney(quote?.total ?? 0)}</Text><Text style={styles.deliveryWhy}>Zona, peso, volumen y manejo incluidos</Text></View><Ionicons name="chevron-forward" size={17} color={colors.success} /></Pressable>
        </View>
      );})}
      <View style={styles.summary}><SummaryRow label="Productos" value={formatMoney(cartSubtotal)} /><SummaryRow label={`${groups.length} ${groups.length === 1 ? 'entrega estimada' : 'entregas estimadas'}`} value={formatMoney(deliveryEstimate)} /><Pressable accessibilityRole="button" onPress={onOpenDeliveryDetails}><Text style={styles.summaryLink}>Ver cómo calculamos las entregas</Text></Pressable><View style={styles.divider} /><SummaryRow label="Total estimado" value={formatMoney(cartSubtotal + deliveryEstimate)} strong /></View>
    </Screen>
      <View style={styles.cartCheckoutBar}>
        <View style={styles.cartCheckoutTotal}><Text style={styles.cartCheckoutLabel}>TOTAL ESTIMADO</Text><Text style={styles.cartCheckoutPrice}>{formatMoney(cartSubtotal + deliveryEstimate)}</Text></View>
        <Pressable accessibilityRole="button" onPress={onCheckout} style={({ pressed }) => [styles.cartCheckoutButton, pressed && styles.cartCheckoutButtonPressed]}><Text style={styles.cartCheckoutButtonText}>Continuar</Text><Ionicons name="arrow-forward" size={18} color={colors.white} /></Pressable>
      </View>
    </View>
  );
}

export function CheckoutScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Checkout'>) {
  const {
    cart,
    cartSubtotal,
    isAuthenticated,
    changeQuantity,
    completePurchase,
    paymentMethods,
    selectedAddress,
    selectedPaymentMethodId,
  } = useApp();
  const [paymentMethod, setPaymentMethod] = useState<'protected' | 'cash'>('protected');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const orderGroups = useMemo(() => groupCartBySeller(cart), [cart]);
  const deliveryQuotes = useMemo(() => quoteCartDeliveries(cart, selectedAddress), [cart, selectedAddress]);
  const sellerCount = orderGroups.length;
  const shipping = deliveryQuotes.reduce((sum, quote) => sum + quote.total, 0);
  const selectedPaymentMethod = paymentMethods.find((method) => method.id === selectedPaymentMethodId);
  const cashEligible = canUseCashOnDelivery(cartSubtotal, selectedAddress);
  if (!isAuthenticated) return <Screen header={<PageHeader title="Finalizar compra" onBack={() => navigation.goBack()} />}><EmptyState icon="lock-closed-outline" title="Ingresá para continuar" body="Necesitamos tus datos para proteger el pago y coordinar cada pedido." action={<Button label="Iniciar sesión o registrarme" onPress={() => navigation.navigate('Auth', { mode: 'login' })} />} /></Screen>;
  if (!cart.length) return <Screen header={<PageHeader title="Finalizar compra" onBack={() => navigation.goBack()} />}><EmptyState icon="bag-handle-outline" title="Tu carrito quedó vacío" body="Añadí al menos un producto antes de finalizar la compra." action={<Button label="Explorar productos" onPress={() => navigation.navigate('Main', { screen: 'Buscar' })} />} /></Screen>;
  const finish = () => {
    const purchase = completePurchase(paymentMethod);
    navigation.replace('OrderSuccess', {
      purchaseId: purchase.id,
      orders: purchase.orders.map((order) => ({ id: order.id, sellerName: order.sellerName })),
    });
  };
  return (
    <Screen
      footer={(
        <View style={styles.checkoutFooterContent}>
          <View style={styles.checkoutFooterTotal}><Text style={styles.checkoutFooterLabel}>TOTAL</Text><Text style={styles.checkoutFooterPrice}>{formatMoney(cartSubtotal + shipping)}</Text></View>
          <View style={styles.checkoutFooterButton}><Button disabled={!termsAccepted || (paymentMethod === 'protected' && !selectedPaymentMethod)} label="Comprar" onPress={finish} icon="lock-closed-outline" /></View>
        </View>
      )}
      header={<PageHeader title="Finalizar compra" onBack={() => navigation.goBack()} />}
      style={styles.checkoutScreen}
    >
      <View style={styles.checkoutHero}>
        <View style={styles.checkoutPatternOne} /><View style={styles.checkoutPatternTwo} />
        <Text style={styles.checkoutEyebrow}>CHECKOUT PROTEGIDO</Text>
        <Text style={styles.checkoutTitle}>Todo listo para comprar</Text>
        <Text style={styles.checkoutSubtitle}>Un pago · {sellerCount} {sellerCount === 1 ? 'pedido independiente' : 'pedidos independientes'}</Text>
      </View>

      <Text style={styles.checkoutStep}>1 · MÉTODO DE PAGO</Text>
      <View style={[styles.cardPayment, paymentMethod === 'protected' && styles.cardPaymentActive]}>
        <Pressable accessibilityRole="radio" accessibilityState={{ checked: paymentMethod === 'protected' }} onPress={() => setPaymentMethod('protected')} style={styles.cardPaymentSelect}>
          <View style={styles.cardPaymentTop}><View style={styles.addCardIcon}><Ionicons name={selectedPaymentMethod ? 'card-outline' : 'add'} size={24} color={colors.tealDark} /></View><View style={styles.cardBrands}><Text style={styles.brandVisa}>VISA</Text><View style={styles.brandMaster}><View style={styles.brandCircleRed} /><View style={styles.brandCircleGold} /></View></View></View>
          <Text style={styles.cardPaymentTitle}>{selectedPaymentMethod ? `${selectedPaymentMethod.brand} •••• ${selectedPaymentMethod.lastFour}` : 'Añadir tarjeta'}</Text><Text style={styles.cardPaymentHint}>Pago protegido · cargo simulado</Text>
          {paymentMethod === 'protected' ? <View style={styles.selectedCheck}><Ionicons name="checkmark" size={14} color={colors.white} /></View> : null}
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('PaymentMethods', { selectMode: true })} style={styles.managePayment}><Text style={styles.managePaymentText}>{selectedPaymentMethod ? 'Cambiar método' : 'Configurar método'}</Text><Ionicons name="chevron-forward" size={16} color={colors.tealDark} /></Pressable>
      </View>
      {cashEligible ? <Pressable accessibilityRole="radio" accessibilityState={{ checked: paymentMethod === 'cash' }} onPress={() => setPaymentMethod('cash')} style={[styles.cashPayment, paymentMethod === 'cash' && styles.cashPaymentActive]}><View style={styles.cashIcon}><Ionicons name="cash-outline" size={22} color={colors.ink} /></View><View style={styles.paymentCopy}><Text style={styles.paymentTitle}>Efectivo</Text><Text style={styles.paymentBody}>Pagás al recibir · máximo C$5,000 · zona admitida</Text></View><View style={styles.paymentRadio}>{paymentMethod === 'cash' ? <View style={styles.paymentRadioDot} /> : null}</View></Pressable> : <View style={styles.cashUnavailable}><Ionicons name="lock-closed-outline" size={19} color={colors.muted} /><View style={styles.paymentCopy}><Text style={styles.cashUnavailableTitle}>Efectivo no disponible</Text><Text style={styles.paymentBody}>{cartSubtotal > 5000 ? 'El total en efectivo supera C$5,000.' : 'La cobertura extendida requiere pago protegido.'}</Text></View></View>}
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('BuyerProtection')} style={styles.protection}><Ionicons name="shield-checkmark" size={29} color={colors.success} /><View style={styles.protectionCopy}><Text style={styles.protectionTitle}>{paymentMethod === 'protected' ? 'Tu compra está protegida' : 'Reglas de pago en efectivo'}</Text><Text style={styles.protectionBody}>{paymentMethod === 'protected' ? 'Cada pedido puede confirmarse, cancelarse o reclamarse por separado.' : 'El cobro en efectivo ocurre en la entrega y no existe custodia previa del dinero.'}</Text></View><Ionicons name="chevron-forward" size={17} color={colors.success} /></Pressable>

      <Text style={styles.checkoutStep}>2 · PRODUCTOS POR VENDEDOR</Text>
      {orderGroups.map((group, index) => {
        const quote = deliveryQuotes.find((item) => item.sellerId === group.sellerId);
        return <View key={group.sellerId} style={styles.checkoutOrder}><View style={styles.checkoutOrderHeader}><View style={styles.checkoutSellerCopy}><Text style={styles.orderSmall}>PEDIDO {index + 1}</Text><Text numberOfLines={1} style={styles.checkoutSeller}>{group.sellerName}</Text></View><View style={styles.checkoutDeliveryCopy}><Text style={styles.checkoutDelivery}>{quote?.eta}</Text><Text style={styles.checkoutDeliveryPrice}>{formatMoney(quote?.total ?? 0)}</Text></View></View>{group.items.map(({ product, quantity, lineId, color, size }) => <View key={lineId} style={styles.checkoutProduct}><ProductVisual compact product={product} style={styles.checkoutProductVisual} /><View style={styles.checkoutProductCopy}><Text numberOfLines={2} style={styles.checkoutProductName}>{product.title}</Text>{getCartVariantLabel({ color, size }) ? <Text style={styles.checkoutVariant}>{getCartVariantLabel({ color, size })}</Text> : null}<View style={styles.checkoutProductBottom}><QuantityStepper compact value={quantity} onDecrease={() => changeQuantity(lineId, -1)} onIncrease={() => changeQuantity(lineId, 1)} /><Text style={styles.checkoutProductPrice}>{formatMoney(product.price * quantity)}</Text></View></View></View>)}</View>;
      })}

      <Text style={styles.checkoutStep}>3 · DIRECCIÓN DE ENTREGA</Text>
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Addresses', { selectMode: true })} style={styles.addressCard}><View style={styles.addressIcon}><Ionicons name="home" size={21} color={colors.tealDark} /></View><View style={styles.addressCopy}><Text style={styles.addressLabel}>{selectedAddress.label}</Text><Text style={styles.addressText}>{selectedAddress.neighborhood}, {selectedAddress.municipality}</Text><Text style={styles.addressText}>{selectedAddress.addressLine}</Text><Text style={styles.addressReference}>Referencia: {selectedAddress.reference}</Text><Text style={styles.addressRecipient}>{selectedAddress.recipient} · {selectedAddress.phone}</Text></View><Text style={styles.edit}>Editar</Text></Pressable>

      <Text style={styles.checkoutStep}>4 · RESUMEN</Text>
      <View style={styles.summary}><SummaryRow label={`${cart.reduce((sum, item) => sum + item.quantity, 0)} productos`} value={formatMoney(cartSubtotal)} /><SummaryRow label={`${sellerCount} ${sellerCount === 1 ? 'entrega calculada' : 'entregas calculadas'}`} value={formatMoney(shipping)} /><Pressable accessibilityRole="button" onPress={() => navigation.navigate('DeliveryDetails')}><Text style={styles.summaryLink}>Revisar cálculo por pedido</Text></Pressable><View style={styles.divider} /><SummaryRow label="Total" value={formatMoney(cartSubtotal + shipping)} strong /></View>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: termsAccepted }} onPress={() => setTermsAccepted((value) => !value)} style={styles.checkoutTerms}><Ionicons name={termsAccepted ? 'checkbox' : 'square-outline'} size={22} color={colors.teal} /><Text style={styles.checkoutTermsText}>Confirmo la dirección, las entregas separadas y las reglas del método de pago.</Text></Pressable>
    </Screen>
  );
}

function SummaryRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return <View style={styles.summaryRow}><Text style={[styles.summaryLabel, strong && styles.summaryStrong]}>{label}</Text><Text style={[styles.summaryValue, strong && styles.summaryStrong]}>{value}</Text></View>;
}

export function NomiPackageLogo({ size = 100, color = '#FFFFFF' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* Top face */}
      <Path
        d="M50,20 L80,35 L50,50 L20,35 Z"
        fill={color}
      />
      {/* Left face */}
      <Path
        d="M20,35 L50,50 L50,80 L20,65 Z"
        fill={color}
        opacity={0.85}
      />
      {/* Right face - Top bar */}
      <Path
        d="M50,50 L80,35 L80,45 L50,60 Z"
        fill={color}
        opacity={0.9}
      />
      {/* Right face - Bottom bar */}
      <Path
        d="M50,70 L80,55 L80,65 L50,80 Z"
        fill={color}
        opacity={0.9}
      />
    </Svg>
  );
}

const orderSuccessMotion = {
  packageAnticipation: 500,
  packageTravel: 1100,
  checkmarkDelay: 850,
  checkmarkLock: 350,
  checkmarkFade: 150,
  overlayExitDelay: 1750,
  overlayFade: 400,
  notificationAfterConfirmation: 1200,
  reducedNotificationAfterConfirmation: 400,
} as const;

export function OrderSuccessScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'OrderSuccess'>) {
  const { width: screenWidth } = useWindowDimensions();
  const animationWidth = useRef(screenWidth).current;
  const { triggerMockPush } = useApp();
  const reducedMotion = useReducedMotion();
  const [animationDone, setAnimationDone] = useState(reducedMotion);
  const packageX = useSharedValue(0);
  const packageScale = useSharedValue(0);
  const checkmarkScale = useSharedValue(0);
  const checkmarkRotation = useSharedValue(-45);
  const checkmarkOpacity = useSharedValue(0);
  const overlayOpacity = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) {
      setAnimationDone(true);
    } else {
      // Anticipation gives the package direction; the checkmark locks only once
      // the package has cleared the center so both messages remain legible.
      packageScale.value = withSpring(1, motion.spring.expressive);
      packageX.value = withSequence(
        withTiming(-50, { duration: orderSuccessMotion.packageAnticipation }),
        withTiming(animationWidth / 2 + 120, { duration: orderSuccessMotion.packageTravel })
      );
      checkmarkScale.value = withDelay(
        orderSuccessMotion.checkmarkDelay,
        withSequence(
          withTiming(1.15, { duration: orderSuccessMotion.checkmarkLock }),
          withSpring(1, motion.spring.expressive)
        )
      );
      checkmarkRotation.value = withDelay(
        orderSuccessMotion.checkmarkDelay,
        withTiming(0, { duration: orderSuccessMotion.checkmarkLock })
      );
      checkmarkOpacity.value = withDelay(
        orderSuccessMotion.checkmarkDelay,
        withTiming(1, { duration: orderSuccessMotion.checkmarkFade })
      );
      overlayOpacity.value = withDelay(
        orderSuccessMotion.overlayExitDelay,
        withTiming(0, { duration: orderSuccessMotion.overlayFade }, (finished) => {
          if (finished) runOnJS(setAnimationDone)(true);
        })
      );
    }

  }, [animationWidth, reducedMotion]);

  const purchaseId = route.params.purchaseId;

  useEffect(() => {
    if (!animationDone) return undefined;

    // Order feedback should not depend on the animation timeline. Waiting
    // until confirmation is visible makes this reliable if timings change.
    const pushTimer = setTimeout(() => {
      triggerMockPush(
        "NOMI - ¡Pedido Recibido!",
        `Tu pedido ${purchaseId} ya fue enviado a los vendedores para su confirmación.`
      );
    }, reducedMotion
      ? orderSuccessMotion.reducedNotificationAfterConfirmation
      : orderSuccessMotion.notificationAfterConfirmation);

    return () => clearTimeout(pushTimer);
  }, [animationDone, purchaseId, reducedMotion, triggerMockPush]);

  const packageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: packageX.value },
      { translateY: 0 },
      { scale: packageScale.value },
    ],
  }));

  const checkmarkStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: checkmarkScale.value },
      { rotate: `${checkmarkRotation.value}deg` },
    ],
    opacity: checkmarkOpacity.value,
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  if (animationDone) {
    return (
      <SafeAreaView style={styles.successSafe}>
        <View style={styles.successIconOuter}>
          <View style={styles.successIconInside}>
            <Ionicons name="checkmark" size={48} color={colors.white} />
          </View>
        </View>
        <Text accessibilityLiveRegion="polite" accessibilityRole="header" style={styles.successTitle}>
          ¡Compra confirmada!
        </Text>
        <Text style={styles.successBody}>
          Tu compra {route.params.purchaseId} se dividió en {route.params.orders.length} {route.params.orders.length === 1 ? 'pedido' : 'pedidos'}. Cada vendedor confirmará disponibilidad antes de la recolección.
        </Text>
        <View style={styles.successOrders}>
          {route.params.orders.map((order, index) => (
            <View key={order.id} style={styles.successOrderRow}>
              <View style={styles.successOrderIndex}>
                <Text style={styles.successOrderIndexText}>{index + 1}</Text>
              </View>
              <View style={styles.successOrderCopy}>
                <Text style={styles.successOrder}>{order.sellerName}</Text>
                <Text style={styles.successOrderStatus}>{order.id} · Esperando confirmación</Text>
              </View>
            </View>
          ))}
        </View>
        <View style={styles.successActions}>
          <Button label="Ver mis pedidos" onPress={() => navigation.replace('Main', { screen: 'Pedidos' })} />
          <Button label="Seguir comprando" secondary onPress={() => navigation.replace('Main', { screen: 'Inicio' })} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.animationContainer}>
      <Reanimated.View accessibilityLabel="Compra confirmada" accessibilityLiveRegion="polite" accessible style={[styles.animationOverlay, overlayStyle]}>
        {/* Animated Checkmark in the center */}
        <Reanimated.View style={[styles.centerCheckmarkContainer, checkmarkStyle]}>
          <View style={styles.checkmarkCircle}>
            <Ionicons name="checkmark" size={64} color={colors.ink} />
          </View>
        </Reanimated.View>

        {/* Flying Package */}
        <Reanimated.View style={[styles.flyingPackage, packageStyle]}>
          <NomiPackageLogo size={160} />
        </Reanimated.View>
      </Reanimated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  productContent: { paddingBottom: 130 },
  productTopActions: { minHeight: 62, paddingHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.line, zIndex: 20 },
  productActionGroup: { flexDirection: 'row', gap: spacing.sm },
  circleButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center', ...shadow },
  shareButtonDisabled: { opacity: 0.5 },
  shareFeedback: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, backgroundColor: colors.mint, borderBottomWidth: 1, borderBottomColor: colors.line },
  shareFeedbackText: { color: colors.ink, fontFamily: fonts.bodySemiBold, fontSize: 12, lineHeight: 17 },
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
  productDeliveryCard: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.sm },
  deliveryIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  productDeliveryCopy: { flex: 1 },
  productDeliveryTitle: { color: colors.text, fontFamily: fonts.bodyBold, fontSize: 13 },
  productDeliveryBody: { color: colors.muted, fontSize: 11, marginTop: 3 },
  optionGroup: { marginTop: spacing.lg, gap: 10 },
  optionHeader: { minHeight: 24, flexDirection: 'row', alignItems: 'baseline', gap: 7 },
  optionLabel: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 18 },
  optionSeparator: { color: colors.line, fontFamily: fonts.bodyBold, fontSize: 15 },
  blockTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 21, marginTop: spacing.xl, marginBottom: spacing.md },
  optionSelected: { flexShrink: 1, color: colors.muted, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: { minHeight: 40, paddingHorizontal: 13, paddingVertical: 7, borderWidth: 1, borderColor: colors.line, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center' },
  optionActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  optionText: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  optionTextActive: { color: colors.white },
  productQuantityRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: spacing.lg, marginTop: spacing.sm },
  quantityCopy: { flex: 1 },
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
  blockHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing.md },
  blockAction: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 12, marginBottom: spacing.md },
  review: { borderTopWidth: 1, borderTopColor: colors.line, paddingVertical: spacing.lg, gap: spacing.sm },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between' },
  reviewName: { color: colors.text, fontFamily: fonts.bodyBold },
  reviewText: { color: colors.muted, lineHeight: 20 },
  stickyBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line, padding: spacing.lg, paddingBottom: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  stickyLabel: { color: colors.muted, fontSize: 11 },
  stickyPrice: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 22 },
  addButton: { minHeight: 50, backgroundColor: colors.teal, paddingHorizontal: spacing.lg, borderRadius: radii.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  addButtonWrap: { flex: 1, maxWidth: 235, minWidth: 168 },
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
  cartRoot: { flex: 1, backgroundColor: colors.white },
  cartContent: { paddingBottom: 185 },
  cartCheckoutBar: { minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.white, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  cartCheckoutTotal: { flex: 1 },
  cartCheckoutLabel: { color: colors.muted, fontFamily: fonts.bodyBold, fontSize: 9, letterSpacing: 0.8 },
  cartCheckoutPrice: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 22, marginTop: 2 },
  cartCheckoutButton: { minHeight: 50, minWidth: 164, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, borderRadius: radii.md, backgroundColor: colors.teal, paddingHorizontal: spacing.lg },
  cartCheckoutButtonPressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  cartCheckoutButtonText: { color: colors.white, fontFamily: fonts.displayBold, fontSize: 17 },
  splitNotice: { flexDirection: 'row', gap: spacing.md, backgroundColor: colors.mint, borderRadius: radii.md, padding: spacing.lg, marginBottom: spacing.xl },
  splitText: { flex: 1, color: colors.ink, lineHeight: 20, fontSize: 13 },
  cartAddress: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.lg },
  cartAddressCopy: { flex: 1 },
  cartAddressLabel: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 9, letterSpacing: 1 },
  cartAddressValue: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 12, marginTop: 2 },
  cartAddressAction: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 11 },
  sellerGroup: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg, marginBottom: spacing.lg },
  sellerGroupHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.line, paddingBottom: spacing.md },
  sellerGroupCopy: { flex: 1 },
  orderIndex: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  orderIndexText: { color: colors.white, fontFamily: fonts.displayBold },
  sellerGroupEyebrow: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1 },
  sellerGroupName: { color: colors.text, fontFamily: fonts.bodyBold, marginTop: 2 },
  cartItem: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.lg },
  cartImage: { width: 90, height: 90, borderRadius: radii.md, backgroundColor: colors.surface },
  cartCopy: { flex: 1 },
  cartTitle: { color: colors.text, fontFamily: fonts.bodySemiBold, lineHeight: 19 },
  cartVariant: { color: colors.tealDark, fontFamily: fonts.bodySemiBold, fontSize: 11, marginTop: 3 },
  cartPrice: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 19, marginTop: 5 },
  stepper: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.line, borderRadius: radii.pill, marginTop: spacing.md },
  stepButton: { width: 34, height: 32, alignItems: 'center', justifyContent: 'center' },
  quantity: { minWidth: 28, textAlign: 'center', fontFamily: fonts.displayBold },
  deliveryEstimate: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center', backgroundColor: '#EDF8F3', padding: spacing.md, borderRadius: radii.sm },
  deliveryEstimateCopy: { flex: 1 },
  deliveryText: { color: colors.success, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  deliveryWhy: { color: colors.muted, fontSize: 10, marginTop: 3 },
  summary: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.md, marginVertical: spacing.xl },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { color: colors.muted },
  summaryValue: { color: colors.text, fontFamily: fonts.bodySemiBold },
  summaryStrong: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 20 },
  summaryLink: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 11 },
  checkoutScreen: { paddingHorizontal: spacing.md },
  checkoutHero: { minHeight: 215, backgroundColor: colors.ink, borderRadius: 26, padding: spacing.xl, overflow: 'hidden', justifyContent: 'flex-end' },
  checkoutPatternOne: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: colors.teal, right: -50, top: -65, opacity: 0.72 },
  checkoutPatternTwo: { position: 'absolute', width: 78, height: 78, borderRadius: 39, backgroundColor: colors.sand, right: 78, bottom: -36, opacity: 0.8 },
  checkoutEyebrow: { color: '#8FE0D5', fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2 },
  checkoutTitle: { color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 34, lineHeight: 35, marginTop: 4, maxWidth: 280 },
  checkoutSubtitle: { color: '#D2E6E3', fontFamily: fonts.bodyMedium, fontSize: 13, marginTop: 7 },
  checkoutStep: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 1.1, marginTop: spacing.xl, marginBottom: spacing.md },
  cardPayment: { minHeight: 150, borderWidth: 1.5, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg, backgroundColor: colors.white, position: 'relative' },
  cardPaymentActive: { borderColor: colors.teal, backgroundColor: '#F5FBFA' },
  cardPaymentSelect: { flex: 1 },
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
  managePayment: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.md, paddingVertical: 4 },
  managePaymentText: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 11 },
  cashPayment: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.lg, marginTop: spacing.md },
  cashPaymentActive: { borderColor: colors.teal, backgroundColor: '#F5FBFA' },
  cashUnavailable: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.lg, marginTop: spacing.md, backgroundColor: colors.surface },
  cashUnavailableTitle: { color: colors.muted, fontFamily: fonts.bodyBold },
  cashIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  checkoutOrder: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg, marginBottom: spacing.md, backgroundColor: colors.white },
  checkoutOrderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.line },
  checkoutSellerCopy: { flex: 1, paddingRight: spacing.md },
  orderSmall: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 9, letterSpacing: 1 },
  checkoutSeller: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 19, marginTop: 2 },
  checkoutDeliveryCopy: { maxWidth: 98, alignItems: 'flex-end' },
  checkoutDelivery: { color: colors.success, fontFamily: fonts.bodySemiBold, fontSize: 10, maxWidth: 88, textAlign: 'right', lineHeight: 14 },
  checkoutDeliveryPrice: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 14, marginTop: 3 },
  checkoutProduct: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: spacing.md },
  checkoutProductVisual: { width: 58, height: 58, borderRadius: radii.sm },
  checkoutProductCopy: { flex: 1 },
  checkoutProductName: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 12, lineHeight: 16 },
  checkoutVariant: { color: colors.tealDark, fontFamily: fonts.bodySemiBold, fontSize: 10, marginTop: 2 },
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
  checkoutTerms: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.lg },
  checkoutTermsText: { flex: 1, color: colors.muted, fontSize: 11, lineHeight: 17 },
  checkoutFooterContent: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  checkoutFooterTotal: { minWidth: 104 },
  checkoutFooterLabel: { color: colors.muted, fontFamily: fonts.bodyBold, fontSize: 9, letterSpacing: 0.8 },
  checkoutFooterPrice: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 21, marginTop: 2 },
  checkoutFooterButton: { flex: 1 },
  successSafe: { flex: 1, backgroundColor: colors.white, padding: spacing.xl, justifyContent: 'center', alignItems: 'center' },
  successIconOuter: { marginBottom: spacing.xl },
  successIconInside: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center', ...shadow },
  successTitle: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 36, textAlign: 'center' },
  successBody: { color: colors.muted, fontSize: 16, lineHeight: 24, textAlign: 'center', marginTop: spacing.md },
  successOrders: { alignSelf: 'stretch', backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.lg, gap: spacing.md, marginTop: spacing.xl },
  successOrderRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  successOrderIndex: { width: 30, height: 30, borderRadius: 10, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  successOrderIndexText: { color: colors.tealDark, fontFamily: fonts.displayBold },
  successOrderCopy: { flex: 1 },
  successOrder: { color: colors.text, fontFamily: fonts.bodySemiBold },
  successOrderStatus: { color: colors.muted, fontSize: 10, marginTop: 3 },
  successActions: { alignSelf: 'stretch', gap: spacing.md, marginTop: spacing.xl },
  animationContainer: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.white, zIndex: 999 },
  animationOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.ink, justifyContent: 'center', alignItems: 'center' },
  flyingPackage: { position: 'absolute', top: '50%', left: '50%', marginLeft: -80, marginTop: -80 },
  centerCheckmarkContainer: { justifyContent: 'center', alignItems: 'center', gap: spacing.md },
  checkmarkCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: colors.white, justifyContent: 'center', alignItems: 'center', ...shadow },
  confirmingText: { color: colors.white, fontFamily: fonts.displayBold, fontSize: 20, marginTop: spacing.md },
  cartBadge: { position: 'absolute', top: -4, right: -4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.white },
  cartBadgeText: { color: colors.white, fontFamily: fonts.bodyBold, fontSize: 9 },
  freeShippingCard: { backgroundColor: colors.mint, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.md, marginBottom: spacing.sm },
  freeShippingHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  freeShippingText: { flex: 1, color: colors.ink, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  progressBarTrack: { height: 5, borderRadius: 3, backgroundColor: 'rgba(7,147,146,0.2)', marginTop: 8, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 3, backgroundColor: colors.teal },
});
