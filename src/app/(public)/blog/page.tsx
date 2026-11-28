import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '@/data/blog';
import { BRAND } from '@/data/seed';
import BlogCard from '@/components/blog/BlogCard';
import Reveal from '@/components/ui/Reveal';

export const metadata: Metadata = {
  title: 'Guías y respuestas sobre suplementos en Chile',
  description:
    'Resolvemos las dudas más buscadas sobre whey protein, creatina y suplementos: precios en Chile, cuánta proteína tomar, cómo saber si un producto es original y dónde comprar con entrega en Metro.',
  alternates: { canonical: '/blog' },
  keywords: [
    'guías de suplementos Chile',
    'cuánta proteína tomar',
    'precio whey protein Chile',
    'cómo saber si un suplemento es original',
  ],
};

const QUESTIONS = [
  { label: '¿Cuánto cuesta la whey protein en Chile?', href: '/blog/precio-whey-protein-chile-2026' },
  { label: '¿Cómo saber si un suplemento es original?', href: '/blog/como-saber-si-un-suplemento-es-original' },
  { label: '¿Cuánta proteína debo tomar al día?', href: '/blog/cuanta-proteina-tomar-al-dia' },
  { label: '¿Whey o creatina: cuál elegir?', href: '/blog/whey-o-creatina-cual-elegir' },
  { label: '¿Dónde comprar con entrega en Metro?', href: '/blog/donde-comprar-suplementos-santiago' },
];

export default function BlogPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${BRAND.url}/blog`,
    name: 'Guías y respuestas sobre suplementos',
    description:
      'Guías prácticas sobre proteínas, creatina y compra segura de suplementos en Chile.',
    inLanguage: 'es-CL',
    isPartOf: { '@id': `${BRAND.url}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: BLOG_POSTS.length,
      itemListElement: BLOG_POSTS.map((post, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: post.title,
        url: `${BRAND.url}/blog/${post.slug}`,
      })),
    },
  };

  return (
    <div className="container-px py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Reveal className="mb-8">
        <h1 className="section-title">
          Guías y respuestas con <span className="text-sport-orangeText">NutriFit</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-sport-textMuted">
          Respuestas directas a las dudas más buscadas sobre proteínas, creatina y compra segura
          de suplementos en Chile. Sin relleno: precios, dosis y cómo verificar que un producto
          sea original.
        </p>
      </Reveal>

      <Reveal className="mb-10">
        <div className="flex flex-wrap gap-2">
          {QUESTIONS.map((q) => (
            <Link
              key={q.href}
              href={q.href}
              className="inline-flex items-center gap-1 rounded-full border border-sport-border bg-sport-card px-4 py-2 text-[13px] font-bold text-gray-900 transition-colors hover:border-sport-green/40 hover:text-sport-greenText"
            >
              {q.label} <ArrowRight size={13} />
            </Link>
          ))}
        </div>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BLOG_POSTS.map((post, i) => (
          <Reveal key={post.slug} delay={i * 60}>
            <BlogCard post={post} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
