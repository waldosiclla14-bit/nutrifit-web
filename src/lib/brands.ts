import { PRODUCTS, PRODUCT_BRANDS } from '@/data/seed';
import { slugify } from '@/lib/utils';
import type { Product } from '@/types';

/**
 * Marcas del catálogo con su slug y sus productos.
 *
 * Solo las marcas con 2 o más productos tienen página propia indexable. Las de
 * un solo producto se enlazan al catálogo filtrado para no publicar páginas
 * delgadas que Google pueda considerar contenido de baja calidad.
 */
export type BrandEntry = {
  name: string;
  slug: string;
  count: number;
  products: Product[];
  categories: string[];
};

export const BRANDS: BrandEntry[] = PRODUCT_BRANDS.map((name) => {
  const products = PRODUCTS.filter((p) => p.brand === name);
  return {
    name,
    slug: slugify(name),
    count: products.length,
    products,
    categories: Array.from(new Set(products.map((p) => p.categoryLabel))),
  };
});

/** Marcas que sí tienen página propia (`/marcas/[brand]`). */
export const INDEXABLE_BRANDS = BRANDS.filter((brand) => brand.count >= 2);

export function getBrand(slug: string): BrandEntry | undefined {
  return INDEXABLE_BRANDS.find((brand) => brand.slug === slug);
}
