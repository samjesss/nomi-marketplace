'use client';

import {
  createContext,
  type FormEvent,
  type PropsWithChildren,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import { siteConfig, type AudienceRole } from '@/config/site';
import { isValidEmail } from '@/lib/email';

import styles from './InterestExperience.module.css';

type InterestContextValue = {
  openInterest: (role: AudienceRole) => void;
};

const InterestContext = createContext<InterestContextValue | null>(null);

export function InterestProvider({ children }: PropsWithChildren) {
  const [role, setRole] = useState<AudienceRole | null>(null);
  const [email, setEmail] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const closeInterest = () => {
    dialogRef.current?.close();
    setRole(null);
    setEmail('');
    setAttempted(false);
    setSubmitted(false);
    document.body.classList.remove('modal-open');
    returnFocusRef.current?.focus();
  };

  const openInterest = (nextRole: AudienceRole) => {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setRole(nextRole);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!role || !dialog) return;
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('modal-open');
    return () => document.body.classList.remove('modal-open');
  }, [role]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAttempted(true);
    if (!isValidEmail(email)) return;
    setSubmitted(true);
  };

  const emailError = attempted && !isValidEmail(email)
    ? 'Ingresá un correo electrónico válido.'
    : undefined;

  return (
    <InterestContext.Provider value={{ openInterest }}>
      {children}
      {role ? (
        <dialog
          aria-labelledby="interest-title"
          className={styles.dialog}
          onCancel={(event) => {
            event.preventDefault();
            closeInterest();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeInterest();
          }}
          ref={dialogRef}
        >
          <div className={styles.panel}>
            <button aria-label="Cerrar" className={styles.close} onClick={closeInterest} type="button">×</button>
            {submitted ? (
              <div aria-live="polite" className={styles.success}>
                <span aria-hidden="true" className={styles.successMark}>✓</span>
                <p className={styles.eyebrow}>NOMI</p>
                <h2 id="interest-title">Gracias por ayudarnos a imaginarlo.</h2>
                <p>Tu selección quedó lista. El correo no se envía ni se guarda.</p>
                <button className={styles.primaryButton} onClick={closeInterest} type="button">Entendido</button>
              </div>
            ) : (
              <form className={styles.form} noValidate onSubmit={submit}>
                <p className={styles.eyebrow}>PRÓXIMAMENTE</p>
                <h2 id="interest-title">Sé parte de lo que viene.</h2>
                <p className={styles.intro}>Elegí cómo te imaginás usando NOMI y probá el registro de interés.</p>

                <fieldset className={styles.roleFieldset}>
                  <legend>Quiero usar NOMI para</legend>
                  <div className={styles.roleOptions}>
                    <label className={role === 'buyer' ? styles.roleActive : undefined}>
                      <input checked={role === 'buyer'} name="role" onChange={() => setRole('buyer')} type="radio" />
                      Comprar
                    </label>
                    <label className={role === 'seller' ? styles.roleActive : undefined}>
                      <input checked={role === 'seller'} name="role" onChange={() => setRole('seller')} type="radio" />
                      Vender
                    </label>
                  </div>
                </fieldset>

                <label className={styles.emailLabel} htmlFor="interest-email">Correo electrónico</label>
                <input
                  aria-describedby={emailError ? 'interest-email-error' : 'interest-disclaimer'}
                  aria-invalid={Boolean(emailError)}
                  autoComplete="email"
                  className={styles.emailInput}
                  id="interest-email"
                  inputMode="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nombre@correo.com"
                  type="email"
                  value={email}
                />
                {emailError ? <p className={styles.error} id="interest-email-error" role="alert">{emailError}</p> : null}
                <button className={styles.primaryButton} type="submit">Registrar interés</button>
                <p className={styles.disclaimer} id="interest-disclaimer">El correo se valida en este dispositivo y no se envía ni se guarda.</p>
              </form>
            )}
          </div>
        </dialog>
      ) : null}
    </InterestContext.Provider>
  );
}

type AudienceActionProps = {
  children: ReactNode;
  className?: string;
  role: AudienceRole;
};

export function AudienceAction({ children, className, role }: AudienceActionProps) {
  const context = useContext(InterestContext);
  if (!context) throw new Error('AudienceAction debe usarse dentro de InterestProvider');

  const destination = siteConfig.destinations[role];
  if (role === 'buyer' && destination.mode === 'stores') {
    return (
      <span className={styles.storeLinks}>
        <a className={className} href={destination.appStoreUrl} rel="noreferrer">App Store</a>
        <a className={className} href={destination.playStoreUrl} rel="noreferrer">Google Play</a>
      </span>
    );
  }
  if (role === 'seller' && destination.mode === 'url') {
    return <a className={className} href={destination.url}>{children}</a>;
  }
  return <button className={className} onClick={() => context.openInterest(role)} type="button">{children}</button>;
}
