import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
import styles from './Section.module.css';

export type SectionVariant = 'default' | 'soft' | 'dark';

export type SectionProps = ComponentPropsWithoutRef<'section'> & {
  children: ReactNode;
  variant?: SectionVariant;
  className?: string;
  containerClassName?: string;
};

export function Section({
  children,
  variant = 'default',
  className = '',
  containerClassName = '',
  ...props
}: SectionProps) {
  return (
    <section className={`${styles.section} ${styles[variant]} ${className}`} {...props}>
      <div className={`container ${containerClassName}`}>{children}</div>
    </section>
  );
}
