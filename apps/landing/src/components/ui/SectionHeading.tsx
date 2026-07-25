import { type ReactNode } from 'react';
import styles from './SectionHeading.module.css';

export type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  titleId?: string;
  description?: ReactNode;
  centered?: boolean;
  isDark?: boolean;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  titleId,
  description,
  centered = false,
  isDark = false,
  className = '',
}: SectionHeadingProps) {
  return (
    <div className={`${styles.heading} ${centered ? styles.centered : ''} ${className}`}>
      {eyebrow ? (
        <p className={`${styles.eyebrow} ${isDark ? styles.darkEyebrow : ''}`}>{eyebrow}</p>
      ) : null}
      <h2 className={`${styles.title} ${isDark ? styles.darkTitle : ''}`} id={titleId}>
        {title}
      </h2>
      {description ? (
        <p className={`${styles.description} ${isDark ? styles.darkDescription : ''}`}>{description}</p>
      ) : null}
    </div>
  );
}
