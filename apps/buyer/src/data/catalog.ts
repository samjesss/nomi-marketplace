import type { Category, Product, Seller } from '../types';

export const categories: Category[] = [
  { id: 'tech', name: 'Tecnología', icon: 'phone-portrait-outline', color: '#DCEFED' },
  { id: 'phones', name: 'Celulares', icon: 'phone-portrait-outline', color: '#E7E1F4' },
  { id: 'fashion', name: 'Moda', icon: 'shirt-outline', color: '#F7E4E7' },
  { id: 'beauty', name: 'Belleza', icon: 'sparkles-outline', color: '#F8EBD9' },
  { id: 'home', name: 'Hogar', icon: 'home-outline', color: '#E7EEE2' },
  { id: 'appliances', name: 'Electrodomésticos', icon: 'tv-outline', color: '#E1EAF1' },
  { id: 'kids', name: 'Bebés y juguetes', icon: 'happy-outline', color: '#FFF0CC' },
  { id: 'sports', name: 'Deportes', icon: 'football-outline', color: '#DDEFE4' },
  { id: 'pets', name: 'Mascotas', icon: 'paw-outline', color: '#F4E4D5' },
  { id: 'hardware', name: 'Ferretería', icon: 'hammer-outline', color: '#E5E7EA' },
  { id: 'vehicles', name: 'Accesorios para vehículos', icon: 'car-outline', color: '#E2EAF5' },
  { id: 'crafts', name: 'Artesanías', icon: 'color-palette-outline', color: '#F3DED4' },
  { id: 'grocery', name: 'Supermercado', icon: 'basket-outline', color: '#E4F0D8' },
  { id: 'wholesale', name: 'Mayorista', icon: 'cube-outline', color: '#E5E5F3' },
];

export const sellers: Seller[] = [
  {
    id: 's1', name: 'Casa Mombacho', location: 'Carretera a Masaya', rating: 4.8, verified: true,
    description: 'Objetos para el hogar seleccionados por su diseño, durabilidad y origen local.',
    responseTime: 'Responde en menos de 2 h', salesCount: 482, memberSince: '2025', logisticsZone: 'outer',
    storefront: {
      tagline: 'Diseño sereno para hacer hogar',
      categoryIds: ['home', 'kids'],
      primaryColor: '#173D38', secondaryColor: '#8A5B3D', accentColor: '#E7C9A6',
      icon: 'home-outline', collectionTitle: 'Esenciales de Casa Mombacho',
    },
  },
  {
    id: 's2', name: 'Tecno Centro NI', location: 'Metrocentro, Managua', rating: 4.7, verified: true,
    description: 'Tecnología y accesorios con garantía del vendedor y soporte en Managua.',
    responseTime: 'Responde en menos de 1 h', salesCount: 1260, memberSince: '2024', logisticsZone: 'central',
    storefront: {
      tagline: 'Tecnología confiable, cerca de vos',
      categoryIds: ['tech', 'phones', 'vehicles'],
      primaryColor: '#0B2450', secondaryColor: '#146C7A', accentColor: '#9CE5E7',
      icon: 'hardware-chip-outline', collectionTitle: 'Tecnología para todos los días',
    },
  },
  {
    id: 's3', name: 'Luna Boutique', location: 'Los Robles, Managua', rating: 4.9, verified: true,
    description: 'Moda contemporánea y piezas versátiles elegidas para el clima de Nicaragua.',
    responseTime: 'Responde en menos de 1 h', salesCount: 734, memberSince: '2025', logisticsZone: 'central',
    storefront: {
      tagline: 'Piezas frescas para tu propio estilo',
      categoryIds: ['fashion', 'beauty'],
      primaryColor: '#4A2545', secondaryColor: '#9A4B70', accentColor: '#F1B5CF',
      icon: 'sparkles-outline', collectionTitle: 'La selección de Luna',
    },
  },
  {
    id: 's4', name: 'Mercadito Local', location: 'Altamira, Managua', rating: 4.6, verified: true,
    description: 'Productos cotidianos de marcas y emprendimientos nicaragüenses.',
    responseTime: 'Responde en menos de 3 h', salesCount: 918, memberSince: '2024', logisticsZone: 'central',
    storefront: {
      tagline: 'Lo cotidiano, elegido localmente',
      categoryIds: ['grocery', 'pets', 'sports'],
      primaryColor: '#28472F', secondaryColor: '#708A3D', accentColor: '#D3E6A6',
      icon: 'basket-outline', collectionTitle: 'Favoritos del Mercadito',
    },
  },
  {
    id: 's5', name: 'Taller El Güegüense', location: 'Monseñor Lezcano', rating: 4.9, verified: true,
    description: 'Artesanía hecha en Nicaragua con materiales y técnicas tradicionales.',
    responseTime: 'Responde en menos de 4 h', salesCount: 356, memberSince: '2025', logisticsZone: 'outer',
    storefront: {
      tagline: 'Hecho a mano, hecho en Nicaragua',
      categoryIds: ['crafts', 'wholesale'],
      primaryColor: '#5A2F20', secondaryColor: '#A85B34', accentColor: '#F0C38D',
      icon: 'color-palette-outline', collectionTitle: 'Manos de Nicaragua',
    },
  },
  {
    id: 's6', name: 'Todo Hogar', location: 'Ciudad Jardín, Managua', rating: 4.5, verified: false,
    description: 'Soluciones prácticas para equipar y organizar cada espacio del hogar.',
    responseTime: 'Responde en menos de 5 h', salesCount: 287, memberSince: '2026', logisticsZone: 'central',
    storefront: {
      tagline: 'Soluciones simples para cada espacio',
      categoryIds: ['home', 'hardware', 'appliances'],
      primaryColor: '#2E3C47', secondaryColor: '#647F79', accentColor: '#C8DCD7',
      icon: 'grid-outline', collectionTitle: 'Ordená y renová tu hogar',
    },
  },
];

const productSeeds: Omit<Product, 'id' | 'image' | 'reviewCount' | 'description' | 'volumeClass' | 'stock'>[] = [
  { sellerId: 's3', categoryId: 'fashion', title: 'Camisa de lino fresca', price: 620, previousPrice: 760, rating: 4.8, colors: ['Azul', 'Blanco', 'Arena'], sizes: ['S', 'M', 'L'], weightKg: 0.3, fragile: false, featured: true },
  { sellerId: 's2', categoryId: 'phones', title: 'Audífonos inalámbricos', price: 1450, rating: 4.7, colors: ['Negro', 'Blanco'], weightKg: 0.2, fragile: true, featured: true },
  { sellerId: 's1', categoryId: 'home', title: 'Set de tazas de cerámica', price: 890, rating: 4.9, colors: ['Verde', 'Crema'], weightKg: 1.8, fragile: true, featured: true },
  { sellerId: 's5', categoryId: 'crafts', title: 'Bolso artesanal tejido', price: 980, rating: 5, colors: ['Multicolor', 'Natural'], weightKg: 0.5, fragile: false, featured: true },
  { sellerId: 's4', categoryId: 'grocery', title: 'Café nicaragüense premium', price: 340, rating: 4.8, sizes: ['340 g', '680 g'], weightKg: 0.4, fragile: false },
  { sellerId: 's6', categoryId: 'home', title: 'Lámpara de mesa minimalista', price: 1100, rating: 4.6, colors: ['Negro', 'Arena'], weightKg: 1.1, fragile: true },
  { sellerId: 's2', categoryId: 'tech', title: 'Parlante portátil resistente', price: 1850, rating: 4.7, colors: ['Negro', 'Azul'], weightKg: 0.8, fragile: true },
  { sellerId: 's3', categoryId: 'beauty', title: 'Kit de cuidado facial', price: 760, rating: 4.8, weightKg: 0.6, fragile: false },
  { sellerId: 's4', categoryId: 'pets', title: 'Cama acolchada para mascota', price: 920, rating: 4.6, sizes: ['Pequeña', 'Mediana'], weightKg: 1.4, fragile: false },
  { sellerId: 's6', categoryId: 'hardware', title: 'Juego de herramientas 46 piezas', price: 1320, rating: 4.7, weightKg: 2.4, fragile: false },
  { sellerId: 's1', categoryId: 'kids', title: 'Bloques didácticos de madera', price: 580, rating: 4.9, weightKg: 0.9, fragile: false },
  { sellerId: 's4', categoryId: 'sports', title: 'Mat de yoga antideslizante', price: 690, rating: 4.6, colors: ['Verde', 'Lila', 'Negro'], weightKg: 1.1, fragile: false },
  { sellerId: 's2', categoryId: 'vehicles', title: 'Soporte magnético para celular', price: 420, rating: 4.5, weightKg: 0.2, fragile: false },
  { sellerId: 's6', categoryId: 'appliances', title: 'Licuadora compacta 2 velocidades', price: 1680, rating: 4.5, colors: ['Negro', 'Rojo'], weightKg: 2.6, fragile: true },
  { sellerId: 's5', categoryId: 'wholesale', title: 'Pack de 12 libretas artesanales', price: 1240, rating: 4.8, weightKg: 1.5, fragile: false },
];

export const products: Product[] = Array.from({ length: 30 }, (_, index) => {
  const seed = productSeeds[index % productSeeds.length]!;
  const variant = Math.floor(index / productSeeds.length);
  return {
    ...seed,
    id: `p${String(index + 1).padStart(3, '0')}`,
    title: variant ? `${seed.title} - edición ${variant + 1}` : seed.title,
    price: seed.price + variant * 80,
    // Remote placeholder metadata remains available if local prototype assets
    // are removed later. ProductVisual currently prefers the curated local image.
    image: `https://picsum.photos/seed/nomi-${index + 1}/900/900`,
    reviewCount: 18 + ((index * 17) % 180),
    volumeClass: seed.weightKg >= 2 ? 'large' : seed.weightKg >= 0.8 ? 'medium' : 'small',
    stock: 3 + ((index * 7) % 18),
    description:
      'Seleccionado por un negocio local de Managua. Incluye garantía del vendedor y entrega rastreable con NOMI Logística.',
  };
});

const sellersById = new Map(sellers.map((seller) => [seller.id, seller]));
const productsById = new Map(products.map((product) => [product.id, product]));
const categoriesById = new Map(categories.map((category) => [category.id, category]));

export const sellerById = (id: string) => sellersById.get(id);
export const productById = (id: string) => productsById.get(id);
export const categoryById = (id: string) => categoriesById.get(id);
