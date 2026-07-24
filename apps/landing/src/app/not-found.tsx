import Link from "next/link";
import styles from "./institutional.module.css";

export default function NotFound() {
  return (
    <main className={styles.main} id="contenido-principal">
      <header className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          <p className="eyebrow">Error 404</p>
          <h1>Esta página no está por aquí.</h1>
          <p className={styles.heroLead}>Volvé al inicio para seguir explorando NOMI.</p>
          <div className={styles.returnAction}>
            <Link className="buttonPrimary" href="/">Ir al inicio</Link>
          </div>
        </div>
      </header>
    </main>
  );
}
