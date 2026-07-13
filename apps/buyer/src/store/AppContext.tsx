import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import { initialNotifications, initialPaymentMethods } from '../data/experience';
import { productById } from '../data/catalog';
import type { BuyerNotification, CartItem, DeliveryAddress, PaymentMethod } from '../types';

type AppContextValue = {
  hasSeenOnboarding: boolean;
  isAuthenticated: boolean;
  cart: CartItem[];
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
  addToCart: (productId: string, quantity?: number) => void;
  changeQuantity: (productId: string, delta: number) => void;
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

export function AppProvider({ children }: PropsWithChildren) {
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [addresses, setAddresses] = useState(defaultAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddresses[0]!.id);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [paymentMethods, setPaymentMethods] = useState(initialPaymentMethods);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string | null>(initialPaymentMethods[0]?.id ?? null);

  const completeOnboarding = useCallback(() => setHasSeenOnboarding(true), []);
  const signIn = useCallback(() => setIsAuthenticated(true), []);
  const signOut = useCallback(() => setIsAuthenticated(false), []);

  const addToCart = useCallback((productId: string, quantity = 1) => {
    setCart((current) => {
      const product = productById(productId);
      const existing = current.find((item) => item.productId === productId);
      if (existing) {
        return current.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(product?.stock ?? 10, item.quantity + quantity) }
            : item,
        );
      }
      return [...current, { productId, quantity: Math.min(product?.stock ?? 10, quantity) }];
    });
  }, []);

  const changeQuantity = useCallback((productId: string, delta: number) => {
    setCart((current) =>
      current
        .map((item) => {
          if (item.productId !== productId) return item;
          const product = productById(productId);
          return { ...item, quantity: Math.min(product?.stock ?? 10, Math.max(0, item.quantity + delta)) };
        })
        .filter((item) => item.quantity > 0),
    );
  }, []);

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

  const value = useMemo<AppContextValue>(() => {
    const cartSubtotal = cart.reduce((total, item) => {
      const product = productById(item.productId);
      return total + (product?.price ?? 0) * item.quantity;
    }, 0);
    const selectedAddress = addresses.find((address) => address.id === selectedAddressId) ?? addresses[0]!;

    return {
      hasSeenOnboarding,
      isAuthenticated,
      cart,
      favorites,
      addresses,
      selectedAddress,
      notifications,
      unreadNotificationCount: notifications.filter((item) => !item.read).length,
      paymentMethods,
      selectedPaymentMethodId,
      completeOnboarding,
      signIn,
      signOut,
      addToCart,
      changeQuantity,
      toggleFavorite,
      clearCart,
      selectAddress,
      saveAddress,
      removeAddress,
      markNotificationRead,
      markAllNotificationsRead,
      addPaymentMethod,
      selectPaymentMethod,
      cartCount: cart.reduce((total, item) => total + item.quantity, 0),
      cartSubtotal,
    };
  }, [
    addPaymentMethod,
    addToCart,
    addresses,
    cart,
    changeQuantity,
    clearCart,
    completeOnboarding,
    favorites,
    hasSeenOnboarding,
    isAuthenticated,
    markAllNotificationsRead,
    markNotificationRead,
    notifications,
    paymentMethods,
    removeAddress,
    saveAddress,
    selectAddress,
    selectPaymentMethod,
    selectedAddressId,
    selectedPaymentMethodId,
    signIn,
    signOut,
    toggleFavorite,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp debe usarse dentro de AppProvider');
  return context;
}
