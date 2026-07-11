import type { NavigatorScreenParams } from '@react-navigation/native';

export type Category = {
  id: string;
  name: string;
  icon: string;
  color: string;
};

export type Seller = {
  id: string;
  name: string;
  location: string;
  rating: number;
  verified: boolean;
};

export type Product = {
  id: string;
  sellerId: string;
  categoryId: string;
  title: string;
  price: number;
  previousPrice?: number;
  image: string;
  rating: number;
  reviewCount: number;
  description: string;
  colors?: string[];
  sizes?: string[];
  weightKg: number;
  fragile: boolean;
  featured?: boolean;
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type DeliveryAddress = {
  label: string;
  department: string;
  municipality: string;
  neighborhood: string;
  addressLine: string;
  reference: string;
  recipient: string;
  phone: string;
};

export type RootStackParamList = {
  Main: NavigatorScreenParams<MainTabsParamList> | undefined;
  Onboarding: undefined;
  Auth: { mode?: 'login' | 'register' } | undefined;
  Product: { productId: string };
  Checkout: undefined;
  OrderSuccess: { purchaseId: string };
  OrderTracking: { orderId: string };
};

export type MainTabsParamList = {
  Inicio: undefined;
  Buscar: undefined;
  Carrito: undefined;
  Pedidos: undefined;
  Cuenta: undefined;
};
