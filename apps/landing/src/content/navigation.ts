export type NavItem = {
  href: string;
  label: string;
};

export const mainNavItems: NavItem[] = [
  { href: '/#como-funciona', label: 'Cómo funciona' },
  { href: '/#confianza', label: 'Confianza' },
  { href: '/#categorias', label: 'Categorías' },
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/contacto', label: 'Contacto' },
];

export const footerExploreLinks: NavItem[] = [
  { href: '/#como-funciona', label: 'Cómo funciona' },
  { href: '/#para-vos', label: 'Para compradores y vendedores' },
  { href: '/#categorias', label: 'Categorías locales' },
  { href: '/#preguntas-frecuentes', label: 'Preguntas frecuentes' },
];

export const footerCompanyLinks: NavItem[] = [
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/contacto', label: 'Contacto' },
  { href: '/privacidad', label: 'Privacidad' },
  { href: '/terminos', label: 'Términos' },
];
