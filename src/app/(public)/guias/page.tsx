import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

const GUIDES = [
  { slug: 'como-elegir-proteina', title: 'Cómo elegir una proteína', category: 'Suplementos' },
  { slug: 'creatina-mito-vs-evidencia', title: 'Creatina: mito vs evidencia', category: 'Suplementos' },
  { slug: 'etiquetas-nutricionales-paso-a-paso', title: 'Leer etiquetas nutricionales paso a paso', category: 'Alimentación' },
  { slug: 'comparativa-whey-vs-vegetal', title: 'Whey vs proteína vegetal: comparativa', category: 'Suplementos' },
];

export const metadata: Metadata = {
  title: 'Guías y Comparativas | NutriFit',
  description:
    'Guías prácticas para elegir suplementos, leer etiquetas y tomar decisiones informadas. Contenido educativo con revisión humana.',
  alternates: { canonical: `${SITE_URL}/guias` },
  openGraph: {
    title: 'Guías y Comparativas | NutriFit',
    description:
      'Guías prácticas para elegir suplementos, leer etiquetas y tomar decisiones informadas.',
    url: `${SITE_URL}/guias`,
    siteName: 'NutriFit Chile',
    images: [{ url: `${SITE_URL}/opengraph-image`, alt: 'NutriFit guías' }],
  },
};

export default function GuiasPage() {
  return (
    <section className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Guías', href: '/guias' }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
          Guías y Comparativas
        </h1>
        <p className="mt-2 text-muted-foreground">
          Guías prácticas para elegir suplementos, leer etiquetas y tomar
          decisiones informadas. Cada guía se publica tras revisión humana y con
          fuentes verificables.
        </p>
      </div>

      <MedicalDisclaimer variant="detail" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {GUIDES.map((guide) => (
          <a
            key={guide.slug}
            href={`/guias/${guide.slug}`}
            className="block rounded-xl border border-line bg-paper p-6 hover:border-accent/50 transition-colors"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-sport-greenText">
              {guide.category}
            </span>
            <h2 className="mt-2 text-lg font-bold text-ink leading-tight">
              {guide.title}
            </h2>
          </a>
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-line bg-paper p-8 text-center">
        <p className="text-muted-foreground">
          Las guías se publicarán con fuentes verificables y revisión humana a
          medida que se completen.
        </p>
      </div>
    </section>
  );
}
