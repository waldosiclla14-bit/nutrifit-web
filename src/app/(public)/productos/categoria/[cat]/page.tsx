import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ChevronRight, Lightbulb } from 'lucide-react';
import { BRAND, CATEGORIES, GOALS, PRODUCTS } from '@/data/seed';
import { BLOG_POSTS } from '@/data/blog';
import { getCategoryContent } from '@/lib/category-content';
import { formatPrice } from '@/lib/utils';
import ProductCard from '@/components/product/ProductCard';
import Reveal from '@/components/ui/Reveal';

/**
 * Landing por categoría. Existe para que cada categoría tenga una URL propia,
 * indexable y con contenido real: el catálogo con filtros (`/productos?cat=`)
 * canoniza a /productos, así que nunca podría posicionarse por sí mismo.
 *
 * Antes era solo una grilla (título + blurb + cards). Ahora responde la
 * intención de búsqueda con respuesta rápida, tabla de precios real,
 * criterios de elección, FAQ y enlaces a guías/objetivos/entrega.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ cat: cat.key }));
}

function findCategory(key: string) {
  return CATEGORIES.find((c) => c.key === key);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cat: string }>;
}): Promise<Metadata> {
  const { cat } = await params;
  const category = findCategory(cat);
  if (!category) return {};

  const items = PRODUCTS.filter((p) => p.category === category.key);
  const url = `${BRAND.url}/productos/categoria/${category.key}`;
  const title = `${category.label} originales`;
  const description = `${category.blurb}. ${items.length} productos disponibles con sello de garantía y entrega en Metro de Santiago o a domicilio.`;

  return {
    title,
    description,
    alternates: { canonical: `/productos/categoria/${category.key}` },
    keywords: [
      `${category.label.toLowerCase()} Chile`,
      `comprar ${category.label.toLowerCase()} Santiago`,
      `${category.label.toLowerCase()} originales`,
      ...Array.from(new Set(items.map((p) => p.brand))),
    ],
    openGraph: {
      type: 'website',
      title: `${title} | ${BRAND.name}`,
      description,
      url,
      siteName: BRAND.name,
      images: [{ url: `${BRAND.url}${category.image}`, alt: `${category.label} en NutriFit` }],
    },
    twitter: {
      title: `${title} | ${BRAND.name}`,
      description,
      images: [{ url: `${BRAND.url}${category.image}`, alt: `${category.label} en NutriFit` }],
    },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ cat: string }> }) {
  const { cat } = await params;
  const category = findCategory(cat);
  if (!category) notFound();

  const items = PRODUCTS.filter((p) => p.category === category.key);
  if (items.length === 0) notFound();

  const content = getCategoryContent(category.key);
  const others = CATEGORIES.filter((c) => c.key !== category.key);
  const minPrice = Math.min(...items.map((p) => p.price));
  const maxPrice = Math.max(...items.map((p) => p.price));
  const guideKey = content?.guide;
  const goalKey = content?.goal;
  const guide = guideKey ? BLOG_POSTS.find((p) => p.slug === guideKey) : undefined;
  const goal = goalKey ? GOALS[goalKey] : undefined;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: BRAND.url },
          { '@type': 'ListItem', position: 2, name: 'Catálogo', item: `${BRAND.url}/productos` },
          {
            '@type': 'ListItem',
            position: 3,
            name: category.label,
            item: `${BRAND.url}/productos/categoria/${category.key}`,
          },
        ],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${BRAND.url}/productos/categoria/${category.key}`,
        name: `${category.label} originales`,
        description: category.blurb,
        inLanguage: 'es-CL',
        isPartOf: { '@id': `${BRAND.url}/#website` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: items.length,
          itemListElement: items.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: p.name,
            url: `${BRAND.url}/productos/${p.slug}`,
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
          <Link href="/productos" className="transition-colors hover:text-sport-orangeText">
            Catálogo
          </Link>
          <ChevronRight size={12} aria-hidden="true" />
          <span className="font-semibold text-gray-900">{category.label}</span>
        </nav>

        <Reveal className="max-w-3xl">
          <h1 className="font-display text-4xl uppercase tracking-wide sm:text-5xl">
            {category.label}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-gray-500">{category.blurb}.</p>
          <div className="mt-6 rounded-2xl border-l-4 border-sport-green bg-sport-card p-5">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-sport-greenText">
              Respuesta rápida
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-gray-700">
              Tenemos {items.length} {items.length === 1 ? 'producto' : 'productos'} de{' '}
              {category.label.toLowerCase()} originales, con precios entre {formatPrice(minPrice)} y{' '}
              {formatPrice(maxPrice)}. {content?.answer ?? ''}
            </p>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-gray-500">
            {content?.intro ??
              `Todos con sello de garantía NutriFit. Coordinas por WhatsApp y te lo llevamos a tu estación de Metro en Santiago o a tu domicilio.`}
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {content && (
          <>
            <div className="mt-14 grid gap-6 lg:grid-cols-2">
              <Reveal className="rounded-3xl border border-sport-border/50 bg-sport-card p-6">
                <h2 className="flex items-center gap-2 font-display text-xl uppercase tracking-wide">
                  <Lightbulb size={19} className="text-sport-greenText" /> Cómo elegir
                </h2>
                <dl className="mt-5 space-y-5">
                  {content.tips.map(([title, text]) => (
                    <div key={title}>
                      <dt className="font-bold text-gray-900">{title}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-gray-500">{text}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>

              <Reveal delay={80} className="overflow-hidden rounded-3xl border border-sport-border/50 bg-sport-card">
                <div className="px-6 py-5">
                  <h2 className="font-display text-xl uppercase tracking-wide">
                    Comparación y precios
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    Precios de referencia en CLP. Consulta la ficha para el valor vigente.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[440px] text-left text-sm">
                    <thead className="bg-sport-surface text-[11px] uppercase tracking-wider text-gray-500">
                      <tr>
                        <th scope="col" className="px-6 py-3">Producto</th>
                        <th scope="col" className="px-4 py-3">Marca</th>
                        <th scope="col" className="px-4 py-3 text-right">Precio</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sport-border">
                      {items.slice(0, 8).map((p) => (
                        <tr key={p.id}>
                          <td className="px-6 py-3">
                            <Link
                              href={`/productos/${p.slug}`}
                              className="font-semibold text-gray-900 transition-colors hover:text-sport-greenText"
                            >
                              {p.name}
                            </Link>
                          </td>
                          <td className="px-4 py-3 text-gray-500">{p.brand}</td>
                          <td className="px-4 py-3 text-right font-bold">{formatPrice(p.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {items.length > 8 && (
                  <p className="px-6 py-3 text-xs text-gray-400">
                    Y {items.length - 8} productos más en la grilla de arriba.
                  </p>
                )}
              </Reveal>
            </div>

            <Reveal className="mt-14 rounded-3xl border border-sport-border/50 bg-sport-surface p-6 sm:p-8">
              <h2 className="font-display text-xl uppercase tracking-wide sm:text-2xl">
                Preguntas frecuentes sobre {category.label.toLowerCase()}
              </h2>
              <div className="mt-5 divide-y divide-sport-border rounded-2xl bg-sport-card px-5">
                {content.faq.map(([q, a]) => (
                  <details key={q} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-gray-900 marker:hidden">
                      {q}
                      <span className="shrink-0 text-sport-greenText transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-gray-600">{a}</p>
                  </details>
                ))}
              </div>
            </Reveal>

            <div className="mt-8 flex flex-wrap gap-2">
              {guide && (
                <Link
                  href={`/blog/${guide.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sport-border bg-sport-card px-4 py-2 text-[13px] font-bold text-gray-900 transition-colors hover:border-sport-green/40 hover:text-sport-greenText"
                >
                  Guía: {guide.title} <ArrowRight size={13} />
                </Link>
              )}
              {goal && (
                <Link
                  href={`/productos/objetivo/${goalKey}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sport-border bg-sport-card px-4 py-2 text-[13px] font-bold text-gray-900 transition-colors hover:border-sport-green/40 hover:text-sport-greenText"
                >
                  Ver por objetivo: {goal} <ArrowRight size={13} />
                </Link>
              )}
              <Link
                href="/entrega-metro"
                className="inline-flex items-center gap-1.5 rounded-full bg-sport-green px-4 py-2 text-[13px] font-bold text-ink transition-colors hover:bg-sport-greenLight"
              >
                Entrega en Metro y tarifas <ArrowRight size={13} />
              </Link>
            </div>
          </>
        )}

        <div className="mt-12 border-t border-sport-border pt-8">
          <h2 className="font-display text-xl uppercase tracking-wide text-gray-900">
            Otras categorías
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((c) => (
              <li key={c.key}>
                <Link
                  href={`/productos/categoria/${c.key}`}
                  className="inline-flex items-center gap-1 rounded-full border border-sport-border bg-sport-card px-4 py-2 text-[13px] font-bold text-gray-900 transition-colors hover:border-sport-green/40 hover:text-sport-greenText"
                >
                  {c.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/productos"
                className="inline-flex items-center gap-1 rounded-full bg-sport-green px-4 py-2 text-[13px] font-bold text-ink transition-colors hover:bg-sport-greenLight"
              >
                Ver catálogo completo
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
