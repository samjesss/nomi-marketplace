'use client';

import Image from 'next/image';
import { type KeyboardEvent, useRef, useState } from 'react';
import styles from './AppFlowStepper.module.css';

type StepInfo = {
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

const steps: StepInfo[] = [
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

export function AppFlowStepper() {
  const [activeStepId, setActiveStepId] = useState(1);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeStep = steps.find((s) => s.id === activeStepId) ?? steps[0]!;

  const selectStep = (index: number) => {
    const nextStep = steps[index];
    if (!nextStep) return;
    setActiveStepId(nextStep.id);
    tabRefs.current[index]?.focus();
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | undefined;

    if (event.key === 'ArrowRight') nextIndex = (index + 1) % steps.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + steps.length) % steps.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = steps.length - 1;
    if (nextIndex === undefined) return;

    event.preventDefault();
    selectStep(nextIndex);
  };

  return (
    <div className={styles.wrapper}>
      <div aria-label="Etapas para comprar con NOMI" className={styles.stepTabs} role="tablist">
        {steps.map((step, index) => {
          const isActive = step.id === activeStepId;
          return (
            <button
              aria-controls="flow-panel"
              aria-selected={isActive}
              className={`${styles.stepTab} ${isActive ? styles.stepTabActive : ''}`}
              id={`flow-tab-${step.id}`}
              key={step.id}
              onClick={() => setActiveStepId(step.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              role="tab"
              tabIndex={isActive ? 0 : -1}
              type="button"
            >
              <span className={styles.stepNumber}>{step.number}</span>
              <span className={styles.stepTabCopy}>
                <strong className={styles.tabTitleDesktop}>{step.title}</strong>
                <strong className={styles.tabTitleMobile}>{step.shortTitle}</strong>
                <span>{step.subtitle}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        aria-labelledby={`flow-tab-${activeStep.id}`}
        className={styles.previewPanel}
        id="flow-panel"
        role="tabpanel"
      >
        <div className={styles.previewCopy}>
          <span className={styles.previewBadge}>{activeStep.badge}</span>
          <h3 className={styles.previewTitle}>{activeStep.title} · {activeStep.subtitle}</h3>
          <p className={styles.previewDescription}>{activeStep.description}</p>
          <ul className={styles.highlightList}>
            {activeStep.highlights.map((item) => (
              <li key={item}>
                <span aria-hidden="true" className={styles.checkIcon}>✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.previewMockup}>
          <div className={styles.mockupFrame}>
            <Image
              alt={activeStep.imageAlt}
              className={styles.mockupImage}
              height={720}
              key={activeStep.image}
              sizes="(max-width: 900px) 220px, 240px"
              src={activeStep.image}
              width={430}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
