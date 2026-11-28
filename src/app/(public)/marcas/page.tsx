import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BadgeCheck } from 'lucide-react';
import { BRAND } from '@/data/seed';
import { BRANDS } from '@/lib/brands';
import Reveal from '@/components/ui/Reveal';

export const metadata: Metadata = {
  title: 'Marcas de suplementos en Chile',
  description:
    'Marcas de suplementos disponibles en NutriFit: FNL, Rain, FullEnergic, Natural Medix y más. Proteínas, creatinas, vitaminas y bienestar originales con entrega en Metro de Santiago.',
  alternates: { canonical: '/marcas' },
  keywords: [
    'marcas de suplementos Chile',
    'FNL suplementos',
    'FullEnergic',
    'Rain suplementos',
    'Natural Medix',
  ],
  openGraph: {
    title: `Marcas de suplementos | ${BRAND.name}`,
    description: 'Todas las marcas de suplementos disponibles en NutriFit.',
    url: `${BRAND.url}/marcas`,
    siteName: BRAND.name,
  },
};

export default function BrandsPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: BRAND.url },
          { '@type': 'ListItem', position: 2, name: 'Marcas', item: `${BRAND.url}/marcas` },
        ],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${BRAND.url}/marcas`,
        name: 'Marcas de suplementos en Chile',
        description:
          'Marcas de suplementos disponibles en NutriFit, con sus productos y categorías.',
        inLanguage: 'es-CL',
        isPartOf: { '@id': `${BRAND.url}/#website` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: BRANDS.length,
          itemListElement: BRANDS.map((brand, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: brand.name,
            ...(brand.count >= 2 ? { url: `${BRAND.url}/marcas/${brand.slug}` } : {}),
          })),
        },
      },
    ],
  };

  return (
    <div className="bg-sport-bg text-gray-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="container-px py-14 sm:py-20">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-4xl uppercase tracking-wide sm:text-5xl">
            Nuestras <span className="text-sport-greenText">marcas</span>
          </h1>
          <p className="mt-5 text-base leading-relaxed text-gray-500">
            Trabajamos con marcas de suplementos reconocidas. Todos nuestros productos son
            originales y cuentan con sello de garantía NutriFit. Elige una marca para ver sus
            productos, categorías y precios.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BRANDS.map((brand, i) => (
            <Reveal key={brand.name} delay={i * 50}>
              <Link
                href={
                  brand.count >= 2
                    ? `/marcas/${brand.slug}`
                    : `/productos?marca=${encodeURIComponent(brand.name)}`
                }
                className="group flex items-center gap-4 rounded-3xl border border-sport-border/50 bg-sport-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-sport-green/40"
              >
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sport-surface p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={brand.products.find((p) => p.image)?.image ?? '/img/logo-fallback.png'}
                    alt={brand.name}
                    className="h-full w-full object-contain"
                    loading="lazy"
                  />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-lg uppercase tracking-wide text-gray-900">
                    {brand.name}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                    <BadgeCheck size={13} className="text-sport-greenText" />
                    {brand.count} producto{brand.count === 1 ? '' : 's'}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-sport-greenText transition-all duration-300 group-hover:gap-2">
                    Ver productos <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
