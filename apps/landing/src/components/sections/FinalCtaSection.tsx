import { AudienceAction } from '@/components/InterestExperience';
import { Section } from '@/components/ui/Section';
import styles from './FinalCtaSection.module.css';

export function FinalCtaSection() {
  return (
    <Section id="sumate" aria-labelledby="final-cta-heading">
      <div className={styles.card}>
        <div className={styles.content}>
          <p className={styles.eyebrow}>El comercio local, más cerca</p>
          <h2 className={styles.title} id="final-cta-heading">
            Sé parte de la nueva forma de comprar y vender local.
          </h2>
          <p className={styles.description}>
            Sumate desde ahora y descubrí una experiencia pensada para fortalecer la cercanía y la confianza en Nicaragua.
          </p>
          <div className={styles.actions}>
            <AudienceAction role="buyer" className="buttonLight">
              Quiero comprar
            </AudienceAction>
            <AudienceAction role="seller" className="buttonSecondary">
              Quiero vender
            </AudienceAction>
          </div>
        </div>
      </div>
    </Section>
  );
}
