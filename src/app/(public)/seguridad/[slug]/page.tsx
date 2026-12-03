import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs, MedicalDisclaimer, SourceList } from '@/components/content';
import { SITE_URL } from '@/lib/site';

type SecurityPage = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  sections: Array<{ heading: string; content: string }>;
  sources: Array<{ title: string; institution?: string; url: string; doi?: string; pmid?: string; type?: string }>;
  status: 'draft' | 'published';
  updatedAt: string;
};

const SECURITY_PAGES: SecurityPage[] = [
  {
    slug: 'diferencia-alimento-suplemento',
    title: 'Alimento vs suplemento alimenticio',
    category: 'Regulación',
    summary:
      'Diferencias legales entre un alimento, un suplemento alimenticio y un medicamento en Chile.',
    sections: [
      {
        heading: '¿Qué es un alimento?',
        content:
          'Producto destinado a la alimentación normal de las personas, que aporta nutrientes y energía como parte de la dieta habitual.',
      },
      {
        heading: '¿Qué es un suplemento alimenticio?',
        content:
          'Producto destinado a complementar la dieta normal, con una o más sustancias nutrientes o bioactivas. No es un medicamento y no puede afirmar que cura, previene o trata enfermedades.',
      },
      {
        heading: '¿Qué es un medicamento herbario tradicional?',
        content:
          'Producto a base de plantas con uso tradicional documentado, regulado por el ISP como medicamento, no como suplemento.',
      },
    ],
    sources: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'registro-isp',
    title: 'Registro del ISP y sello de garantía',
    category: 'Regulación',
    summary:
      'Qué observar en el registro del ISP y el sello de garantía antes de comprar un suplemento en Chile.',
    sections: [
      {
        heading: 'Registro del ISP',
        content:
          'Algunos suplementos requieren registro o notificación ante el ISP (Instituto de Salud Pública). Revisa que el producto cuente con los registros correspondientes cuando aplique.',
      },
      {
        heading: 'Sello de garantía',
        content:
          'Cada envase debe llevar sello de garantía, lote y fecha de vencimiento visibles. Revisa que el precinto esté intacto antes de pagar.',
      },
      {
        heading: 'Etiquetado en español',
        content:
          'La información debe estar en español, incluyendo ingredientes, alérgenos, modo de uso y advertencias.',
      },
    ],
    sources: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'claims-no-permitidos',
    title: 'Claims no permitidos en suplementos',
    category: 'Regulación',
    summary:
      'Qué afirmaciones NO puede hacer un suplemento alimenticio en Chile sin estar regulado como medicamento.',
    sections: [
      {
        heading: 'No afirmar cura o tratamiento',
        content:
          'Un suplemento no puede afirmar que cura, previene, trata o alivia una enfermedad. Eso es exclusivo de medicamentos regulados.',
      },
      {
        heading: 'No afirmar resultados garantizados',
        content:
          'Afirmaciones como "pierde 5 kg en una semana" o "aumenta masa muscular garantizado" no están respaldadas como claim de suplemento.',
      },
      {
        heading: 'Qué sí puede decir',
        content:
          'Puede describir su composición, su función nutricional general y su uso como complemento de la dieta, siempre con evidencia disponible.',
      },
    ],
    sources: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
  {
    slug: 'interacciones-y-precauciones',
    title: 'Interacciones y precauciones comunes',
    category: 'Seguridad',
    summary:
      'Precauciones al usar suplementos: embarazo, lactancia, medicamentos y condiciones de salud previas.',
    sections: [
      {
        heading: 'Embarazo y lactancia',
        content:
          'Muchos suplementos no han sido evaluados en embarazadas o lactantes. Consulta con un profesional antes de usarlos.',
      },
      {
        heading: 'Interacciones con medicamentos',
        content:
          'Algunos ingredientes pueden interferir con la absorción o efecto de medicamentos. Revisa con tu médico o farmacéutico.',
      },
      {
        heading: 'Condiciones de salud previas',
        content:
          'Personas con enfermedad renal, hepática, cardiovascular o diabetes deben tener especial precaución y supervisión médica.',
      },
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
  const page = SECURITY_PAGES.find((p) => p.slug === slug);
  if (!page) return {};

  return {
    title: `${page.title} | NutriFit`,
    description: page.summary,
    alternates: { canonical: `${SITE_URL}/seguridad/${slug}` },
    openGraph: {
      title: `${page.title} | NutriFit`,
      description: page.summary,
      url: `${SITE_URL}/seguridad/${slug}`,
      type: 'article',
    },
  };
}

export default async function SecurityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = SECURITY_PAGES.find((p) => p.slug === slug);

  if (!page) {
    notFound();
  }

  const isDraft = page.status !== 'published';

  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Seguridad', href: '/seguridad' },
        { label: page.title, href: `/seguridad/${slug}` },
      ]} />

      <div className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
            {page.title}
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
            Esta página es un borrador estructural. El contenido no ha sido
            revisado regulatoria ni científicamente.
          </p>
        </div>
      )}

      <p className="text-muted-foreground text-sm mb-6">
        {page.summary}
      </p>

      <MedicalDisclaimer variant="detail" />

      <div className="space-y-8">
        {page.sections.map((section) => (
          <div key={section.heading} className="rounded-xl border border-line bg-paper p-6">
            <h2 className="text-lg font-bold text-ink mb-3">{section.heading}</h2>
            <p className="text-sm text-muted-foreground">{section.content}</p>
          </div>
        ))}
      </div>

      <div className="mt-12">
        <SourceList sources={page.sources} />
      </div>

      <div className="mt-12 pt-8 border-t border-line text-xs text-muted-foreground">
        Actualizado: {new Date(page.updatedAt).toLocaleDateString('es-CL')}
      </div>
    </section>
  );
}
