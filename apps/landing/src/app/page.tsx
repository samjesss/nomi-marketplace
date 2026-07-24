import Image from "next/image";
import { AudienceAction } from "@/components/InterestExperience";
import { AppFlowStepper } from "@/components/AppFlowStepper";
import { LocalBusinessesShowcase } from "@/components/LocalBusinessesShowcase";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main id="contenido-principal">
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className="eyebrow">Un marketplace pensado desde Nicaragua</p>
            <h1>
              Comprar local debería sentirse <span>así de fácil.</span>
            </h1>
            <p className={styles.heroLead}>
              NOMI reúne productos y negocios locales en una experiencia clara, cercana y diseñada para comprar
              con más confianza.
            </p>
            <div className={styles.actions}>
              <AudienceAction role="buyer" className="buttonPrimary">
                Quiero comprar
              </AudienceAction>
              <AudienceAction role="seller" className="buttonSecondary">
                Quiero vender
              </AudienceAction>
            </div>
          </div>

          <div className={styles.heroVisual} aria-label="Aplicación móvil de NOMI">
            <div className={styles.floatingCard} aria-hidden="true">
              <Image src="/images/products/linen-shirt.webp" alt="" width={62} height={62} />
              <div>
                <span>Descubrí</span>
                <strong>Marcas que se sienten tuyas</strong>
              </div>
            </div>
            <div className={styles.phone}>
              <Image
                className={styles.phoneImage}
                src="/images/app-home.png"
                alt="Pantalla de inicio actual de la aplicación NOMI"
                width={430}
                height={720}
                priority
                sizes="(max-width: 520px) 224px, 282px"
              />
            </div>
            <div className={styles.floatingCard} aria-hidden="true">
              <Image src="/images/products/woven-bag.webp" alt="" width={62} height={62} />
              <div>
                <span>Conectá</span>
                <strong>Con negocios locales</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section} id="para-vos">
        <div className="container">
          <div className={styles.sectionHeading}>
            <p className="eyebrow">Un lugar para cada lado del mercado</p>
            <h2>Hecho para quien busca y para quien crea.</h2>
            <p>NOMI quiere acercar a compradores y vendedores sin perder la calidez de comprar local.</p>
          </div>
          <div className={styles.audienceGrid}>
            <article className={styles.audienceCard}>
              <span className={styles.audienceNumber}>01</span>
              <h3>Si venís a comprar</h3>
              <p>
                Explorá productos, compará opciones y descubrí propuestas nicaragüenses desde una experiencia
                sencilla.
              </p>
              <AudienceAction role="buyer" className="buttonSecondary">
                Conocer la app
              </AudienceAction>
            </article>
            <article className={styles.audienceCard}>
              <span className={styles.audienceNumber}>02</span>
              <h3>Si venís a vender</h3>
              <p>
                Presentá tu negocio en un espacio pensado para ganar visibilidad y gestionar tu catálogo cuando el
                portal esté disponible.
              </p>
              <AudienceAction role="seller" className="buttonLight">
                Me interesa vender
              </AudienceAction>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.sectionSoft} id="como-funciona">
        <div className="container">
          <div className={styles.sectionHeading}>
            <p className="eyebrow">Cómo funciona</p>
            <h2>De encontrarlo a tenerlo, en tres pasos.</h2>
          </div>
          <AppFlowStepper />
        </div>
      </section>

      <section className={styles.sectionDark} id="confianza">
        <div className="container">
          <div className={styles.sectionHeading}>
            <p className="eyebrow">La confianza no es un detalle</p>
            <h2>La experiencia NOMI se apoya en tres pilares.</h2>
            <p>Tres principios que guían cada parte de la experiencia de compra.</p>
          </div>
          <div className={styles.trustGrid}>
            <article className={styles.trustCard}>
              <span className={styles.trustMark}>✓</span>
              <h3>Pago protegido</h3>
              <p>Un proceso con información clara y confirmaciones visibles antes de cada compra.</p>
            </article>
            <article className={styles.trustCard}>
              <span className={styles.trustMark}>✓</span>
              <h3>Vendedores verificados</h3>
              <p>Perfiles con identidad y datos del negocio revisados antes de operar en la plataforma.</p>
            </article>
            <article className={styles.trustCard}>
              <span className={styles.trustMark}>✓</span>
              <h3>Logística coordinada</h3>
              <p>Seguimiento y comunicación centralizados para que cada parte sepa qué esperar.</p>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="comercios-locales">
        <div className="container">
          <div className={styles.sectionHeading}>
            <p className="eyebrow">Productos con identidad local</p>
            <h2 id="comercios-locales">Descubrí categorías para comprar más cerca.</h2>
            <p>Cerámica, moda, accesorios y café reunidos en un recorrido cercano y fácil de explorar.</p>
          </div>
          <LocalBusinessesShowcase />
        </div>
      </section>

      <section className={styles.sectionSoft}>
        <div className={`container ${styles.sellerPanel}`}>
          <div className={styles.sellerCopy}>
            <p className="eyebrow">Tu negocio también tiene lugar</p>
            <h2>Una vitrina digital hecha para crecer con vos.</h2>
            <p>
              Estamos preparando una experiencia independiente para vendedores, con catálogo, pedidos y
              herramientas de gestión. Podés registrar tu interés y conocer desde ahora lo que estamos preparando.
            </p>
            <AudienceAction role="seller" className="buttonPrimary">
              Quiero conocer el portal
            </AudienceAction>
          </div>
          <div className={styles.sellerAside}>
            <strong>Más visibilidad</strong>
            <p>Una presentación consistente para que tus productos se entiendan y destaquen.</p>
            <strong>Más orden</strong>
            <p>Un espacio futuro para centralizar catálogo, pedidos y operación.</p>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="preguntas-frecuentes">
        <div className={`container ${styles.faqLayout}`}>
          <div className={styles.faqIntro}>
            <p className="eyebrow">Preguntas frecuentes</p>
            <h2 id="preguntas-frecuentes">Lo esencial, sin vueltas.</h2>
            <p>Respuestas claras para conocer NOMI y lo que viene.</p>
          </div>
          <div className={styles.faqList}>
            <details className={styles.faqItem}>
              <summary>¿Ya puedo descargar NOMI?</summary>
              <p>
                Todavía no está publicada en App Store ni Play Store. La aplicación compradora se está probando de
                forma controlada con Expo Go.
              </p>
            </details>
            <details className={styles.faqItem}>
              <summary>¿Puedo comprar desde esta página?</summary>
              <p>No. Esta web presenta el proyecto; las compras formarán parte de la aplicación cuando esté operativa.</p>
            </details>
            <details className={styles.faqItem}>
              <summary>¿Cómo podré vender?</summary>
              <p>
                NOMI tendrá un portal separado para vendedores. Cuando esté listo, los botones para vender te llevarán
                directamente a ese espacio.
              </p>
            </details>
            <details className={styles.faqItem}>
              <summary>¿El formulario guarda mi correo?</summary>
              <p>
                No. La validación ocurre únicamente en tu navegador; el correo no se envía ni se almacena.
              </p>
            </details>
          </div>
        </div>
      </section>
    </main>
  );
}
