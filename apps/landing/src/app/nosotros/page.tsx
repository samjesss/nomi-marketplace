import type { Metadata } from "next";
import { AudienceAction } from "@/components/InterestExperience";
import styles from "../institutional.module.css";

export const metadata: Metadata = {
  title: "Nosotros",
  description: "Conocé la visión detrás de NOMI y la experiencia local que estamos construyendo.",
  alternates: { canonical: "/nosotros" },
};

export default function AboutPage() {
  return (
    <main className={styles.main} id="contenido-principal">
      <header className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          <p className="eyebrow">Sobre NOMI</p>
          <h1>Lo local merece una experiencia a su altura.</h1>
          <p className={styles.heroLead}>
            NOMI nace para acercar a las personas con productos, marcas y negocios nicaragüenses de una forma más
            clara, moderna y confiable.
          </p>
        </div>
      </header>

      <div className={styles.content}>
        <div className={`container ${styles.contentGrid}`}>
          <div className={styles.prose}>
            <section>
              <h2>La idea</h2>
              <p>
                Comprar local muchas veces depende de mensajes dispersos, catálogos difíciles de consultar y poca
                claridad sobre el proceso. NOMI busca reunir esa experiencia en un solo lugar, sin perder la cercanía
                que hace especial descubrir un negocio local.
              </p>
            </section>
            <section>
              <h2>Lo que queremos construir</h2>
              <p>
                Una plataforma donde comprar se sienta sencillo y donde vender no requiera improvisar cada paso. La
                app compradora y el futuro portal de vendedores serán experiencias distintas, conectadas por una misma
                identidad y una operación compartida.
              </p>
            </section>
            <section>
              <h2>En qué etapa estamos</h2>
              <p>
                NOMI se encuentra en fase de prototipo. La aplicación compradora se prueba mediante Expo Go y el
                portal de vendedores todavía no está disponible. Esta etapa nos permite validar la navegación, el
                lenguaje y la propuesta antes de habilitar transacciones reales.
              </p>
            </section>
          </div>

          <aside className={styles.aside}>
            <h2>¿Cómo te imaginás usando NOMI?</h2>
            <p>Podés probar el flujo visual de interés como comprador o vendedor.</p>
            <div className={styles.asideActions}>
              <AudienceAction role="buyer" className="buttonLight">Quiero comprar</AudienceAction>
              <AudienceAction role="seller" className="buttonLight">Quiero vender</AudienceAction>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
