'use client';

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AudienceAction } from "@/components/InterestExperience";
import { mainNavItems } from "@/content/navigation";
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
          {mainNavItems.map((item) => (
            <Link key={item.href} className={styles.navLink} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className={styles.headerRight}>
          <AudienceAction role="buyer" className={`buttonSecondary ${styles.headerAction}`}>
            Comprar
          </AudienceAction>
          <AudienceAction role="seller" className={`buttonPrimary ${styles.headerAction}`}>
            Vender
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
            {mainNavItems.map((item) => (
              <Link
                key={item.href}
                className={styles.mobileNavLink}
                href={item.href}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div className={styles.mobileActions}>
              <AudienceAction role="buyer" className="buttonSecondary">
                Quiero comprar
              </AudienceAction>
              <AudienceAction role="seller" className="buttonPrimary">
                Quiero vender
              </AudienceAction>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
