import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Alimentación Deportiva | NutriFit',
  description:
    'Alimentación antes y después de entrenar, hidratación deportiva y recuperación. Evidencia, recomendaciones generales y claims comerciales diferenciados.',
  alternates: { canonical: `${SITE_URL}/alimentacion/alimentacion-deportiva` },
};

export default function AlimentacionDeportivaPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Alimentación', href: '/alimentacion' },
        { label: 'Alimentación deportiva', href: '/alimentacion/alimentacion-deportiva' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Alimentación Deportiva
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Antes de entrenar</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Prioriza carbohidratos para energía y proteínas moderadas. Evita grasas
          y fibra en exceso cerca del entrenamiento para evitar molestias digestivas.
        </p>

        <h2 className="text-lg font-bold text-ink mt-8 mb-4">Después de entrenar</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Combina proteínas para reparación muscular y carbohidratos para reponer
          glucógeno, junto con hidratación adecuada.
        </p>

        <h2 className="text-lg font-bold text-ink mt-8 mb-4">Evidencia vs claims comerciales</h2>
        <p className="text-sm text-muted-foreground mb-4">
          No todo lo que se vende como "suplemento deportivo" tiene evidencia
          sólida en humanos. Revisa el nivel de evidencia antes de comprar.
        </p>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        Información educativa. No es una dieta personalizada ni prescripción clínica.
      </p>
    </section>
  );
}
