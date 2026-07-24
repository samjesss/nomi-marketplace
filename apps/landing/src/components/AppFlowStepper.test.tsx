import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { AppFlowStepper } from './AppFlowStepper';

describe('AppFlowStepper', () => {
  it('cambia el contenido y la captura al seleccionar una etapa', async () => {
    const user = userEvent.setup();
    render(<AppFlowStepper />);

    const exploreTab = screen.getByRole('tab', { name: /Explorá/ });
    const chooseTab = screen.getByRole('tab', { name: /Elegí con claridad/ });

    expect(exploreTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName(/Explorá/);
    expect(
      screen.getByAltText('Pantalla de exploración de productos en la aplicación NOMI').getAttribute('src'),
    ).toContain('app-explore.png');

    await user.click(chooseTab);

    expect(chooseTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName(/Elegí con claridad/);
    expect(
      screen.getByAltText('Pantalla de detalle de un producto en la aplicación NOMI').getAttribute('src'),
    ).toContain('app-product.png');
  });

  it('permite recorrer las etapas con flechas, Inicio y Fin', async () => {
    const user = userEvent.setup();
    render(<AppFlowStepper />);

    const exploreTab = screen.getByRole('tab', { name: /Explorá/ });
    const chooseTab = screen.getByRole('tab', { name: /Elegí con claridad/ });
    const trackingTab = screen.getByRole('tab', { name: /Seguí tu pedido/ });

    exploreTab.focus();
    await user.keyboard('{ArrowRight}');
    expect(chooseTab).toHaveFocus();
    expect(chooseTab).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{End}');
    expect(trackingTab).toHaveFocus();
    expect(screen.getByAltText('Pantalla de seguimiento de un pedido en la aplicación NOMI')).toBeInTheDocument();

    await user.keyboard('{Home}');
    expect(exploreTab).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(trackingTab).toHaveFocus();
  });
});
