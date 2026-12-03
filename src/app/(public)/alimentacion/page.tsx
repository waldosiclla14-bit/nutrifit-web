import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Alimentación y Nutrición | NutriFit',
  description:
    'Información educativa sobre alimentación saludable, macronutrientes, vitaminas, minerales, hidratación y alimentación deportiva. Contenido con revisión humana y fuentes verificables.',
  alternates: { canonical: `${SITE_URL}/alimentacion` },
  openGraph: {
    title: 'Alimentación y Nutrición | NutriFit',
    description:
      'Información educativa sobre alimentación saludable, macronutrientes, vitaminas, minerales, hidratación y alimentación deportiva.',
    url: `${SITE_URL}/alimentacion`,
    siteName: 'NutriFit Chile',
    images: [{ url: `${SITE_URL}/opengraph-image`, alt: 'NutriFit alimentación' }],
  },
};

export default function AlimentacionPage() {
  return (
    <section className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Alimentación', href: '/alimentacion' }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
          Alimentación y Nutrición
        </h1>
        <p className="mt-2 text-muted-foreground">
          Guías educativas sobre alimentación, hábitos y nutrición. Cada artículo
          se publica tras revisión humana y con fuentes verificables. No reemplaza
          la asesoría de un profesional de la salud.
        </p>
      </div>

      <div className="rounded-xl border border-line bg-paper p-8 text-center">
        <p className="text-muted-foreground">
          Sección en desarrollo. Los artículos de alimentación se publicarán
          gradualmente a medida que se completen sus fuentes y revisiones.
        </p>
      </div>
    </section>
  );
}
