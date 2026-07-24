import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';

import { initialNotifications, initialPaymentMethods, initialPurchases } from '../data/experience';
import { productById } from '../data/catalog';
import { getCartLineId, groupCartBySeller, quoteCartDeliveries } from '../domain/commerce';
import type { BuyerNotification, BuyerProfile, CartItem, DeliveryAddress, PaymentMethod, Purchase } from '../types';

type AppContextValue = {
  hasSeenOnboarding: boolean;
  isAuthenticated: boolean;
  profile: BuyerProfile;
  cart: CartItem[];
  purchases: Purchase[];
  favorites: string[];
  addresses: DeliveryAddress[];
  selectedAddress: DeliveryAddress;
  notifications: BuyerNotification[];
  unreadNotificationCount: number;
  paymentMethods: PaymentMethod[];
  selectedPaymentMethodId: string | null;
  completeOnboarding: () => void;
  signIn: () => void;
  signOut: () => void;
  updateProfile: (profile: BuyerProfile) => void;
  addToCart: (productId: string, options?: { quantity?: number; color?: string; size?: string }) => void;
  changeQuantity: (lineId: string, delta: number) => void;
  completePurchase: (paymentMethod: Purchase['paymentMethod']) => Purchase;
  toggleFavorite: (productId: string) => void;
  clearCart: () => void;
  selectAddress: (addressId: string) => void;
  saveAddress: (address: DeliveryAddress) => void;
  removeAddress: (addressId: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  addPaymentMethod: (method: PaymentMethod) => void;
  selectPaymentMethod: (methodId: string) => void;
  cartCount: number;
  cartSubtotal: number;
  mockPush: { title: string; body: string } | null;
  triggerMockPush: (title: string, body: string) => void;
  dismissMockPush: () => void;
};

const defaultAddresses: DeliveryAddress[] = [
  {
    id: 'address-home',
    label: 'Casa',
    department: 'Managua',
    municipality: 'Managua',
    neighborhood: 'Los Robles',
    addressLine: 'De la iglesia El Carmen, 2 cuadras al lago',
    reference: 'Casa esquinera color blanco, portón verde',
    recipient: 'María López',
    phone: '8888 1234',
    zone: 'central',
  },
  {
    id: 'address-work',
    label: 'Trabajo',
    department: 'Managua',
    municipality: 'Managua',
    neighborhood: 'Villa Fontana',
    addressLine: 'Edificio Norte, recepción principal',
    reference: 'Frente al redondel, edificio de vidrio',
    recipient: 'María López',
    phone: '8888 1234',
    zone: 'outer',
  },
];

const AppContext = createContext<AppContextValue | null>(null);

const defaultProfile: BuyerProfile = {
  name: 'María López',
  email: 'maria@correo.com',
  phone: '8888 1234',
};

export function AppProvider({ children }: PropsWithChildren) {
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState(defaultProfile);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [purchases, setPurchases] = useState(initialPurchases);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [addresses, setAddresses] = useState(defaultAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddresses[0]!.id);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [paymentMethods, setPaymentMethods] = useState(initialPaymentMethods);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string | null>(initialPaymentMethods[0]?.id ?? null);
  const [mockPush, setMockPush] = useState<{ title: string; body: string } | null>(null);
  const purchaseSequence = useRef(0);

  const completeOnboarding = useCallback(() => setHasSeenOnboarding(true), []);
  const signIn = useCallback(() => setIsAuthenticated(true), []);
  const signOut = useCallback(() => setIsAuthenticated(false), []);
  const updateProfile = useCallback((nextProfile: BuyerProfile) => setProfile(nextProfile), []);

  const triggerMockPush = useCallback((title: string, body: string) => {
    setMockPush({ title, body });
  }, []);

  const dismissMockPush = useCallback(() => {
    setMockPush(null);
  }, []);

  useEffect(() => {
    if (!mockPush) return undefined;
    const timer = setTimeout(() => setMockPush(null), 4000);
    return () => clearTimeout(timer);
  }, [mockPush]);

  const addToCart = useCallback((productId: string, options: { quantity?: number; color?: string; size?: string } = {}) => {
    const { quantity = 1, color, size } = options;
    setCart((current) => {
      const product = productById(productId);
      const nextItem = { productId, quantity, color, size };
      const lineId = getCartLineId(nextItem);
      const existing = current.find((item) => getCartLineId(item) === lineId);
      if (existing) {
        return current.map((item) =>
          getCartLineId(item) === lineId
            ? { ...item, quantity: Math.min(product?.stock ?? 10, item.quantity + quantity) }
            : item,
        );
      }
      return [...current, { ...nextItem, quantity: Math.min(product?.stock ?? 10, quantity) }];
    });
  }, []);

  const changeQuantity = useCallback((lineId: string, delta: number) => {
    setCart((current) =>
      current
        .map((item) => {
          if (getCartLineId(item) !== lineId) return item;
          const product = productById(item.productId);
          return { ...item, quantity: Math.min(product?.stock ?? 10, Math.max(0, item.quantity + delta)) };
        })
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const completePurchase = useCallback((paymentMethod: Purchase['paymentMethod']) => {
    const orderGroups = groupCartBySeller(cart);
    const purchaseAddress = addresses.find((address) => address.id === selectedAddressId) ?? addresses[0]!;
    const deliveryQuotes = quoteCartDeliveries(cart, purchaseAddress);
    purchaseSequence.current += 1;
    const timestamp = Date.now();
    const suffix = `${String(timestamp).slice(-5)}${purchaseSequence.current}`;
    const orders = orderGroups.map((group, index) => {
      const quote = deliveryQuotes.find((item) => item.sellerId === group.sellerId);
      return {
        id: `PED-${suffix}-${String(index + 1).padStart(2, '0')}`,
        sellerId: group.sellerId,
        sellerName: group.sellerName,
        items: group.items.map(({ product: _product, lineId: _lineId, ...item }) => item),
        subtotal: group.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
        deliveryFee: quote?.total ?? 0,
        eta: quote?.eta ?? 'Fecha por confirmar',
        status: 'pending_seller' as const,
      };
    });
    const purchase: Purchase = {
      id: `NOMI-${suffix}`,
      createdAt: new Date(timestamp).toISOString(),
      paymentMethod,
      total: orders.reduce((sum, order) => sum + order.subtotal + order.deliveryFee, 0),
      orders,
    };
    setPurchases((current) => [purchase, ...current]);
    setCart([]);
    return purchase;
  }, [addresses, cart, selectedAddressId]);

  const toggleFavorite = useCallback((productId: string) => {
    setFavorites((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);
  const selectAddress = useCallback((addressId: string) => setSelectedAddressId(addressId), []);
  const saveAddress = useCallback((address: DeliveryAddress) => {
    setAddresses((current) => {
      const exists = current.some((item) => item.id === address.id);
      return exists
        ? current.map((item) => (item.id === address.id ? address : item))
        : [...current, address];
    });
    setSelectedAddressId(address.id);
  }, []);
  const removeAddress = useCallback((addressId: string) => {
    setAddresses((current) => {
      if (current.length === 1) return current;
      const next = current.filter((address) => address.id !== addressId);
      setSelectedAddressId((selected) => selected === addressId ? next[0]!.id : selected);
      return next;
    });
  }, []);
  const markNotificationRead = useCallback((notificationId: string) => {
    setNotifications((current) => current.map((item) => item.id === notificationId ? { ...item, read: true } : item));
  }, []);
  const markAllNotificationsRead = useCallback(() => {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  }, []);
  const addPaymentMethod = useCallback((method: PaymentMethod) => {
    setPaymentMethods((current) => [...current, method]);
    setSelectedPaymentMethodId(method.id);
  }, []);
  const selectPaymentMethod = useCallback((methodId: string) => setSelectedPaymentMethodId(methodId), []);

  const cartSummary = useMemo(() => cart.reduce((summary, item) => {
    const product = productById(item.productId);
    return {
      count: summary.count + item.quantity,
      subtotal: summary.subtotal + (product?.price ?? 0) * item.quantity,
    };
  }, { count: 0, subtotal: 0 }), [cart]);
  const selectedAddress = useMemo(
    () => addresses.find((address) => address.id === selectedAddressId) ?? addresses[0]!,
    [addresses, selectedAddressId],
  );
  const unreadNotificationCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  const value = useMemo<AppContextValue>(() => {
    return {
      hasSeenOnboarding,
      isAuthenticated,
      profile,
      cart,
      purchases,
      favorites,
      addresses,
      selectedAddress,
      notifications,
      unreadNotificationCount,
      paymentMethods,
      selectedPaymentMethodId,
      completeOnboarding,
      signIn,
      signOut,
      updateProfile,
      addToCart,
      changeQuantity,
      completePurchase,
      toggleFavorite,
      clearCart,
      selectAddress,
      saveAddress,
      removeAddress,
      markNotificationRead,
      markAllNotificationsRead,
      addPaymentMethod,
      selectPaymentMethod,
      cartCount: cartSummary.count,
      cartSubtotal: cartSummary.subtotal,
      mockPush,
      triggerMockPush,
      dismissMockPush,
    };
  }, [
    addPaymentMethod,
    addToCart,
    addresses,
    cart,
    cartSummary,
    changeQuantity,
    clearCart,
    completeOnboarding,
    completePurchase,
    favorites,
    hasSeenOnboarding,
    isAuthenticated,
    markAllNotificationsRead,
    markNotificationRead,
    notifications,
    paymentMethods,
    profile,
    purchases,
    removeAddress,
    saveAddress,
    selectAddress,
    selectPaymentMethod,
    selectedAddress,
    selectedPaymentMethodId,
    signIn,
    signOut,
    toggleFavorite,
    updateProfile,
    mockPush,
    triggerMockPush,
    dismissMockPush,
    unreadNotificationCount,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp debe usarse dentro de AppProvider');
  return context;
}
