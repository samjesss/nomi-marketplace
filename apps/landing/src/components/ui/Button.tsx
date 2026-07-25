import Link from 'next/link';
import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'light' | 'ghost';

type BaseProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  fullWidthMobile?: boolean;
  className?: string;
};

type ButtonAsButton = BaseProps &
  Omit<ComponentPropsWithoutRef<'button'>, keyof BaseProps> & {
    href?: undefined;
  };

type ButtonAsLink = BaseProps &
  Omit<ComponentPropsWithoutRef<typeof Link>, keyof BaseProps | 'href'> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button({
  children,
  variant = 'primary',
  fullWidthMobile = true,
  className = '',
  href,
  ...props
}: ButtonProps) {
  const combinedClassName = [
    styles.button,
    styles[variant],
    fullWidthMobile ? styles.fullWidthMobile : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (href) {
    return (
      <Link className={combinedClassName} href={href} {...(props as Omit<ButtonAsLink, keyof BaseProps | 'href'>)}>
        {children}
      </Link>
    );
  }

  return (
    <button className={combinedClassName} type="button" {...(props as Omit<ButtonAsButton, keyof BaseProps>)}>
      {children}
    </button>
  );
}
