import type { BuyerNotification, PaymentMethod, ProductReview, Purchase } from '../types';

export const initialPurchases: Purchase[] = [
  {
    id: 'NOMI-2607',
    createdAt: '2026-07-13T10:12:00-06:00',
    paymentMethod: 'protected',
    total: 2486,
    orders: [
      {
        id: 'PED-2607-01',
        sellerId: 's1',
        sellerName: 'Casa Mombacho',
        items: [{ productId: 'p003', quantity: 1, color: 'Verde' }],
        subtotal: 890,
        deliveryFee: 86,
        eta: 'Entrega estimada: jueves 16 de julio',
        status: 'sorting',
      },
      {
        id: 'PED-2607-02',
        sellerId: 's2',
        sellerName: 'Tecno Centro NI',
        items: [{ productId: 'p002', quantity: 1, color: 'Negro' }],
        subtotal: 1450,
        deliveryFee: 60,
        eta: 'El vendedor tiene hasta 24 horas para confirmar',
        status: 'pending_seller',
      },
    ],
  },
];

export const initialNotifications: BuyerNotification[] = [
  {
    id: 'n1',
    title: 'Tu pedido avanzó',
    body: 'PED-2607-01 llegó al centro de clasificación de Managua.',
    time: 'Hace 18 min',
    icon: 'git-compare-outline',
    tone: 'teal',
    read: false,
    orderId: 'PED-2607-01',
  },
  {
    id: 'n2',
    title: 'Disponibilidad pendiente',
    body: 'Tecno Centro NI tiene hasta 24 horas para confirmar tu producto.',
    time: 'Hace 2 h',
    icon: 'time-outline',
    tone: 'warning',
    read: false,
    orderId: 'PED-2607-02',
  },
  {
    id: 'n3',
    title: 'Pago protegido',
    body: 'Tu pago permanece protegido hasta que confirmés cada entrega.',
    time: 'Ayer',
    icon: 'shield-checkmark-outline',
    tone: 'success',
    read: true,
  },
];

export const initialPaymentMethods: PaymentMethod[] = [
  { id: 'pm1', brand: 'Visa', lastFour: '4242', expiry: '08/29' },
];

const reviewSeeds: Omit<ProductReview, 'id' | 'productId'>[] = [
  {
    author: 'Ana M.',
    initials: 'AM',
    rating: 5,
    body: 'Llegó bien empacado y el seguimiento fue muy claro. El producto coincide con la publicación.',
    date: '12 jun 2026',
    verified: true,
  },
  {
    author: 'Carlos R.',
    initials: 'CR',
    rating: 5,
    body: 'Buena comunicación del vendedor y entrega dentro de la fecha estimada.',
    date: '4 jun 2026',
    verified: true,
  },
  {
    author: 'Gabriela P.',
    initials: 'GP',
    rating: 4,
    body: 'Se siente de buena calidad. Me habría gustado más detalle sobre el tamaño, pero compraría de nuevo.',
    date: '27 may 2026',
    verified: true,
  },
  {
    author: 'José L.',
    initials: 'JL',
    rating: 5,
    body: 'La caja llegó intacta y pude ver cada cambio de estado desde la aplicación.',
    date: '18 may 2026',
    verified: true,
  },
];

export function reviewsForProduct(productId: string): ProductReview[] {
  return reviewSeeds.map((review, index) => ({
    ...review,
    id: `${productId}-r${index + 1}`,
    productId,
  }));
}
