import { AudienceAction } from '@/components/InterestExperience';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import styles from './AudienceSplit.module.css';

const buyerBenefits = [
  'Explorá productos y negocios locales en una sola experiencia.',
  'Conocé fotos, precios, entrega e información del vendedor antes de comprar.',
  'Guardá tus favoritos y descubrí novedades cerca de vos.',
];

const sellerBenefits = [
  'Presentá tu negocio en un espacio pensado para destacar tu catálogo.',
  'Ganá visibilidad directa ante compradores que buscan comercio local.',
  'Accedé a herramientas sencillas para ordenar productos y pedidos cuando el portal esté disponible.',
];

export function AudienceSplit() {
  return (
    <Section id="para-vos" aria-labelledby="audience-heading">
      <SectionHeading
        eyebrow="Un lugar para cada lado del mercado"
        title="Hecho para quien busca y para quien crea."
        titleId="audience-heading"
        description="NOMI acerca a compradores y emprendedores locales en una experiencia pensada para ambas partes."
      />

      <div className={styles.audienceGrid}>
        <article className={styles.card}>
          <span className={styles.badge} aria-hidden="true">01</span>
          <h3 className={styles.title}>Si venís a comprar</h3>
          <p className={styles.subtitle}>
            Una forma cercana y transparente de encontrar lo que necesitás sin salir de casa.
          </p>

          <ul className={styles.benefitList}>
            {buyerBenefits.map((benefit) => (
              <li key={benefit} className={styles.benefitItem}>
                <span className={styles.checkIcon} aria-hidden="true">✓</span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          <div className={styles.actionWrap}>
            <AudienceAction role="buyer" className="buttonSecondary">
              Quiero comprar
            </AudienceAction>
          </div>
        </article>

        <article className={`${styles.card} ${styles.cardSeller}`}>
          <span className={styles.badge} aria-hidden="true">02</span>
          <h3 className={styles.title}>Si venís a vender</h3>
          <p className={styles.subtitle}>
            Una vitrina digital para hacer crecer tu marca y llegar a más personas en Nicaragua.
          </p>

          <ul className={styles.benefitList}>
            {sellerBenefits.map((benefit) => (
              <li key={benefit} className={styles.benefitItem}>
                <span className={styles.checkIcon} aria-hidden="true">✓</span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          <div className={styles.actionWrap}>
            <AudienceAction role="seller" className="buttonLight">
              Quiero vender
            </AudienceAction>
          </div>
        </article>
      </div>
    </Section>
  );
}
