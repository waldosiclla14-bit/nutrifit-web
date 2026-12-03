import type { Metadata } from 'next';
import { Breadcrumbs, RecipeCard } from '@/components/content';
import { SITE_URL } from '@/lib/site';

const CATEGORIES = [
  { key: 'desayunos', label: 'Desayunos' },
  { key: 'almuerzos', label: 'Almuerzos' },
  { key: 'cenas', label: 'Cenas' },
  { key: 'snacks', label: 'Snacks' },
  { key: 'batidos', label: 'Batidos' },
  { key: 'postres-saludables', label: 'Postres saludables' },
  { key: 'comidas-economicas', label: 'Comidas económicas' },
  { key: 'altas-en-proteina', label: 'Altas en proteína' },
  { key: 'vegetarianas', label: 'Vegetarianas' },
  { key: 'veganas', label: 'Veganas' },
  { key: 'meal-prep', label: 'Meal prep' },
  { key: 'alimentacion-deportiva', label: 'Alimentación deportiva' },
];

export const metadata: Metadata = {
  title: 'Recetas Saludables y Deportivas | NutriFit',
  description:
    'Biblioteca de recetas saludables y deportivas con información nutricional estimada y trazable. Batidos, desayunos, almuerzos, cenas, snacks, postres saludables y meal prep.',
  alternates: { canonical: `${SITE_URL}/recetas` },
  openGraph: {
    title: 'Recetas Saludables y Deportivas | NutriFit',
    description:
      'Biblioteca de recetas saludables y deportivas con información nutricional estimada y trazable.',
    url: `${SITE_URL}/recetas`,
    siteName: 'NutriFit Chile',
    images: [{ url: `${SITE_URL}/opengraph-image`, alt: 'NutriFit recetas' }],
  },
};

export default function RecetasPage() {
  return (
    <section className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Recetas', href: '/recetas' }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
          Recetas Saludables y Deportivas
        </h1>
        <p className="mt-2 text-muted-foreground">
          Recetas organizadas por categoría, tiempo de preparación y objetivo
          alimentario. Los valores nutricionales son estimaciones con fuente
          declarada, no son dietas personalizadas ni prescripciones clínicas.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {CATEGORIES.map((cat) => (
          <a
            key={cat.key}
            href={`/recetas/categoria/${cat.key}`}
            className="block rounded-xl border border-line bg-paper p-6 hover:border-accent/50 transition-colors"
          >
            <span className="text-sm font-semibold text-ink">{cat.label}</span>
            <span className="mt-1 block text-xs text-muted-foreground">
              Ver recetas de {cat.label.toLowerCase()}
            </span>
          </a>
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-line bg-paper p-8 text-center">
        <p className="text-muted-foreground">
          Las recetas se publicarán con cálculo nutricional trazable a medida que se completen sus fuentes.
        </p>
      </div>
    </section>
  );
}
