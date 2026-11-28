/**
 * Guías comparativas que se enlazan desde cada página de marca.
 *
 * Centralizado para poder validar en tests que ningún enlace apunte a una guía
 * que no existe (las páginas de marca son SSG: un slug roto se publicaría).
 */
export type ComparisonLink = { label: string; href: string };

export const BRAND_COMPARISONS: Record<string, ComparisonLink[]> = {
  fnl: [
    { label: 'FNL vs FullEnergic', href: '/blog/fnl-vs-fullenergic' },
    { label: 'Rain vs FNL', href: '/blog/rain-vs-fnl' },
    {
      label: 'Marcas de suplementos en Chile',
      href: '/blog/mejores-marcas-suplementos-chile',
    },
  ],
  rain: [
    { label: 'Rain vs FNL', href: '/blog/rain-vs-fnl' },
    {
      label: 'Marcas de suplementos en Chile',
      href: '/blog/mejores-marcas-suplementos-chile',
    },
  ],
  fullenergic: [
    { label: 'FNL vs FullEnergic', href: '/blog/fnl-vs-fullenergic' },
    {
      label: 'Marcas de suplementos en Chile',
      href: '/blog/mejores-marcas-suplementos-chile',
    },
  ],
};

export function getBrandComparisons(slug: string): ComparisonLink[] {
  return BRAND_COMPARISONS[slug] ?? [];
}
