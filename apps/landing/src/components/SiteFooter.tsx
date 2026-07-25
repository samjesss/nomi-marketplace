import Link from "next/link";
import { AudienceAction } from "@/components/InterestExperience";
import { siteConfig } from "@/config/site";
import { footerCompanyLinks, footerExploreLinks } from "@/content/navigation";
import styles from "./SiteChrome.module.css";

export function SiteFooter() {
  const companyDetails = [
    siteConfig.company.legalName,
    siteConfig.company.address,
    siteConfig.company.email,
  ].filter(Boolean);
  const socialLinks = Object.entries(siteConfig.social).filter(
    (entry): entry is [string, string] => Boolean(entry[1])
  );

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <Link className={styles.footerWordmark} href="/">
              NOMI
            </Link>
            <p className={styles.footerIntro}>
              Una experiencia pensada para descubrir, comprar y vender productos locales con más confianza.
            </p>
          </div>

          <div>
            <h2 className={styles.footerTitle}>Explorá</h2>
            <div className={styles.footerLinks}>
              {footerExploreLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
              <AudienceAction role="buyer" className={styles.footerLinkButton}>
                Para compradores
              </AudienceAction>
              <AudienceAction role="seller" className={styles.footerLinkButton}>
                Para vendedores
              </AudienceAction>
            </div>
          </div>

          <div>
            <h2 className={styles.footerTitle}>NOMI</h2>
            <div className={styles.footerLinks}>
              {footerCompanyLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {(companyDetails.length > 0 || socialLinks.length > 0) && (
            <div>
              <h2 className={styles.footerTitle}>Encontranos</h2>
              <div className={styles.footerLinks}>
                {companyDetails.map((detail) => (
                  <span key={detail}>{detail}</span>
                ))}
                {socialLinks.map(([name, url]) => (
                  <a key={name} href={url} rel="noreferrer" target="_blank">
                    {name.charAt(0).toUpperCase() + name.slice(1)}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className={styles.footerBottom}>
          <p>© {new Date().getFullYear()} NOMI. Todos los derechos reservados.</p>
          <p>Hecho desde Nicaragua</p>
        </div>
      </div>
    </footer>
  );
}
