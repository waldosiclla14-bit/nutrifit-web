import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { BRAND, PRODUCTS } from '@/data/seed';
import { getSiteReviews } from '@/lib/reviews-server';
import { buildReviewRequestMessage, waMeUrl } from '@/lib/whatsapp';
import { formatDate } from '@/lib/utils';
import Stars from '@/components/ui/Stars';
import Reveal from '@/components/ui/Reveal';

/**
 * Página de opiniones verificables.
 *
 * Regla estricta: el promedio y cada `Review` del JSON-LD salen de la DB de
 * reseñas (API real). Los testimonios de marketing hardcodeados en el seed NO
 * se usan aquí, para no publicar `aggregateRating` inventado. Si la API no
 * responde, la página dice honestamente que aún no hay reseñas en el sitio.
 */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Opiniones de clientes | NutriFit',
  description:
    'Opiniones reales de clientes de NutriFit: reseñas verificadas en Google Maps y reseñas publicadas en cada producto después de revisar el pedido. Conoce cómo comprobamos cada opinión.',
  alternates: { canonical: '/opiniones' },
  keywords: [
    'opiniones NutriFit',
    'resenas NutriFit Chile',
    'NutriFit confiable',
    'suplementos originales opiniones',
  ],
  openGraph: {
    title: `Opiniones de clientes | ${BRAND.name}`,
    description: 'Reseñas reales y verificables de clientes de NutriFit en Santiago.',
    url: `${BRAND.url}/opiniones`,
    siteName: BRAND.name,
  },
};

const FAQ: Array<[string, string]> = [
  [
    '¿Las reseñas de NutriFit son reales?',
    'Sí. Las opiniones publicadas en cada ficha de producto se guardan en nuestro sistema y se muestran con la fecha en que fueron enviadas. Además, nuestro perfil público de Google Maps concentra las reseñas verificadas por Google, que son la fuente más independiente. No compramos reseñas ni publicamos opiniones falsas.',
  ],
  [
    '¿Qué significa "compra verificada"?',
    'Es un sello que solo ponemos nosotros después de comprobar que existe un pedido asociado. El cliente no puede marcar su propia reseña como verificada: el sistema lo ignora. Si una opinión no tiene ese sello, significa que aún no la contrastamos con un pedido, no que sea falsa.',
  ],
  [
    '¿Puedo dejar una opinión aunque me haya ido mal?',
    'Sí, y te pedimos que lo hagas. Publicamos opiniones críticas sin editarlas siempre que respeten las normas básicas (sin datos personales, sin amenazas y sin lenguaje ofensivo). Si tu problema fue con la entrega o el producto, escríbenos por WhatsApp para resolverlo también por esa vía.',
  ],
  [
    '¿Dónde puedo ver las reseñas en Google?',
    'En nuestro perfil público de Google Maps. Es el lugar donde los clientes dejan su opinión directamente en Google y donde se puede comprobar la nota actual de forma independiente. Puedes acceder desde el enlace "Ver reseñas en Google" de esta misma página.',
  ],
  [
    '¿Cómo dejo mi opinión?',
    'Escribe por WhatsApp contando qué compraste y cómo fue la entrega. Si quieres que quede público en Google, te pasamos el enlace de nuestro perfil. Si prefieres opinar sobre un producto en particular, usa el formulario de reseñas en la ficha de ese producto.',
  ],
];

export default async function OpinionesPage() {
  const { reviews, count, average } = await getSiteReviews(12);

  const productBySlug = new Map(PRODUCTS.map((p) => [p.slug, p]));
  const waLink =
    waMeUrl(BRAND.whatsapp, buildReviewRequestMessage()) ??
    `https://wa.me/${BRAND.whatsappDigits}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: BRAND.url },
          { '@type': 'ListItem', position: 2, name: 'Opiniones', item: `${BRAND.url}/opiniones` },
        ],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${BRAND.url}/opiniones`,
        name: 'Opiniones de clientes de NutriFit',
        description:
          'Reseñas reales de clientes publicadas en el sitio y en el perfil de Google Maps de NutriFit.',
        inLanguage: 'es-CL',
        isPartOf: { '@id': `${BRAND.url}/#website` },
        about: { '@id': `${BRAND.url}/#organization` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: reviews.length,
          itemListElement: reviews.map((r, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: { '@id': `${BRAND.url}/opiniones#review-${r.id}` },
          })),
        },
        ...(count > 0 && average !== null
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: average,
                reviewCount: count,
                bestRating: 5,
                worstRating: 1,
              },
            }
          : {}),
      },
      ...reviews.map((r) => {
        const product = productBySlug.get(r.productSlug);
        return {
          '@type': 'Review',
          '@id': `${BRAND.url}/opiniones#review-${r.id}`,
          author: { '@type': 'Person', name: r.name },
          datePublished: new Date(r.createdAt).toISOString(),
          reviewRating: {
            '@type': 'Rating',
            ratingValue: r.rating,
            bestRating: 5,
            worstRating: 1,
          },
          reviewBody: r.text,
          ...(product
            ? {
                itemReviewed: {
                  '@type': 'Product',
                  name: product.name,
                  url: `${BRAND.url}/productos/${product.slug}`,
                },
              }
            : {}),
        };
      }),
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
          <span className="font-semibold text-gray-900">Opiniones</span>
        </nav>

        <Reveal className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sport-green/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-sport-greenText">
            <BadgeCheck size={13} /> Transparencia
          </span>
          <h1 className="mt-4 font-display text-4xl uppercase tracking-wide sm:text-5xl">
            Opiniones <span className="text-sport-greenText">reales</span>
          </h1>
          <div className="mt-6 rounded-2xl border-l-4 border-sport-green bg-sport-card p-5">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-sport-greenText">
              Respuesta rápida
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-gray-700">
              NutriFit tiene dos fuentes de opiniones comprobables: las reseñas de Google Maps,
              verificadas por Google, y las reseñas que publicamos en cada ficha de producto
              después de revisar el pedido. No compramos reseñas y nadie puede marcar su propia
              opinión como «compra verificada».
            </p>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <a
            href={BRAND.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-4 rounded-2xl border border-sport-border/50 bg-sport-card p-5 transition-colors hover:border-sport-green/40"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sport-surface text-sport-greenText">
              <Star size={20} />
            </span>
            <span>
              <span className="block font-display text-lg uppercase tracking-wide">
                Reseñas en Google Maps
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-gray-500">
                La fuente más independiente. Puedes leer la nota actual y las opiniones de otros
                clientes directamente en Google.
              </span>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-sport-greenText">
                Ver reseñas en Google <ExternalLink size={12} />
              </span>
            </span>
          </a>

          <Link
            href="/productos"
            className="group flex items-start gap-4 rounded-2xl border border-sport-border/50 bg-sport-card p-5 transition-colors hover:border-sport-green/40"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sport-surface text-sport-greenText">
              <ShieldCheck size={20} />
            </span>
            <span>
              <span className="block font-display text-lg uppercase tracking-wide">
                Reseñas por producto
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-gray-500">
                Cada ficha tiene su propio formulario. Las opiniones se publican con fecha y,
                cuando corresponde, con el sello de compra verificada.
              </span>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-sport-greenText">
                Explorar productos <ArrowRight size={12} />
              </span>
            </span>
          </Link>
        </div>
      </section>

      <section className="border-y border-sport-border bg-sport-surface py-12">
        <div className="container-px">
          <h2 className="font-display text-2xl uppercase tracking-wide sm:text-3xl">
            Reseñas publicadas en el sitio
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-500">
            {count > 0 && average !== null
              ? `${count} ${count === 1 ? 'reseña publicada' : 'reseñas publicadas'} · promedio ${average.toFixed(1)} de 5, calculado con las opiniones reales guardadas en nuestro sistema.`
              : 'Todavía no hay reseñas publicadas en el sitio. Puedes leer las opiniones en Google Maps o ser la primera persona en opinar sobre un producto.'}
          </p>

          {reviews.length > 0 ? (
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((r) => {
                const product = productBySlug.get(r.productSlug);
                return (
                  <article
                    key={r.id}
                    className="flex h-full flex-col rounded-2xl border border-sport-border/50 bg-sport-card p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Stars rating={r.rating} />
                      {r.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sport-green/15 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-sport-greenText">
                          <BadgeCheck size={11} /> Compra verificada
                        </span>
                      )}
                    </div>
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-gray-700">“{r.text}”</p>
                    <p className="mt-4 text-xs font-bold text-gray-900">{r.name}</p>
                    <p className="text-[11px] text-gray-600">{formatDate(r.createdAt)}</p>
                    {product && (
                      <Link
                        href={`/productos/${product.slug}`}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-sport-greenText transition-all hover:gap-2"
                      >
                        {product.name} <ArrowRight size={12} />
                      </Link>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-sport-border bg-sport-card p-8 text-center">
              <MessageCircle size={28} className="mx-auto text-sport-greenText" />
              <p className="mt-3 font-bold">Sé la primera persona en opinar</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
                Compra un producto, recíbelo en tu estación de Metro o en tu casa y cuéntanos cómo
                fue. Tu opinión ayudará a otras personas a decidir.
              </p>
              <Link
                href="/productos"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-sport-green px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-sport-greenLight"
              >
                Ver catálogo <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="container-px py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-display text-2xl uppercase tracking-wide sm:text-3xl">
              Cómo dejar tu opinión
            </h2>
            <ol className="mt-6 space-y-5">
              {[
                ['1', 'Recibe tu pedido', 'Te lo llevamos a una estación de Metro de Santiago o a tu domicilio, coordinado por WhatsApp.'],
                ['2', 'Cuéntanos tu experiencia', 'Responde por WhatsApp o usa el formulario de reseñas en la ficha del producto que compraste.'],
                ['3', 'Elige dónde publicarla', 'En Google Maps (verificación de Google) o en nuestro sitio, con fecha y sello de compra verificada cuando corresponda.'],
              ].map(([n, title, text]) => (
                <li key={n} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sport-green text-sm font-extrabold text-ink">
                    {n}
                  </span>
                  <span>
                    <span className="block font-bold">{title}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-gray-500">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-sport-green px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-sport-greenLight"
            >
              <MessageCircle size={16} /> Dejar mi opinión por WhatsApp
            </a>
          </Reveal>

          <Reveal delay={80}>
            <div className="rounded-3xl border border-sport-border/50 bg-sport-card p-6 sm:p-8">
              <h2 className="font-display text-xl uppercase tracking-wide">
                Nuestro compromiso con tus opiniones
              </h2>
              <ul className="mt-5 space-y-4">
                {[
                  'No compramos reseñas ni pedimos que escriban algo positivo.',
                  'El sello de compra verificada lo aplicamos nosotros tras revisar el pedido; el cliente no puede activarlo.',
                  'Publicamos opiniones críticas sin editarlas, siempre que respeten las normas básicas.',
                  'Si hay un problema con el producto, la garantía es de 10 días para artículos sin abrir y con sello intacto.',
                ].map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed text-gray-600">
                    <ShieldCheck size={16} className="mt-0.5 shrink-0 text-sport-greenText" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/legal"
                className="mt-6 inline-flex items-center gap-1 text-xs font-bold text-sport-greenText"
              >
                Ver políticas de garantía y devolución <ArrowRight size={12} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-sport-border bg-sport-surface py-12 sm:py-16">
        <div className="container-px max-w-3xl">
          <h2 className="font-display text-2xl uppercase tracking-wide sm:text-3xl">
            Preguntas frecuentes sobre las opiniones
          </h2>
          <div className="mt-6 divide-y divide-sport-border rounded-2xl border border-sport-border/50 bg-sport-card px-5">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-gray-900 marker:hidden">
                  {q}
                  <span className="shrink-0 text-sport-greenText transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-gray-600">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-xs leading-relaxed text-gray-600">
            ¿Compraste recientemente?{' '}
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="font-bold text-sport-greenText">
              Cuéntanos cómo te fue
            </a>
            . También puedes escribirnos al {BRAND.whatsapp}.
          </p>
        </div>
      </section>
    </div>
  );
}
