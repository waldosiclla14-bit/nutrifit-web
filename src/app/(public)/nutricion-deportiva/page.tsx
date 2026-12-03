import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Nutrición Deportiva | NutriFit',
  description:
    'Alimentación antes y después de entrenar, proteínas y masa muscular, creatina, hidratación deportiva y recuperación. Evidencia, recomendaciones generales y claims comerciales diferenciados.',
  alternates: { canonical: `${SITE_URL}/nutricion-deportiva` },
  openGraph: {
    title: 'Nutrición Deportiva | NutriFit',
    description:
      'Alimentación antes y después de entrenar, proteínas y masa muscular, creatina, hidratación deportiva y recuperación.',
    url: `${SITE_URL}/nutricion-deportiva`,
    siteName: 'NutriFit Chile',
    images: [{ url: `${SITE_URL}/opengraph-image`, alt: 'NutriFit nutrición deportiva' }],
  },
};

export default function NutricionDeportivaPage() {
  return (
    <section className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Nutrición Deportiva', href: '/nutricion-deportiva' }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
          Nutrición Deportiva
        </h1>
        <p className="mt-2 text-muted-foreground">
          Alimentación alrededor del entrenamiento, proteínas y masa muscular,
          creatina, hidratación y recuperación. Se diferencia entre evidencia,
          recomendaciones generales y claims comerciales.
        </p>
      </div>

      <div className="rounded-xl border border-line bg-paper p-8 text-center">
        <p className="text-muted-foreground">
          Sección en desarrollo. Los artículos de nutrición deportiva se
          publicarán con fuentes verificables y revisión humana.
        </p>
      </div>
    </section>
  );
}
