import type { Metadata } from "next";
import styles from "../institutional.module.css";

export const metadata: Metadata = {
  title: "Privacidad",
  description: "Borrador informativo de privacidad para el prototipo de NOMI.",
  alternates: { canonical: "/privacidad" },
};

export default function PrivacyPage() {
  return (
    <main className={styles.main} id="contenido-principal">
      <header className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          <p className="eyebrow">Privacidad</p>
          <h1>Tu información merece claridad.</h1>
          <p className={styles.heroLead}>Cómo funciona la privacidad en esta versión de demostración de NOMI.</p>
        </div>
      </header>

      <div className={styles.content}>
        <div className={`container ${styles.narrow} ${styles.prose}`}>
          <div className={styles.notice}>
            <strong>Borrador sujeto a revisión profesional</strong>
            Este texto describe solamente el prototipo actual. Deberá sustituirse por una política legal completa
            antes de operar o recopilar datos reales.
          </div>
          <p className={styles.date}>Última actualización del borrador: 21 de julio de 2026.</p>
          <section>
            <h2>1. Alcance de esta versión</h2>
            <p>
              Esta landing es una presentación estática de NOMI. No incluye cuentas, compras, pagos, seguimiento,
              analítica ni servicios de terceros para recopilar información de las personas visitantes.
            </p>
          </section>
          <section>
            <h2>2. Formulario de interés</h2>
            <p>
              El correo ingresado en el modal se valida únicamente en el navegador para demostrar la interacción. No
              se realiza ninguna solicitud de red, no se envía a NOMI y no se conserva en almacenamiento local,
              cookies ni base de datos.
            </p>
          </section>
          <section>
            <h2>3. Cookies y analítica</h2>
            <p>
              En esta fase no usamos cookies de seguimiento, píxeles publicitarios ni herramientas de analítica. Si
              esto cambia en producción, la política se actualizará y se incorporarán los mecanismos de información
              o consentimiento que correspondan.
            </p>
          </section>
          <section>
            <h2>4. Próximas versiones</h2>
            <p>
              Antes de publicar la app y el portal para vendedores se definirá qué datos son necesarios, por cuánto
              tiempo se conservarán, con quién podrían compartirse y cómo ejercer los derechos aplicables.
            </p>
          </section>
          <section>
            <h2>5. Contacto</h2>
            <p>El canal formal de privacidad se mostrará aquí cuando la información empresarial esté confirmada.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
