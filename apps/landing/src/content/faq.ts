export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const faqItems: FaqItem[] = [
  {
    id: 'disponibilidad',
    question: '¿Cuándo estará disponible NOMI?',
    answer: 'Estamos preparando el lanzamiento inicial para Nicaragua. Podés registrar tu interés en esta web para recibir noticias y ser de las primeras personas en probar la plataforma.',
  },
  {
    id: 'comprar',
    question: '¿Cómo funcionará la experiencia para compradores?',
    answer: 'NOMI reunirá productos y tiendas locales en una aplicación móvil fácil de explorar. Podrás revisar fotos, precios, opciones de entrega y opiniones antes de realizar tu compra.',
  },
  {
    id: 'vender',
    question: '¿Cómo podré vender mis productos en NOMI?',
    answer: 'Contaremos con un portal dedicado a vendedores donde podrás crear tu catálogo, recibir pedidos y gestionar tu negocio con herramientas sencillas pensadas para el comercio local.',
  },
  {
    id: 'compras-web',
    question: '¿Puedo comprar directamente desde esta página web?',
    answer: 'No. Esta web es el sitio institucional para presentar NOMI y registrar interés. Las compras y ventas se realizarán en la plataforma cuando el lanzamiento esté activo.',
  },
  {
    id: 'correo-formulario',
    question: '¿Qué ocurre al ingresar mi correo en el registro de interés?',
    answer: 'La validación del correo ocurre únicamente en tu navegador para simular el proceso. No enviamos ni almacenamos tu información sin tu consentimiento.',
  },
];
