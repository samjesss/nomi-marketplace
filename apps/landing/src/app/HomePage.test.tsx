import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { InterestProvider } from '@/components/InterestExperience';
import HomePage from './page';

describe('HomePage', () => {
  it('renderiza las 7 secciones del home con jerarquía accesible', () => {
    render(
      <InterestProvider>
        <HomePage />
      </InterestProvider>
    );

    // 1. Hero
    expect(screen.getByRole('heading', { level: 1, name: /Comprar local debería sentirse/i })).toBeInTheDocument();

    // 2. AudienceSplit
    expect(screen.getByRole('heading', { level: 2, name: /Hecho para quien busca y para quien crea/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Si venís a comprar' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Si venís a vender' })).toBeInTheDocument();

    // 3. HowItWorks
    expect(screen.getByRole('heading', { level: 2, name: /De encontrarlo a tenerlo, en tres pasos/i })).toBeInTheDocument();

    // 4. Trust
    expect(screen.getByRole('heading', { level: 2, name: /Principios claros para una experiencia sin sorpresas/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Claridad desde el inicio' })).toBeInTheDocument();

    // 5. LocalCategories
    expect(screen.getByRole('heading', { level: 2, name: /Descubrí la variedad del comercio nicaragüense/i })).toBeInTheDocument();

    // 6. FAQ
    expect(screen.getByRole('heading', { level: 2, name: /Lo esencial, sin vueltas/i })).toBeInTheDocument();
    expect(screen.getByText('¿Cuándo estará disponible NOMI?')).toBeInTheDocument();

    // 7. FinalCTA
    expect(screen.getByRole('heading', { level: 2, name: /Sé parte de la nueva forma de comprar y vender local/i })).toBeInTheDocument();
  });

  it('permite abrir y cerrar elementos del FAQ usando details', async () => {
    const user = userEvent.setup();
    render(
      <InterestProvider>
        <HomePage />
      </InterestProvider>
    );

    const question = screen.getByText('¿Cuándo estará disponible NOMI?');
    const faqItem = question.closest('details');
    expect(faqItem).toBeInTheDocument();
    if (!faqItem) throw new Error('No se encontró el elemento details del FAQ');
    expect(faqItem).not.toHaveAttribute('open');

    await user.click(question);
    expect(faqItem).toHaveAttribute('open');
    expect(screen.getByText(/Estamos preparando el lanzamiento inicial para Nicaragua/i)).toBeVisible();

    await user.click(question);
    expect(faqItem).not.toHaveAttribute('open');
  });
});
