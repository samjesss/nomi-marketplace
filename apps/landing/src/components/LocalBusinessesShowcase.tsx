import Image from 'next/image';
import styles from './LocalBusinessesShowcase.module.css';

type Collection = {
  id: string;
  number: string;
  title: string;
  category: string;
  description: string;
  image: string;
  imageAlt: string;
};

const collections: Collection[] = [
  {
    id: 'ceramica',
    number: '01',
    title: 'Para poner la mesa',
    category: 'Cerámica local',
    description: 'Tazas y objetos cotidianos que suman calma, color y carácter al hogar.',
    image: '/images/products/ceramic-cups.webp',
    imageAlt: 'Tazas de cerámica sobre una mesa',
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

export function LocalBusinessesShowcase() {
  return (
    <div className={styles.grid}>
      {collections.map((collection) => (
        <article className={styles.card} key={collection.id}>
          <div className={styles.imageWrap}>
            <Image
              alt={collection.imageAlt}
              className={styles.image}
              height={360}
              sizes="(max-width: 768px) 100vw, 50vw"
              src={collection.image}
              width={540}
            />
            <span className={styles.categoryPill}>{collection.category}</span>
          </div>
          <div className={styles.content}>
            <div className={styles.titleRow}>
              <span aria-hidden="true" className={styles.collectionNumber}>{collection.number}</span>
              <h3 className={styles.name}>{collection.title}</h3>
            </div>
            <p className={styles.tagline}>{collection.description}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
