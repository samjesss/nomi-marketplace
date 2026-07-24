'use client';

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AudienceAction } from "@/components/InterestExperience";
import styles from "./SiteChrome.module.css";

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;

    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMobileOpen(false);
      menuButtonRef.current?.focus();
    };

    document.addEventListener("keydown", closeWithEscape);
    return () => document.removeEventListener("keydown", closeWithEscape);
  }, [mobileOpen]);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.headerInner}`}>
        <Link className={styles.wordmark} href="/" aria-label="NOMI, inicio">
          NOMI
        </Link>
        <nav className={styles.nav} aria-label="Navegación principal">
          <Link className={styles.navLink} href="/#como-funciona">
            Cómo funciona
          </Link>
          <Link className={styles.navLink} href="/#confianza">
            Confianza
          </Link>
          <Link className={styles.navLink} href="/nosotros">
            Nosotros
          </Link>
          <Link className={styles.navLink} href="/contacto">
            Contacto
          </Link>
        </nav>
        <div className={styles.headerRight}>
          <AudienceAction role="seller" className={`buttonPrimary ${styles.headerAction}`}>
            Quiero vender
          </AudienceAction>
          <button
            aria-controls="mobile-navigation"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            className={styles.menuToggle}
            onClick={() => setMobileOpen((open) => !open)}
            ref={menuButtonRef}
            type="button"
          >
            <span className={`${styles.hamburger} ${mobileOpen ? styles.hamburgerActive : ""}`} />
          </button>
        </div>
      </div>
      {mobileOpen ? (
        <div className={styles.mobileDrawer} id="mobile-navigation">
          <nav aria-label="Navegación móvil" className={styles.mobileNav}>
            <Link className={styles.mobileNavLink} href="/#como-funciona" onClick={() => setMobileOpen(false)}>
              Cómo funciona
            </Link>

            <Link className={styles.mobileNavLink} href="/#confianza" onClick={() => setMobileOpen(false)}>
              Confianza
            </Link>
            <Link className={styles.mobileNavLink} href="/nosotros" onClick={() => setMobileOpen(false)}>
              Nosotros
            </Link>
            <Link className={styles.mobileNavLink} href="/contacto" onClick={() => setMobileOpen(false)}>
              Contacto
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
