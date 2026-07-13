import { productById, sellerById } from '../data/catalog';
import type { AddressZone, CartItem, DeliveryAddress, Product } from '../types';

export type OrderGroup = {
  sellerId: string;
  sellerName: string;
  items: { product: Product; quantity: number }[];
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
  total: number;
  totalWeightKg: number;
  distanceBand: 'cercana' | 'media' | 'extendida';
  eta: string;
};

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

export function groupCartBySeller(cart: CartItem[]): OrderGroup[] {
  const groups = new Map<string, OrderGroup>();

  cart.forEach((item) => {
    const product = productById(item.productId);
    if (!product) return;
    const seller = sellerById(product.sellerId);
    const existing = groups.get(product.sellerId);
    const groupedItem = { product, quantity: item.quantity };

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

  return {
    sellerId: group.sellerId,
    sellerName: group.sellerName,
    baseFee,
    distanceFee,
    weightFee,
    volumeFee,
    fragileFee,
    extraItemFee,
    total: baseFee + distanceFee + weightFee + volumeFee + fragileFee + extraItemFee,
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
