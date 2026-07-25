import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import styles from './TrustSection.module.css';

const trustPillars = [
  {
    id: 'claridad',
    title: 'Claridad desde el inicio',
    description: 'Detalles de productos, precios y costos de envío visibles en todo momento antes de tomar cualquier decisión.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    id: 'identidad',
    title: 'Identidad local transparente',
    description: 'Perfiles con historia, ubicación y datos claros para que conozcás directamente a los negocios detrás de cada producto.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
        <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
        <path d="M2 7h20" />
      </svg>
    ),
  },
  {
    id: 'acompanamiento',
    title: 'Acompañamiento cercano',
    description: 'Estado del pedido estructurado y canales directos para resolver preguntas en cualquier etapa del proceso.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
];

export function TrustSection() {
  return (
    <Section id="confianza" variant="dark" aria-labelledby="trust-heading">
      <SectionHeading
        eyebrow="La confianza no es un detalle"
        title="Principios claros para una experiencia sin sorpresas."
        titleId="trust-heading"
        description="Diseñamos cada interacción pensando en la tranquilidad de quienes compran y quienes producen en Nicaragua."
        isDark
      />

      <div className={styles.grid}>
        {trustPillars.map((pillar) => (
          <article className={styles.card} key={pillar.id}>
            <div className={styles.iconWrap}>{pillar.icon}</div>
            <h3 className={styles.title}>{pillar.title}</h3>
            <p className={styles.description}>{pillar.description}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
