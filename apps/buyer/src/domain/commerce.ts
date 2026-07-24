import { productById, sellerById } from '../data/catalog';
import type { AddressZone, CartItem, DeliveryAddress, Product } from '../types';

export type OrderGroup = {
  sellerId: string;
  sellerName: string;
  items: Array<CartItem & { product: Product; lineId: string }>;
};

export type DeliveryQuote = {
  sellerId: string;
  sellerName: string;
  baseFee: number;
  distanceFee: number;
  weightFee: number;
  volumeFee: number;
  fragileFee: number;
  extraItemFee: number;
  standardTotal: number;
  freeShippingApplied: boolean;
  total: number;
  totalWeightKg: number;
  distanceBand: 'cercana' | 'media' | 'extendida';
  eta: string;
};

export const FREE_SHIPPING_THRESHOLD = 1500;

const distanceFees: Record<DeliveryQuote['distanceBand'], number> = {
  cercana: 18,
  media: 32,
  extendida: 52,
};

const addressEta: Record<AddressZone, string> = {
  central: '2–3 días hábiles',
  outer: '2–4 días hábiles',
  extended: '3–5 días hábiles',
};

export function getCartLineId(item: Pick<CartItem, 'productId' | 'color' | 'size'>): string {
  return [item.productId, item.color ?? '', item.size ?? ''].join('::');
}

export function getCartVariantLabel(item: Pick<CartItem, 'color' | 'size'>): string | undefined {
  return [item.color, item.size].filter(Boolean).join(' · ') || undefined;
}

export function groupCartBySeller(cart: CartItem[]): OrderGroup[] {
  const groups = new Map<string, OrderGroup>();

  cart.forEach((item) => {
    const product = productById(item.productId);
    if (!product) return;
    const seller = sellerById(product.sellerId);
    const existing = groups.get(product.sellerId);
    const groupedItem = { ...item, product, lineId: getCartLineId(item) };

    if (existing) {
      existing.items.push(groupedItem);
      return;
    }

    groups.set(product.sellerId, {
      sellerId: product.sellerId,
      sellerName: seller?.name ?? 'Vendedor NOMI',
      items: [groupedItem],
    });
  });

  return [...groups.values()];
}

function getDistanceBand(sellerZone: 'central' | 'outer', addressZone: AddressZone): DeliveryQuote['distanceBand'] {
  if (addressZone === 'extended') return 'extendida';
  if (sellerZone === 'central' && addressZone === 'central') return 'cercana';
  return 'media';
}

export function quoteDelivery(group: OrderGroup, address: DeliveryAddress): DeliveryQuote {
  const seller = sellerById(group.sellerId);
  const totalUnits = group.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalWeightKg = group.items.reduce((sum, item) => sum + item.product.weightKg * item.quantity, 0);
  const hasFragileItem = group.items.some((item) => item.product.fragile);
  const largestVolume = group.items.reduce<'small' | 'medium' | 'large'>((largest, item) => {
    const rank = { small: 0, medium: 1, large: 2 } as const;
    return rank[item.product.volumeClass] > rank[largest] ? item.product.volumeClass : largest;
  }, 'small');
  const distanceBand = getDistanceBand(seller?.logisticsZone ?? 'central', address.zone);
  const baseFee = 38;
  const distanceFee = distanceFees[distanceBand];
  const weightFee = Math.max(0, Math.ceil(totalWeightKg - 1)) * 10;
  const volumeFee = largestVolume === 'large' ? 28 : largestVolume === 'medium' ? 12 : 0;
  const fragileFee = hasFragileItem ? 18 : 0;
  const extraItemFee = Math.max(0, totalUnits - 1) * 4;
  const subtotal = group.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const standardTotal = baseFee + distanceFee + weightFee + volumeFee + fragileFee + extraItemFee;
  const freeShippingApplied = subtotal >= FREE_SHIPPING_THRESHOLD;

  return {
    sellerId: group.sellerId,
    sellerName: group.sellerName,
    baseFee,
    distanceFee,
    weightFee,
    volumeFee,
    fragileFee,
    extraItemFee,
    standardTotal,
    freeShippingApplied,
    total: freeShippingApplied ? 0 : standardTotal,
    totalWeightKg,
    distanceBand,
    eta: addressEta[address.zone],
  };
}

export function quoteCartDeliveries(cart: CartItem[], address: DeliveryAddress): DeliveryQuote[] {
  return groupCartBySeller(cart).map((group) => quoteDelivery(group, address));
}

export function canUseCashOnDelivery(cartSubtotal: number, address: DeliveryAddress): boolean {
  return cartSubtotal <= 5000 && address.zone !== 'extended';
}
