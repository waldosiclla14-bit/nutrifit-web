import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  MessageCircle,
} from 'lucide-react';
import { BLOG_POSTS, getPost } from '@/data/blog';
import { BRAND, PRODUCTS } from '@/data/seed';
import { formatPrice } from '@/lib/utils';

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const url = `${BRAND.url}/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.keywords,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: `${post.title} | ${BRAND.name}`,
      description: post.excerpt,
      url,
      siteName: BRAND.name,
      locale: 'es_CL',
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [BRAND.name],
      tags: post.keywords,
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${post.title} | ${BRAND.name}`,
      description: post.excerpt,
      images: ['/opengraph-image'],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const recommended = (post.products ?? [])
    .map((productSlug) => PRODUCTS.find((p) => p.slug === productSlug))
    .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));

  const related = (post.related ?? [])
    .map((relatedSlug) => getPost(relatedSlug))
    .filter((p): p is (typeof BLOG_POSTS)[number] => Boolean(p));

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    ...(post.summary ? { abstract: post.summary } : {}),
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    inLanguage: 'es-CL',
    mainEntityOfPage: `${BRAND.url}/blog/${post.slug}`,
    image: `${BRAND.url}/opengraph-image`,
    ...(post.keywords ? { keywords: post.keywords.join(', ') } : {}),
    author: {
      '@type': 'Organization',
      '@id': `${BRAND.url}/#organization`,
      name: BRAND.name,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${BRAND.url}/#organization`,
      name: BRAND.name,
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: BRAND.url },
      { '@type': 'ListItem', position: 2, name: 'Blog y guías', item: `${BRAND.url}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title },
    ],
  };

  return (
    <article className="container-px py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Link
        href="/blog"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-sport-orangeText underline underline-offset-4"
      >
        <ArrowLeft size={14} /> Volver a guías
      </Link>

      <div className="mx-auto max-w-2xl">
        <span className="rounded-full bg-sport-surface px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-sport-textMuted">
          {post.category}
        </span>
        <h1 className="mt-4 font-display text-3xl uppercase leading-tight sm:text-4xl">
          {post.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-sport-textMuted">
          <span className="flex items-center gap-1.5">
            <Clock size={13} /> {post.readTime} de lectura
          </span>
          <span className="text-sport-textMuted">·</span>
          <span className="flex items-center gap-1.5">
            <CalendarDays size={13} />
            Actualizado{' '}
            {new Date(post.updated ?? post.date).toLocaleDateString('es-CL', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </span>
        </div>

        {post.summary && (
          <div className="mt-6 rounded-2xl border border-sport-green/30 bg-sport-green/10 p-5">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-sport-greenText">
              Respuesta rápida
            </p>
            <p className="mt-2 text-sm leading-relaxed text-sport-text">{post.summary}</p>
          </div>
        )}

        <div className="mt-8 space-y-6">
          {post.blocks.map((block, i) => {
            if (block.type === 'h2')
              return (
                <h2 key={i} className="pt-2 font-display text-xl uppercase tracking-wide">
                  {block.text}
                </h2>
              );
            if (block.type === 'ul')
              return (
                <ul key={i} className="space-y-2">
                  {block.items.map((item, j) => (
                    <li key={j} className="flex gap-2.5 text-sm leading-relaxed text-sport-text">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accentDeep" />
                      {item}
                    </li>
                  ))}
                </ul>
              );
            if (block.type === 'table')
              return (
                <div key={i} className="overflow-x-auto rounded-2xl border border-sport-border">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-sport-surface">
                      <tr>
                        {block.head.map((cell) => (
                          <th key={cell} className="px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-sport-textMuted">
                            {cell}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, r) => (
                        <tr key={r} className="border-t border-sport-border/60">
                          {row.map((cell, c) => (
                            <td key={c} className="px-4 py-3 text-sport-text">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            return (
              <p key={i} className="text-sm leading-relaxed text-sport-text">
                {block.text}
              </p>
            );
          })}
        </div>

        {post.faq && post.faq.length > 0 && (
          <section className="mt-10" aria-labelledby="faq-guia">
            <h2 id="faq-guia" className="font-display text-xl uppercase tracking-wide">
              Preguntas frecuentes
            </h2>
            <div className="mt-4 space-y-3">
              {post.faq.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border border-sport-border/60 bg-sport-card p-5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-gray-900 [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sport-bg text-gray-500 transition-transform duration-300 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-sport-textMuted">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {recommended.length > 0 && (
          <section className="mt-10" aria-labelledby="productos-guia">
            <h2 id="productos-guia" className="font-display text-xl uppercase tracking-wide">
              Productos de esta guía
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {recommended.map((product) => (
                <Link
                  key={product.id}
                  href={`/productos/${product.slug}`}
                  className="group flex items-center gap-3 rounded-2xl border border-sport-border/60 bg-sport-card p-3 transition-all hover:-translate-y-0.5 hover:border-sport-green/50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="h-16 w-16 shrink-0 rounded-xl bg-white object-contain"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-sport-textMuted">
                      {product.brand}
                    </p>
                    <p className="line-clamp-2 text-sm font-bold leading-snug text-gray-900 group-hover:text-sport-greenText">
                      {product.name}
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-sport-greenText">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            <Link
              href="/productos"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-sport-orangeText underline underline-offset-4"
            >
              Ver catálogo completo <ArrowRight size={14} />
            </Link>
          </section>
        )}

        <div className="mt-10 flex items-start gap-3 rounded-2xl border border-sport-border/60 bg-sport-surface p-5">
          <BadgeCheck size={22} className="mt-0.5 shrink-0 text-sport-greenText" />
          <div>
            <p className="text-sm font-bold text-gray-900">Contenido del equipo NutriFit</p>
            <p className="mt-1 text-xs leading-relaxed text-sport-textMuted">
              Tienda especializada en suplementos originales en Chile. Esta guía es educativa y
              no reemplaza la evaluación de un profesional de la salud o nutricionista.
            </p>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-10" aria-labelledby="relacionados">
            <h2 id="relacionados" className="font-display text-xl uppercase tracking-wide">
              Sigue leyendo
            </h2>
            <ul className="mt-4 space-y-2">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/blog/${item.slug}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-sport-border/60 bg-sport-card px-4 py-3 text-sm font-semibold text-gray-900 transition-colors hover:border-sport-green/40 hover:text-sport-greenText"
                  >
                    {item.title}
                    <ArrowRight size={14} className="shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-10 rounded-3xl bg-ink p-6 text-center text-paper">
          <CheckCircle2 size={26} className="mx-auto text-sport-green" />
          <p className="mt-2 font-display text-xl uppercase tracking-wide">
            Recibe tu pedido en Metro o a domicilio
          </p>
          <p className="mt-1 text-sm text-paper/70">
            Productos originales con sello de garantía. Coordinamos por WhatsApp en 24–48 h.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link
              href="/productos"
              className="rounded-full bg-sport-green px-5 py-2.5 text-sm font-extrabold text-ink"
            >
              Ver catálogo
            </Link>
            <a
              href={`https://wa.me/${BRAND.whatsappDigits}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-paper/30 px-5 py-2.5 text-sm font-extrabold text-paper"
            >
              <MessageCircle size={15} /> WhatsApp
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
