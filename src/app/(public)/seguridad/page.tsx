import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

const SECURITY_PAGES = [
  { slug: 'diferencia-alimento-suplemento', title: 'Alimento vs suplemento alimenticio', category: 'Regulación' },
  { slug: 'registro-isp', title: 'Registro del ISP y sello de garantía', category: 'Regulación' },
  { slug: 'claims-no-permitidos', title: 'Claims no permitidos en suplementos', category: 'Regulación' },
  { slug: 'interacciones-y-precauciones', title: 'Interacciones y precauciones comunes', category: 'Seguridad' },
];

export const metadata: Metadata = {
  title: 'Seguridad y Regulación | NutriFit',
  description:
    'Información sobre regulación sanitaria chilena para suplementos: Código Sanitario, DS 977, ISP y qué observar al comprar.',
  alternates: { canonical: `${SITE_URL}/seguridad` },
  openGraph: {
    title: 'Seguridad y Regulación | NutriFit',
    description:
      'Información sobre regulación sanitaria chilena para suplementos.',
    url: `${SITE_URL}/seguridad`,
    siteName: 'NutriFit Chile',
    images: [{ url: `${SITE_URL}/opengraph-image`, alt: 'NutriFit seguridad y regulación' }],
  },
};

export default function SeguridadPage() {
  return (
    <section className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Seguridad', href: '/seguridad' }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
          Seguridad y Regulación
        </h1>
        <p className="mt-2 text-muted-foreground">
          Información sobre la regulación sanitaria aplicable a suplementos en
          Chile: Código Sanitario, Decreto Supremo 977, ISP y qué observar antes
          de comprar.
        </p>
      </div>

      <MedicalDisclaimer variant="detail" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {SECURITY_PAGES.map((p) => (
          <a
            key={p.slug}
            href={`/seguridad/${p.slug}`}
            className="block rounded-xl border border-line bg-paper p-6 hover:border-accent/50 transition-colors"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-sport-greenText">
              {p.category}
            </span>
            <h2 className="mt-2 text-lg font-bold text-ink leading-tight">
              {p.title}
            </h2>
          </a>
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-line bg-paper p-8 text-center">
        <p className="text-muted-foreground">
          El contenido de esta sección se publica tras revisión regulatoria
          humana y con fuentes oficiales verificables.
        </p>
      </div>
    </section>
  );
}
