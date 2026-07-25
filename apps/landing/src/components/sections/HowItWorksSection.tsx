import { AppFlowStepper } from '@/components/AppFlowStepper';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function HowItWorksSection() {
  return (
    <Section id="como-funciona" variant="soft" aria-labelledby="how-it-works-heading">
      <SectionHeading
        eyebrow="Cómo funciona"
        title="De encontrarlo a tenerlo, en tres pasos."
        titleId="how-it-works-heading"
        description="Una experiencia fluida y transparente diseñada para facilitarte cada etapa de la compra."
      />
      <AppFlowStepper />
    </Section>
  );
}
