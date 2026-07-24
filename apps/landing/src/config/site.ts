export type AudienceRole = 'buyer' | 'seller';

type BuyerDestination =
  | { mode: 'prototype' }
  | { mode: 'stores'; appStoreUrl: string; playStoreUrl: string };

type SellerDestination =
  | { mode: 'prototype' }
  | { mode: 'url'; url: string };

const optionalEnv = (value: string | undefined) => value?.trim() || undefined;

const buyerDestination = (): BuyerDestination => {
  const appStoreUrl = optionalEnv(process.env.NEXT_PUBLIC_BUYER_APP_STORE_URL);
  const playStoreUrl = optionalEnv(process.env.NEXT_PUBLIC_BUYER_PLAY_STORE_URL);
  if (process.env.NEXT_PUBLIC_BUYER_MODE === 'stores' && appStoreUrl && playStoreUrl) {
    return { mode: 'stores', appStoreUrl, playStoreUrl };
  }
  return { mode: 'prototype' };
};

const sellerDestination = (): SellerDestination => {
  const url = optionalEnv(process.env.NEXT_PUBLIC_SELLER_URL);
  if (process.env.NEXT_PUBLIC_SELLER_MODE === 'url' && url) return { mode: 'url', url };
  return { mode: 'prototype' };
};

export const siteConfig = {
  name: 'NOMI',
  description: 'El marketplace local diseñado para comprar y vender con más confianza en Nicaragua.',
  siteUrl: optionalEnv(process.env.NEXT_PUBLIC_SITE_URL),
  destinations: {
    buyer: buyerDestination(),
    seller: sellerDestination(),
  },
  company: {
    legalName: optionalEnv(process.env.NEXT_PUBLIC_COMPANY_LEGAL_NAME),
    email: optionalEnv(process.env.NEXT_PUBLIC_COMPANY_EMAIL),
    phone: optionalEnv(process.env.NEXT_PUBLIC_COMPANY_PHONE),
    address: optionalEnv(process.env.NEXT_PUBLIC_COMPANY_ADDRESS),
  },
  social: {
    instagram: optionalEnv(process.env.NEXT_PUBLIC_INSTAGRAM_URL),
    facebook: optionalEnv(process.env.NEXT_PUBLIC_FACEBOOK_URL),
  },
} as const;

export const publicSiteUrl = siteConfig.siteUrl ?? 'http://localhost:3000';
