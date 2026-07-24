import type { Metadata } from "next";
import styles from "../institutional.module.css";

export const metadata: Metadata = {
  title: "Términos",
  description: "Borrador informativo de términos para el prototipo de NOMI.",
  alternates: { canonical: "/terminos" },
};

export default function TermsPage() {
  return (
    <main className={styles.main} id="contenido-principal">
      <header className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          <p className="eyebrow">Términos de uso</p>
          <h1>Un prototipo, todavía sin transacciones reales.</h1>
          <p className={styles.heroLead}>Condiciones básicas para entender el alcance actual de esta experiencia.</p>
        </div>
      </header>

      <div className={styles.content}>
        <div className={`container ${styles.narrow} ${styles.prose}`}>
          <div className={styles.notice}>
            <strong>Borrador sujeto a revisión profesional</strong>
            Estos términos no sustituyen el documento legal que NOMI necesitará antes de ofrecer sus servicios al
            público.
          </div>
          <p className={styles.date}>Última actualización del borrador: 21 de julio de 2026.</p>
          <section>
            <h2>1. Propósito</h2>
            <p>
              Este sitio presenta el concepto, la identidad y algunas interacciones previstas para NOMI. Su contenido
              es informativo y puede modificarse conforme avance el desarrollo.
            </p>
          </section>
          <section>
            <h2>2. Servicios no disponibles</h2>
            <p>
              Actualmente NOMI no procesa compras, pagos, entregas, devoluciones, registros de vendedores ni contratos
              desde esta web. Los productos y negocios mostrados sirven para ilustrar la experiencia del prototipo.
            </p>
          </section>
          <section>
            <h2>3. Registro demostrativo</h2>
            <p>
              La confirmación que aparece al ingresar un correo solo demuestra el comportamiento visual del formulario.
              No crea una cuenta, lista de espera ni relación comercial.
            </p>
          </section>
          <section>
            <h2>4. Contenido e identidad</h2>
            <p>
              La identidad visual, textos y recursos de NOMI se presentan para probar y comunicar el proyecto. Su uso
              fuera de este contexto requerirá la autorización correspondiente.
            </p>
          </section>
          <section>
            <h2>5. Versión de producción</h2>
            <p>
              Antes del lanzamiento se publicarán términos completos que definirán responsabilidades, reglas para
              compradores y vendedores, pagos, entregas, cancelaciones, contenido permitido y mecanismos de soporte.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
