import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

const COMPARATIVES = [
  {
    slug: 'proteina-whey-vs-vegetal',
    title: 'Whey vs proteína vegetal',
    category: 'Suplementos',
    summary:
      'Diferencias entre proteína de suero de leche y proteína vegetal: origen, perfil de aminoácidos, digestibilidad y uso.',
  },
  {
    slug: 'creatina-monohidratada-vs-otras-formas',
    title: 'Creatina monohidratada vs otras formas',
    category: 'Suplementos',
    summary:
      '¿Vale la pena pagar más por creatina micronizada, clorhidrato o tamponada? Qué dice la evidencia.',
  },
];

export const metadata: Metadata = {
  title: 'Comparativas de Suplementos y Alimentos | NutriFit',
  description:
    'Comparativas objetivas entre suplementos y alimentos: diferencias, semejanzas y qué elegir según tu objetivo y presupuesto.',
  alternates: { canonical: `${SITE_URL}/comparativas` },
  openGraph: {
    title: 'Comparativas | NutriFit',
    description:
      'Comparativas objetivas entre suplementos y alimentos.',
    url: `${SITE_URL}/comparativas`,
    siteName: 'NutriFit Chile',
    images: [{ url: `${SITE_URL}/opengraph-image`, alt: 'NutriFit comparativas' }],
  },
};

export default function ComparativasPage() {
  return (
    <section className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Comparativas', href: '/comparativas' }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
          Comparativas
        </h1>
        <p className="mt-2 text-muted-foreground">
          Comparativas objetivas entre suplementos y alimentos. Cada comparativa
          se basa en evidencia disponible y se publica tras revisión humana.
        </p>
      </div>

      <MedicalDisclaimer variant="detail" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {COMPARATIVES.map((c) => (
          <a
            key={c.slug}
            href={`/comparativas/${c.slug}`}
            className="block rounded-xl border border-line bg-paper p-6 hover:border-accent/50 transition-colors"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-sport-greenText">
              {c.category}
            </span>
            <h2 className="mt-2 text-lg font-bold text-ink leading-tight">
              {c.title}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
              {c.summary}
            </p>
          </a>
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-line bg-paper p-8 text-center">
        <p className="text-muted-foreground">
          Las comparativas se publicarán con fuentes verificables y revisión humana a medida que se completen.
        </p>
      </div>
    </section>
  );
}
