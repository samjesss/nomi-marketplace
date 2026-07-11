import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import { productById } from '../data/catalog';
import type { CartItem, DeliveryAddress } from '../types';

type AppContextValue = {
  hasSeenOnboarding: boolean;
  isAuthenticated: boolean;
  cart: CartItem[];
  favorites: string[];
  address: DeliveryAddress;
  completeOnboarding: () => void;
  signIn: () => void;
  signOut: () => void;
  addToCart: (productId: string, quantity?: number) => void;
  changeQuantity: (productId: string, delta: number) => void;
  toggleFavorite: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
};

const defaultAddress: DeliveryAddress = {
  label: 'Casa',
  department: 'Managua',
  municipality: 'Managua',
  neighborhood: 'Los Robles',
  addressLine: 'De la iglesia El Carmen, 2 cuadras al lago',
  reference: 'Casa esquinera color blanco, portón verde',
  recipient: 'María López',
  phone: '8888 1234',
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  const addToCart = (productId: string, quantity = 1) => {
    setCart((current) => {
      const existing = current.find((item) => item.productId === productId);
      if (existing) {
        return current.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + quantity } : item,
        );
      }
      return [...current, { productId, quantity }];
    });
  };

  const changeQuantity = (productId: string, delta: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const toggleFavorite = (productId: string) => {
    setFavorites((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  };

  const value = useMemo<AppContextValue>(() => {
    const cartSubtotal = cart.reduce((total, item) => {
      const product = productById(item.productId);
      return total + (product?.price ?? 0) * item.quantity;
    }, 0);

    return {
      hasSeenOnboarding,
      isAuthenticated,
      cart,
      favorites,
      address: defaultAddress,
      completeOnboarding: () => setHasSeenOnboarding(true),
      signIn: () => setIsAuthenticated(true),
      signOut: () => setIsAuthenticated(false),
      addToCart,
      changeQuantity,
      toggleFavorite,
      clearCart: () => setCart([]),
      cartCount: cart.reduce((total, item) => total + item.quantity, 0),
      cartSubtotal,
    };
  }, [cart, favorites, hasSeenOnboarding, isAuthenticated]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp debe usarse dentro de AppProvider');
  return context;
}
