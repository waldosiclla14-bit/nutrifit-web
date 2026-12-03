import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Planificación de Comidas y Listas de Compras | NutriFit',
  description:
    'Menús semanales, organización de comidas y listas de compras con costes estimados en CLP. Herramientas educativas para organizar tu alimentación.',
  alternates: { canonical: `${SITE_URL}/planificacion` },
  openGraph: {
    title: 'Planificación de Comidas y Listas de Compras | NutriFit',
    description:
      'Menús semanales, organización de comidas y listas de compras con costes estimados en CLP.',
    url: `${SITE_URL}/planificacion`,
    siteName: 'NutriFit Chile',
    images: [{ url: `${SITE_URL}/opengraph-image`, alt: 'NutriFit planificación' }],
  },
};

export default function PlanificacionPage() {
  return (
    <section className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Planificación', href: '/planificacion' }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
          Planificación de Comidas
        </h1>
        <p className="mt-2 text-muted-foreground">
          Menús semanales, desayunos, almuerzos, cenas, preparación anticipada y
          listas de compras con costes estimados en CLP. No genera dietas
          clínicas automáticas ni garantiza pérdida de peso o ganancia muscular.
        </p>
      </div>

      <div className="rounded-xl border border-line bg-paper p-8 text-center">
        <p className="text-muted-foreground">
          Sección en desarrollo. Las funciones de planificación y listas de
          compras se activarán cuando estén listas para usar.
        </p>
      </div>
    </section>
  );
}
