import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs, MedicalDisclaimer, EvidenceTable, SourceList } from '@/components/content';
import { SITE_URL } from '@/lib/site';

type Guide = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  sections: Array<{ heading: string; content: string }>;
  evidence?: Array<{ tipo: string; nivel: 'Fuerte' | 'Moderada' | 'Limitada' | 'Preliminar' | 'Insuficiente'; descripcion: string }>;
  sources: Array<{ title: string; institution?: string; url: string; doi?: string; pmid?: string; type?: string }>;
  status: 'draft' | 'published';
  updatedAt: string;
};

const GUIDES: Guide[] = [
  {
    slug: 'creatina-mito-vs-evidencia',
    title: 'Creatina: mito vs evidencia',
    category: 'Suplementos',
    summary:
      'Qué dice la evidencia científica sobre la creatina monohidratada y qué afirmaciones son mitos.',
    sections: [
      {
        heading: 'Qué es la creatina',
        content:
          'Compuesto que se produce naturalmente en el cuerpo y se encuentra en carne y pescado. Ayuda a regenerar ATP durante esfuerzos de alta intensidad y corta duración.',
      },
      {
        heading: 'Evidencia en humanos',
        content:
          'Es uno de los suplementos con más evidencia en humanos para mejorar el rendimiento en esfuerzos repetidos de alta intensidad y apoyar el ganado de masa muscular con entrenamiento de fuerza.',
      },
      {
        heading: 'Mitos comunes',
        content:
          'No es un esteroide, no daña los riñones en personas sanas (según evidencia disponible) y no produce resultados sin entrenamiento.',
      },
    ],
    evidence: [
      { tipo: 'Revisión sistemática y metaanálisis', nivel: 'Fuerte', descripcion: 'La creatina monohidratada mejora el rendimiento en esfuerzos de alta intensidad y corta duración.' },
      { tipo: 'Estudios en humanos a largo plazo', nivel: 'Moderada', descripcion: 'No se encontraron efectos adversos en riñones sanos con uso a dosis recomendadas.' },
    ],
    sources: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'etiquetas-nutricionales-paso-a-paso',
    title: 'Leer etiquetas nutricionales paso a paso',
    category: 'Alimentación',
    summary:
      'Cómo leer y entender la etiqueta de alimentos y suplementos en Chile: porciones, calorías, nutrientes y %VD.',
    sections: [
      {
        heading: 'Tamaño de la porción',
        content:
          'Todo el resto de la etiqueta se basa en esa porción. Si comes el doble, duplica todos los valores.',
      },
      {
        heading: 'Calorías y nutrientes',
        content:
          'Revisa calorías, proteínas, carbohidratos, grasas, fibra y sodio por porción.',
      },
      {
        heading: 'Ingredientes y alérgenos',
        content:
          'Los ingredientes van en orden de cantidad. Los alérgenos deben declararse claramente.',
      },
    ],
    evidence: [],
    sources: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'comparativa-whey-vs-vegetal',
    title: 'Whey vs proteína vegetal: comparativa',
    category: 'Suplementos',
    summary:
      'Diferencias entre proteína de suero de leche y proteína vegetal: origen, perfil de aminoácidos, digestibilidad y uso.',
    sections: [
      {
        heading: 'Origen y composición',
        content:
          'La whey proviene del suero de leche. Las vegetales pueden ser de soya, arveja, arroz u otras fuentes vegetales.',
      },
      {
        heading: 'Digestibilidad y alérgenos',
        content:
          'La whey contiene lactosa (excepto la aislada). Las vegetales son libres de lactosa pero pueden tener perfiles de aminoácidos distintos.',
      },
      {
        heading: 'Cuál elegir',
        content:
          'Depende de tus preferencias, tolerancias y presupuesto. Ambas pueden cubrir tus requerimientos de proteína.',
      },
    ],
    evidence: [
      { tipo: 'Consenso general de nutrición deportiva', nivel: 'Moderada', descripcion: 'Cumplir con el requerimiento diario de proteína es más importante que la fuente específica.' },
    ],
    sources: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'como-elegir-proteina',
    title: 'Cómo elegir una proteína',
    category: 'Suplementos',
    summary:
      'Qué observar al elegir un suplemento de proteína: tipo, cantidad por porción, alérgenos y registro del ISP.',
    sections: [
      {
        heading: 'Tipos de proteína',
        content:
          'Las más comunes son whey (suero de leche), caseína y proteínas vegetales (soya, arveja, arroz). Cada una tiene diferente velocidad de absorción y perfil de aminoácidos.',
      },
      {
        heading: 'Qué revisar en la etiqueta',
        content:
          'Cantidad de proteína por porción, presencia de azúcares añadidos, alérgenos declarados y sello de garantía del producto.',
      },
      {
        heading: 'Registro del ISP',
        content:
          'En Chile, los suplementos alimenticios deben cumplir con la normativa del ISP. Revisa el registro cuando corresponda antes de comprar.',
      },
    ],
    evidence: [
      { tipo: 'Consenso general de nutrición deportiva', nivel: 'Moderada', descripcion: 'Las proteínas son necesarias para la reparación y construcción de tejido muscular.' },
    ],
    sources: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) return {};

  return {
    title: `${guide.title} | NutriFit`,
    description: guide.summary,
    alternates: { canonical: `${SITE_URL}/guias/${slug}` },
    openGraph: {
      title: `${guide.title} | NutriFit`,
      description: guide.summary,
      url: `${SITE_URL}/guias/${slug}`,
      type: 'article',
    },
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);

  if (!guide) {
    notFound();
  }

  const isDraft = guide.status !== 'published';

  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Guías', href: '/guias' },
        { label: guide.title, href: `/guias/${slug}` },
      ]} />

      <div className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
            {guide.title}
          </h1>
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium border ${
              isDraft
                ? 'bg-amber-100 text-amber-800 border-amber-200'
                : 'bg-green-100 text-green-800 border-green-200'
            }`}
          >
            {isDraft ? 'Borrador' : 'Publicado'}
          </span>
        </div>
      </div>

      {isDraft && (
        <div className="mb-6 rounded-md bg-amber-50 p-4 border border-amber-100">
          <p className="text-sm text-amber-800">
            Esta guía es un borrador estructural. El contenido no ha sido
            revisado ni verificado. No usar como referencia científica ni médica.
          </p>
        </div>
      )}

      <p className="text-muted-foreground text-sm mb-6">
        {guide.summary}
      </p>

      <MedicalDisclaimer variant="detail" />

      <div className="space-y-8">
        {guide.sections.map((section) => (
          <div key={section.heading} className="rounded-xl border border-line bg-paper p-6">
            <h2 className="text-lg font-bold text-ink mb-3">{section.heading}</h2>
            <p className="text-sm text-muted-foreground">{section.content}</p>
          </div>
        ))}
      </div>

      {guide.evidence && guide.evidence.length > 0 && (
        <div className="mt-12">
          <EvidenceTable rows={guide.evidence} />
        </div>
      )}

      <div className="mt-12">
        <SourceList sources={guide.sources} />
      </div>

      <div className="mt-12 pt-8 border-t border-line text-xs text-muted-foreground">
        Actualizado: {new Date(guide.updatedAt).toLocaleDateString('es-CL')}
      </div>
    </section>
  );
}
