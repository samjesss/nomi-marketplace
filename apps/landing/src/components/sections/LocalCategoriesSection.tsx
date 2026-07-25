import Image from 'next/image';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { localCategories } from '@/content/categories';
import styles from './LocalCategoriesSection.module.css';

export function LocalCategoriesSection() {
  return (
    <Section id="categorias" aria-labelledby="categories-heading">
      <SectionHeading
        eyebrow="Productos con identidad local"
        title="Descubrí la variedad del comercio nicaragüense."
        titleId="categories-heading"
        description="Cerámica, moda, accesorios y café reunidos en un recorrido cercano y fácil de explorar."
      />

      <div className={styles.grid}>
        {localCategories.map((item) => (
          <article className={styles.card} key={item.id}>
            <div className={styles.imageWrap}>
              <Image
                alt={item.imageAlt}
                className={styles.image}
                height={360}
                sizes="(max-width: 768px) 85vw, 50vw"
                src={item.image}
                width={540}
              />
              <span className={styles.categoryPill}>{item.category}</span>
            </div>
            <div className={styles.content}>
              <div className={styles.titleRow}>
                <span aria-hidden="true" className={styles.collectionNumber}>
                  {item.number}
                </span>
                <h3 className={styles.name}>{item.title}</h3>
              </div>
              <p className={styles.tagline}>{item.description}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
