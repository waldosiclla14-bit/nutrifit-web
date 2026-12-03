import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

const AUTHORS = [
  { slug: 'nutri-fit-equipo-editorial', title: 'Equipo editorial NutriFit', role: 'Equipo editorial' },
];

export const metadata: Metadata = {
  title: 'Autores y Revisores | NutriFit',
  description:
    'Conoce al equipo editorial y a los revisores científicos y regulatorios detrás del contenido de NutriFit.',
  alternates: { canonical: `${SITE_URL}/autores` },
  openGraph: {
    title: 'Autores y Revisores | NutriFit',
    description:
      'Conoce al equipo editorial y a los revisores detrás del contenido de NutriFit.',
    url: `${SITE_URL}/autores`,
    siteName: 'NutriFit Chile',
    images: [{ url: `${SITE_URL}/opengraph-image`, alt: 'NutriFit autores' }],
  },
};

export default function AutoresPage() {
  return (
    <section className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Autores', href: '/autores' }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
          Autores y Revisores
        </h1>
        <p className="mt-2 text-muted-foreground">
          Conoce al equipo editorial y a los revisores científicos y regulatorios
          detrás del contenido educativo de NutriFit.
        </p>
      </div>

      <MedicalDisclaimer variant="detail" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {AUTHORS.map((author) => (
          <a
            key={author.slug}
            href={`/autores/${author.slug}`}
            className="block rounded-xl border border-line bg-paper p-6 hover:border-accent/50 transition-colors"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-sport-greenText">
              {author.role}
            </span>
            <h2 className="mt-2 text-lg font-bold text-ink leading-tight">
              {author.title}
            </h2>
          </a>
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-line bg-paper p-8 text-center">
        <p className="text-muted-foreground">
          Los perfiles de autores y revisores se publicarán a medida que se completen sus credenciales y especialidades.
        </p>
      </div>
    </section>
  );
}
