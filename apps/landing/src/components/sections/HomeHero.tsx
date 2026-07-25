import Image from 'next/image';
import { AudienceAction } from '@/components/InterestExperience';
import styles from './HomeHero.module.css';

export function HomeHero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={`container ${styles.heroGrid}`}>
        <div className={styles.heroCopy}>
          <p className="eyebrow">Un marketplace pensado desde Nicaragua</p>
          <h1 id="hero-title">
            Comprar local debería sentirse <span>así de fácil.</span>
          </h1>
          <p className={styles.heroLead}>
            NOMI reúne productos y negocios locales en una experiencia clara, cercana y diseñada para comprar con más confianza.
          </p>
          <div className={styles.actions}>
            <AudienceAction role="buyer" className="buttonPrimary">
              Quiero comprar
            </AudienceAction>
            <AudienceAction role="seller" className="buttonSecondary">
              Quiero vender
            </AudienceAction>
          </div>

          <div className={styles.mobileHighlights} aria-label="Beneficios principales">
            <div className={styles.mobileHighlightItem}>
              <span aria-hidden="true">🛍️</span>
              <span>Marcas que se sienten tuyas</span>
            </div>
            <div className={styles.mobileHighlightItem}>
              <span aria-hidden="true">🇳🇮</span>
              <span>Conectá con negocios locales</span>
            </div>
          </div>
        </div>

        <div className={styles.heroVisual} aria-label="Aplicación móvil de NOMI">
          <div className={styles.floatingCard} aria-hidden="true">
            <Image src="/images/products/linen-shirt.webp" alt="" width={54} height={54} />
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
              sizes="(max-width: 520px) 210px, 270px"
            />
          </div>

          <div className={styles.floatingCard} aria-hidden="true">
            <Image src="/images/products/woven-bag.webp" alt="" width={54} height={54} />
            <div>
              <span>Conectá</span>
              <strong>Con negocios locales</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
