import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { InterestProvider } from './InterestExperience';
import { SiteHeader } from './SiteHeader';

describe('SiteHeader', () => {
  it('presenta acciones para compradores y vendedores, abre el menú móvil y lo cierra con Escape', async () => {
    const user = userEvent.setup();
    render(
      <InterestProvider>
        <SiteHeader />
      </InterestProvider>,
    );

    const toggle = screen.getByRole('button', { name: 'Abrir menú' });
    expect(toggle).toHaveAttribute('aria-controls', 'mobile-navigation');
    expect(screen.getByRole('button', { name: 'Comprar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Vender' })).toBeInTheDocument();

    await user.click(toggle);

    expect(screen.getByRole('navigation', { name: 'Navegación móvil' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Quiero comprar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Quiero vender' })).toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('navigation', { name: 'Navegación móvil' })).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
  });
});
