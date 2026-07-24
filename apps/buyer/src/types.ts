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
  description: string;
  responseTime: string;
  salesCount: number;
  memberSince: string;
  logisticsZone: 'central' | 'outer';
  storefront: {
    tagline: string;
    categoryIds: string[];
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    icon: string;
    collectionTitle: string;
  };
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
  volumeClass: 'small' | 'medium' | 'large';
  fragile: boolean;
  stock: number;
  featured?: boolean;
};

export type CartItem = {
  productId: string;
  quantity: number;
  color?: string;
  size?: string;
};

export type BuyerProfile = {
  name: string;
  email: string;
  phone: string;
};

export type OrderStatus =
  | 'pending_seller'
  | 'confirmed'
  | 'pickup_scheduled'
  | 'collected'
  | 'sorting'
  | 'in_transit'
  | 'last_mile'
  | 'delivered'
  | 'buyer_confirmed'
  | 'cancelled'
  | 'disputed';

export type Order = {
  id: string;
  sellerId: string;
  sellerName: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  eta: string;
  status: OrderStatus;
};

export type Purchase = {
  id: string;
  createdAt: string;
  paymentMethod: 'protected' | 'cash';
  total: number;
  orders: Order[];
};

export type AddressZone = 'central' | 'outer' | 'extended';

export type DeliveryAddress = {
  id: string;
  label: string;
  department: string;
  municipality: string;
  neighborhood: string;
  addressLine: string;
  reference: string;
  recipient: string;
  phone: string;
  zone: AddressZone;
};

export type ProductReview = {
  id: string;
  productId: string;
  author: string;
  initials: string;
  rating: number;
  body: string;
  date: string;
  verified: boolean;
};

export type BuyerNotification = {
  id: string;
  title: string;
  body: string;
  time: string;
  icon: string;
  tone: 'teal' | 'success' | 'warning';
  read: boolean;
  orderId?: string;
};

export type PaymentMethod = {
  id: string;
  brand: 'Visa' | 'Mastercard';
  lastFour: string;
  expiry: string;
};

export type RootStackParamList = {
  Main: NavigatorScreenParams<MainTabsParamList> | undefined;
  Onboarding: undefined;
  Auth: { mode?: 'login' | 'register' } | undefined;
  Product: { productId: string };
  Checkout: undefined;
  OrderSuccess: { purchaseId: string; orders: { id: string; sellerName: string }[] };
  OrderTracking: { orderId: string };
  SellerStore: { sellerId: string };
  StoreDirectory: undefined;
  Reviews: { productId: string };
  Addresses: { selectMode?: boolean } | undefined;
  Notifications: undefined;
  Favorites: undefined;
  Support: { orderId?: string; initialReason?: 'cancel' | 'return' | 'damaged' } | undefined;
  DeliveryDetails: undefined;
  PaymentMethods: { selectMode?: boolean } | undefined;
  PersonalInfo: undefined;
  BuyerProtection: undefined;
  SellerInfo: undefined;
  Cart: undefined;
};

export type MainTabsParamList = {
  Inicio: undefined;
  Buscar: { categoryId?: string; focusSearch?: boolean; focusRequestId?: number; showDeals?: boolean; filterRequestId?: number } | undefined;
  Carrito: undefined;
  Pedidos: undefined;
  Cuenta: undefined;
};
