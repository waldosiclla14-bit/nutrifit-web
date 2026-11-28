import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { BRAND, GOALS, PRODUCTS } from '@/data/seed';
import ProductCard from '@/components/product/ProductCard';
import Reveal from '@/components/ui/Reveal';

/**
 * Landing por objetivo. Cada objetivo es una consulta con intención real
 * ("suplementos para ganar masa muscular", "suplementos para fuerza",
 * "suplementos para energía") y antes solo existía como filtro del catálogo
 * (`/productos?goal=`), que canoniza a `/productos` y nunca podría posicionar.
 * Aquí tiene URL propia, contenido y enlaces internos.
 */

export const dynamicParams = false;

const GOAL_COPY: Record<
  string,
  { title: string; description: string; intro: string; picks: string }
> = {
  'ganancia-muscular': {
    title: 'Suplementos para ganar masa muscular',
    description:
      'Whey protein y creatina para ganar masa muscular en Chile. Productos originales con entrega en Metro de Santiago o a domicilio.',
    intro:
      'Para ganar masa muscular necesitas un superávit calórico, entrenamiento de fuerza y suficiente proteína al día. Los suplementos ayudan a cubrir esos requerimientos cuando la comida no alcanza.',
    picks: 'Whey para la proteína diaria y creatina para más fuerza y volumen de entrenamiento.',
  },
  rendimiento: {
    title: 'Suplementos para rendimiento deportivo',
    description:
      'Creatina, citrulina y óxido nítrico para rendir más en cada entrenamiento. Compra originales con entrega en Metro o a domicilio.',
    intro:
      'El rendimiento deportivo mejora con constancia, descanso y una suplementación bien elegida. La creatina y los pre-entrenos con citrulina son las opciones con más evidencia para esfuerzos intensos.',
    picks: 'Creatina monohidratada y un booster de óxido nítrico o L-citrulina.',
  },
  fuerza: {
    title: 'Suplementos para ganar fuerza',
    description:
      'Creatina monohidratada y suplementos para fuerza máxima. Productos originales con sello de garantía y entrega en Santiago.',
    intro:
      'La fuerza se construye con entrenamiento progresivo y buena recuperación. La creatina monohidratada es el suplemento con más respaldo para mejorar fuerza y potencia en series cortas.',
    picks: 'Creatina monohidratada 5 g al día, sola o acompañada de whey para recuperación.',
  },
  salud: {
    title: 'Suplementos para la salud y el bienestar',
    description:
      'Omega 3, magnesio, zinc y adaptógenos para tu salud diaria. Suplementos originales con entrega en Metro de Santiago.',
    intro:
      'La salud diaria depende de una alimentación variada. Omega 3, magnesio y adaptógenos son complementos útiles cuando la dieta no cubre ciertos nutrientes.',
    picks: 'Omega 3 para grasa saludable y ZMA o magnesio para recuperación y descanso.',
  },
  bienestar: {
    title: 'Suplementos de bienestar',
    description:
      'Omega 3, ashwagandha y adaptógenos para bienestar general. Compra originales con entrega en Metro de Santiago o a domicilio.',
    intro:
      'El bienestar general combina descanso, alimentación y manejo del estrés. Los adaptógenos y el Omega 3 son complementos habituales para acompañar ese objetivo.',
    picks: 'Omega 3, ashwagandha y un multivitamínico según tu etapa.',
  },
  'control-peso': {
    title: 'Suplementos para control de peso',
    description:
      'Proteínas, L-carnitina y apoyo al metabolismo para control de peso. Suplementos originales con entrega en Santiago.',
    intro:
      'El control de peso depende del balance calórico y la actividad física. La proteína ayuda a mantener la saciedad y preservar músculo en déficit; otros complementos solo acompañan.',
    picks: 'Proteína para saciedad y L-carnitina como apoyo al metabolismo.',
  },
  vegano: {
    title: 'Suplementos veganos y proteína vegetal',
    description:
      'Proteína vegana de soya y arveja, Omega 3 vegetal y suplementos sin ingredientes de origen animal. Entrega en Metro o a domicilio.',
    intro:
      'Una dieta vegana bien planificada puede cubrir casi todo, pero la proteína y el Omega 3 son los puntos que más cuesta completar. Las proteínas vegetales combinadas resuelven el perfil de aminoácidos.',
    picks: 'Proteína vegana de soya + arveja y Omega 3 de origen vegetal.',
  },
  energia: {
    title: 'Suplementos para tener más energía',
    description:
      'Shilajit, adaptógenos y suplementos para energía diaria y entrenamiento. Productos originales con entrega en Santiago.',
    intro:
      'La energía sostenida viene del descanso, la alimentación y el entrenamiento. Cuando esos pilares están bien, algunos adaptógenos pueden acompañar la vitalidad diaria.',
    picks: 'Shilajit y ashwagandha como apoyo a la energía y el manejo del estrés.',
  },
};

export function generateStaticParams() {
  return Object.keys(GOALS).map((goal) => ({ goal }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ goal: string }>;
}): Promise<Metadata> {
  const { goal } = await params;
  const label = GOALS[goal];
  const copy = GOAL_COPY[goal];
  if (!label || !copy) return {};
  const url = `${BRAND.url}/productos/objetivo/${goal}`;
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical: `/productos/objetivo/${goal}` },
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

export default async function GoalPage({ params }: { params: Promise<{ goal: string }> }) {
  const { goal } = await params;
  const label = GOALS[goal];
  const copy = GOAL_COPY[goal];
  if (!label || !copy) notFound();

  const items = PRODUCTS.filter((p) => p.goal.includes(goal));
  if (items.length === 0) notFound();

  const others = Object.entries(GOALS).filter(([key]) => key !== goal);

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
            name: label,
            item: `${BRAND.url}/productos/objetivo/${goal}`,
          },
        ],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${BRAND.url}/productos/objetivo/${goal}`,
        name: copy.title,
        description: copy.description,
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
          <span className="font-semibold text-gray-900">{label}</span>
        </nav>

        <Reveal className="max-w-2xl">
          <h1 className="font-display text-4xl uppercase tracking-wide sm:text-5xl">{label}</h1>
          <p className="mt-4 text-base leading-relaxed text-gray-500">{copy.intro}</p>
          <p className="mt-3 text-sm leading-relaxed text-gray-500">{copy.picks}</p>
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-12 border-t border-sport-border pt-8">
          <h2 className="font-display text-xl uppercase tracking-wide text-gray-900">
            Otros objetivos
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map(([key, otherLabel]) => (
              <li key={key}>
                <Link
                  href={`/productos/objetivo/${key}`}
                  className="inline-flex items-center gap-1 rounded-full border border-sport-border bg-sport-card px-4 py-2 text-[13px] font-bold text-gray-900 transition-colors hover:border-sport-green/40 hover:text-sport-greenText"
                >
                  {otherLabel}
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
