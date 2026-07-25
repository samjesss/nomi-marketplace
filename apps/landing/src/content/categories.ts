export type CategoryItem = {
  id: string;
  number: string;
  title: string;
  category: string;
  description: string;
  image: string;
  imageAlt: string;
};

export const localCategories: CategoryItem[] = [
  {
    id: 'ceramica',
    number: '01',
    title: 'Para poner la mesa',
    category: 'Cerámica local',
    description: 'Tazas y objetos cotidianos que suman calma, color y carácter al hogar.',
    image: '/images/products/ceramic-cups.webp',
    imageAlt: 'Tazas de cerámica artesanales sobre una mesa',
  },
  {
    id: 'moda-ligera',
    number: '02',
    title: 'Lino para todos los días',
    category: 'Moda ligera',
    description: 'Prendas frescas, versátiles y fáciles de combinar para el ritmo de cada día.',
    image: '/images/products/linen-shirt.webp',
    imageAlt: 'Camisa de lino azul claro',
  },
  {
    id: 'bolsos-tejidos',
    number: '03',
    title: 'Tramas que llevan historia',
    category: 'Bolsos tejidos',
    description: 'Accesorios con textura y personalidad para acompañarte dentro y fuera de la ciudad.',
    image: '/images/products/woven-bag.webp',
    imageAlt: 'Bolso artesanal tejido',
  },
  {
    id: 'cafe-origen',
    number: '04',
    title: 'Origen en cada taza',
    category: 'Café de origen',
    description: 'Sabores cercanos que convierten una pausa sencilla en un momento especial.',
    image: '/images/products/nicaraguan-coffee.webp',
    imageAlt: 'Taza y granos de café nicaragüense',
  },
];
