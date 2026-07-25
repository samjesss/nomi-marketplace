export type StepInfo = {
  id: number;
  number: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  highlights: string[];
  image: string;
  imageAlt: string;
};

export const flowSteps: StepInfo[] = [
  {
    id: 1,
    number: '01',
    shortTitle: 'Explorá',
    title: 'Explorá',
    subtitle: 'Encontrá lo que se siente cerca',
    description: 'Recorré categorías, ofertas y propuestas locales desde una experiencia clara y rápida.',
    badge: 'DESCUBRIMIENTO LOCAL',
    highlights: ['Categorías fáciles de recorrer', 'Ofertas y favoritos a mano', 'Descubrimiento pensado para vos'],
    image: '/images/app-explore.png',
    imageAlt: 'Pantalla de exploración de productos en la aplicación NOMI',
  },
  {
    id: 2,
    number: '02',
    shortTitle: 'Elegí',
    title: 'Elegí con claridad',
    subtitle: 'Todo lo importante, a la vista',
    description: 'Revisá fotos, variantes, precio, entrega e información del vendedor antes de decidir.',
    badge: 'ELECCIÓN INFORMADA',
    highlights: ['Detalles y opciones del producto', 'Entrega y costos visibles', 'Opiniones en un mismo lugar'],
    image: '/images/app-product.png',
    imageAlt: 'Pantalla de detalle de un producto en la aplicación NOMI',
  },
  {
    id: 3,
    number: '03',
    shortTitle: 'Seguí',
    title: 'Seguí tu pedido',
    subtitle: 'Cada etapa, en un solo lugar',
    description: 'Consultá el estado de tu pedido y acompañá su recorrido desde la compra hasta la entrega.',
    badge: 'SEGUIMIENTO DEL PEDIDO',
    highlights: ['Estado actualizado', 'Ruta y fecha estimada', 'Ayuda desde el pedido'],
    image: '/images/app-tracking.png',
    imageAlt: 'Pantalla de seguimiento de un pedido en la aplicación NOMI',
  },
];
