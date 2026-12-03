import type { Metadata } from 'next';
import { IngredientList } from '@/components/content/IngredientList';
import { Breadcrumbs } from '@/components/content';
import { getPublishedIngredients } from '@/lib/content/ingredients';
import { BRAND } from '@/data/seed';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Enciclopedia de Ingredientes y Suplementos',
  description:
    'Enciclopedia de suplementos, ingredientes, plantas y hierbas. Información educativa con nivel de evidencia y revisión regulatoria.',
  alternates: { canonical: `${SITE_URL}/enciclopedia` },
  openGraph: {
    title: 'Enciclopedia de Ingredientes y Suplementos | NutriFit',
    description:
      'Enciclopedia de suplementos, ingredientes, plantas y hierbas. Información educativa con nivel de evidencia y revisión regulatoria.',
    url: `${SITE_URL}/enciclopedia`,
    siteName: 'NutriFit Chile',
    images: [{ url: `${SITE_URL}/opengraph-image`, alt: 'NutriFit enciclopedia' }],
  },
};

export default function EnciclopediaPage() {
  const ingredients = getPublishedIngredients();

  return (
    <section className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Enciclopedia', href: '/enciclopedia' }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
          Enciclopedia de Ingredientes
        </h1>
        <p className="mt-2 text-muted-foreground">
          Información educativa sobre suplementos, ingredientes, plantas y
          hierbas. Cada ficha indica el nivel de evidencia disponible y se
          revisa antes de publicarse.
        </p>
      </div>

      {ingredients.length === 0 ? (
        <div className="rounded-xl border border-line bg-paper p-12 text-center">
          <p className="text-muted-foreground">
            No hay fichas publicadas aún. El contenido de la enciclopedia se
            publica tras revisión humana y verificación de fuentes.
          </p>
        </div>
      ) : (
        <IngredientList ingredients={ingredients} />
      )}
    </section>
  );
}
