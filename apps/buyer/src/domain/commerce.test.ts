import { describe, expect, it } from 'vitest';

import type { CartItem, DeliveryAddress } from '../types';
import {
  canUseCashOnDelivery,
  getCartLineId,
  getCartVariantLabel,
  groupCartBySeller,
  quoteCartDeliveries,
} from './commerce';

const centralAddress: DeliveryAddress = {
  id: 'test-address',
  label: 'Casa',
  department: 'Managua',
  municipality: 'Managua',
  neighborhood: 'Los Robles',
  addressLine: 'Dirección de prueba',
  reference: 'Frente al parque',
  recipient: 'Persona de prueba',
  phone: '8888 1234',
  zone: 'central',
};

describe('cart line identity', () => {
  it('separates variants of the same product', () => {
    expect(getCartLineId({ productId: 'p001', color: 'Azul', size: 'M' }))
      .not.toBe(getCartLineId({ productId: 'p001', color: 'Blanco', size: 'M' }));
  });

  it('builds a readable optional variant label', () => {
    expect(getCartVariantLabel({ color: 'Azul', size: 'M' })).toBe('Azul · M');
    expect(getCartVariantLabel({})).toBeUndefined();
  });
});

describe('multi-seller commerce', () => {
  const cart: CartItem[] = [
    { productId: 'p001', quantity: 2, color: 'Azul', size: 'M' },
    { productId: 'p001', quantity: 1, color: 'Blanco', size: 'L' },
    { productId: 'p002', quantity: 1, color: 'Negro' },
  ];

  it('groups by seller without merging product variants', () => {
    const groups = groupCartBySeller(cart);
    expect(groups).toHaveLength(2);
    expect(groups.find((group) => group.sellerId === 's3')?.items).toHaveLength(2);
    expect(new Set(groups.flatMap((group) => group.items.map((item) => item.lineId))).size).toBe(3);
  });

  it('quotes one delivery per seller using the centralized rules', () => {
    const quotes = quoteCartDeliveries(cart, centralAddress);
    expect(quotes).toHaveLength(2);
    expect(quotes.find((quote) => quote.sellerId === 's3')).toMatchObject({
      freeShippingApplied: true,
      standardTotal: 64,
      total: 0,
    });
    expect(quotes.find((quote) => quote.sellerId === 's2')?.total).toBe(74);
  });
});

describe('cash on delivery', () => {
  it('allows the limit in supported zones and rejects unsupported cases', () => {
    expect(canUseCashOnDelivery(5000, centralAddress)).toBe(true);
    expect(canUseCashOnDelivery(5001, centralAddress)).toBe(false);
    expect(canUseCashOnDelivery(1000, { ...centralAddress, zone: 'extended' })).toBe(false);
  });
});
