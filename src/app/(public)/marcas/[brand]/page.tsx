import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, BadgeCheck, ChevronRight } from 'lucide-react';
import { BRAND } from '@/data/seed';
import { BRANDS, INDEXABLE_BRANDS, getBrand } from '@/lib/brands';
import { getBrandComparisons } from '@/lib/brand-comparisons';
import ProductCard from '@/components/product/ProductCard';
import Reveal from '@/components/ui/Reveal';

/**
 * Página de marca. Antes todas las marcas enlazaban a `/productos?marca=...`,
 * que canoniza al catálogo y por lo tanto nunca podía posicionar por el nombre
 * de la marca ("FullEnergic", "FNL", "Rain"). Estas páginas dan URL propia,
 * contenido y enlaces internos a las marcas con más de un producto.
 */

export const dynamicParams = false;

const BRAND_COPY: Record<string, { title: string; description: string; intro: string }> = {
  fnl: {
    title: 'Suplementos FNL en Chile',
    description:
      'Catálogo FNL en NutriFit: vitaminas, minerales, omega 3, ashwagandha, creatinas y proteínas. Productos originales con entrega en Metro de Santiago.',
    intro:
      'FNL es la marca con más variedad en el catálogo: cubre vitaminas y minerales, bienestar, control de peso, rendimiento, creatinas y proteínas. Es una buena opción si buscas resolver varias necesidades con una sola marca y comparar formatos antes de comprar.',
  },
  rain: {
    title: 'Suplementos Rain en Chile',
    description:
      'Productos Rain en NutriFit: óxido nítrico, L-citrulina, shilajit, berberina y ashwagandha. Compra originales con entrega en Metro o a domicilio.',
    intro:
      'Rain se enfoca en rendimiento y bienestar: óxido nítrico y L-citrulina para el entrenamiento, y shilajit, berberina y ashwagandha para el día a día. Son formatos en cápsulas, prácticos para quien no quiere preparar polvos.',
  },
  fullenergic: {
    title: 'Suplementos FullEnergic en Chile',
    description:
      'Whey protein, proteína vegana y creatina FullEnergic. Precios directos, productos originales y entrega en Metro de Santiago o a domicilio.',
    intro:
      'FullEnergic es la marca de proteínas y creatina del catálogo. Su whey de 1 kg es la opción de entrada más conveniente, y la versión vegana de soya y arveja cubre a quienes no consumen lácteos. La creatina de 300 g rinde cerca de dos meses.',
  },
  'natural-medix': {
    title: 'Natural Medix en Chile',
    description:
      'Aguaje, hinojo, maca y fenogreco de Natural Medix. Suplementos naturales para el bienestar femenino, con entrega en Metro de Santiago.',
    intro:
      'Natural Medix trabaja fórmulas naturales orientadas al bienestar femenino. En NutriFit tienes Aguaje + Hinojo + Maca Triple y Fenogreco en cápsulas, con la advertencia de consultar a un profesional si estás embarazada, en lactancia o tomas medicamentos.',
  },
};

export function generateStaticParams() {
  return INDEXABLE_BRANDS.map((brand) => ({ brand: brand.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ brand: string }>;
}): Promise<Metadata> {
  const { brand: slug } = await params;
  const brand = getBrand(slug);
  const copy = BRAND_COPY[slug];
  if (!brand || !copy) return {};
  const url = `${BRAND.url}/marcas/${slug}`;
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical: `/marcas/${slug}` },
    openGraph: {
      type: 'website',
      title: `${copy.title} | ${BRAND.name}`,
      description: copy.description,
      url,
      siteName: BRAND.name,
    },
    twitter: {
      title: `${copy.title} | ${BRAND.name}`,
      description: copy.description,
    },
  };
}

export default async function BrandPage({ params }: { params: Promise<{ brand: string }> }) {
  const { brand: slug } = await params;
  const brand = getBrand(slug);
  const copy = BRAND_COPY[slug];
  if (!brand || !copy) notFound();

  const others = BRANDS.filter((b) => b.slug !== slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: BRAND.url },
          { '@type': 'ListItem', position: 2, name: 'Marcas', item: `${BRAND.url}/marcas` },
          {
            '@type': 'ListItem',
            position: 3,
            name: brand.name,
            item: `${BRAND.url}/marcas/${slug}`,
          },
        ],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${BRAND.url}/marcas/${slug}`,
        name: copy.title,
        description: copy.description,
        inLanguage: 'es-CL',
        isPartOf: { '@id': `${BRAND.url}/#website` },
        about: { '@type': 'Brand', name: brand.name },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: brand.products.length,
          itemListElement: brand.products.map((product, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: product.name,
            url: `${BRAND.url}/productos/${product.slug}`,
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

      <section className="container-px py-10 sm:py-14">
        <nav
          aria-label="Migas de pan"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-gray-500"
        >
          <Link href="/" className="transition-colors hover:text-sport-orangeText">
            Inicio
          </Link>
          <ChevronRight size={12} aria-hidden="true" />
          <Link href="/marcas" className="transition-colors hover:text-sport-orangeText">
            Marcas
          </Link>
          <ChevronRight size={12} aria-hidden="true" />
          <span className="font-semibold text-gray-900">{brand.name}</span>
        </nav>

        <Reveal className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sport-green/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-sport-greenText">
            <BadgeCheck size={13} /> Marca original
          </span>
          <h1 className="mt-4 font-display text-4xl uppercase tracking-wide sm:text-5xl">
            {brand.name}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-gray-500">{copy.intro}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {brand.categories.map((category) => (
              <span
                key={category}
                className="rounded-full border border-sport-border bg-sport-card px-3 py-1 text-xs font-bold text-gray-700"
              >
                {category}
              </span>
            ))}
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {brand.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {getBrandComparisons(slug).length > 0 && (
          <div className="mt-12 border-t border-sport-border pt-8">
            <h2 className="font-display text-xl uppercase tracking-wide">Comparativas</h2>
            <p className="mt-2 text-sm text-gray-500">
              Cómo se compara {brand.name} con otras marcas del catálogo.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {getBrandComparisons(slug).map((guide) => (
                <li key={guide.href}>
                  <Link
                    href={guide.href}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sport-border bg-sport-card px-4 py-2 text-[13px] font-bold text-gray-900 transition-colors hover:border-sport-green/40 hover:text-sport-greenText"
                  >
                    {guide.label} <ArrowRight size={13} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-12 border-t border-sport-border pt-8">
          <h2 className="font-display text-xl uppercase tracking-wide">Otras marcas</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((other) => (
              <li key={other.slug}>
                <Link
                  href={
                    other.count >= 2
                      ? `/marcas/${other.slug}`
                      : `/productos?marca=${encodeURIComponent(other.name)}`
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-sport-border bg-sport-card px-4 py-2 text-[13px] font-bold text-gray-900 transition-colors hover:border-sport-green/40 hover:text-sport-greenText"
                >
                  {other.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/productos"
                className="inline-flex items-center gap-1 rounded-full bg-sport-green px-4 py-2 text-[13px] font-bold text-ink transition-colors hover:bg-sport-greenLight"
              >
                Ver catálogo <ArrowRight size={13} />
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
