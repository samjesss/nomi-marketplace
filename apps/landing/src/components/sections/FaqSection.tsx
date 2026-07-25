import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { faqItems } from '@/content/faq';
import styles from './FaqSection.module.css';

export function FaqSection() {
  return (
    <Section id="preguntas-frecuentes" variant="soft" aria-labelledby="faq-heading">
      <div className={styles.layout}>
        <SectionHeading
          eyebrow="Preguntas frecuentes"
          title="Lo esencial, sin vueltas."
          titleId="faq-heading"
          description="Respuestas claras sobre la visión de NOMI, la disponibilidad y cómo formar parte."
        />

        <div className={styles.faqList}>
          {faqItems.map((item) => (
            <details className={styles.faqItem} key={item.id}>
              <summary className={styles.summary}>{item.question}</summary>
              <p className={styles.answer}>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
