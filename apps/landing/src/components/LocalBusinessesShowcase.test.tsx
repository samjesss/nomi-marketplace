import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LocalBusinessesShowcase } from './LocalBusinessesShowcase';

describe('LocalBusinessesShowcase', () => {
  it('presenta colecciones editoriales sin datos empresariales inventados', () => {
    render(<LocalBusinessesShowcase />);

    expect(screen.getByRole('heading', { name: 'Para poner la mesa' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Lino para todos los días' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tramas que llevan historia' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Origen en cada taza' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Negocio verificado')).not.toBeInTheDocument();
    expect(screen.queryByText(/Responde en/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Casa Mombacho|Luna Boutique|Tecno Centro NI|Mercadito Local/)).not.toBeInTheDocument();
  });
});
