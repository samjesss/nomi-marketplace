import type { Metadata } from "next";
import { AudienceAction } from "@/components/InterestExperience";
import { siteConfig } from "@/config/site";
import styles from "../institutional.module.css";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Canales de contacto e interés de NOMI.",
  alternates: { canonical: "/contacto" },
};

export default function ContactPage() {
  const contacts = [
    siteConfig.company.email ? { label: "Correo", value: siteConfig.company.email, href: `mailto:${siteConfig.company.email}` } : null,
    siteConfig.company.phone ? { label: "Teléfono", value: siteConfig.company.phone, href: `tel:${siteConfig.company.phone}` } : null,
    siteConfig.company.address ? { label: "Dirección", value: siteConfig.company.address } : null,
  ].filter((contact): contact is { label: string; value: string; href?: string } => Boolean(contact));

  return (
    <main className={styles.main} id="contenido-principal">
      <header className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          <p className="eyebrow">Contacto</p>
          <h1>Hablemos de lo que viene.</h1>
          <p className={styles.heroLead}>
            Estamos preparando los canales formales de NOMI. Mientras tanto, podés explorar el registro visual según
            tu perfil.
          </p>
        </div>
      </header>

      <div className={styles.content}>
        <div className={`container ${styles.contentGrid}`}>
          <div className={styles.prose}>
            <section>
              <h2>Canales oficiales</h2>
              {contacts.length > 0 ? (
                <ul className={styles.detailList}>
                  {contacts.map((contact) => (
                    <li key={contact.label}>
                      <strong>{contact.label}</strong>
                      {contact.href ? <a href={contact.href}>{contact.value}</a> : <span>{contact.value}</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.emptyContact}>
                  Los datos oficiales se publicarán aquí cuando estén confirmados. No mostramos correos, direcciones
                  ni datos empresariales de ejemplo.
                </p>
              )}
            </section>
            <section>
              <h2>Importante</h2>
              <p>
                El formulario de interés de esta versión es únicamente demostrativo. La información se valida en tu
                navegador, pero no se envía ni se guarda.
              </p>
            </section>
          </div>

          <aside className={styles.aside}>
            <h2>Elegí tu camino</h2>
            <p>Probá cómo se verá el punto de entrada para cada audiencia.</p>
            <div className={styles.asideActions}>
              <AudienceAction role="buyer" className="buttonLight">Soy comprador</AudienceAction>
              <AudienceAction role="seller" className="buttonLight">Soy vendedor</AudienceAction>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
