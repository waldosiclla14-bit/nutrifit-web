import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Carbohidratos | NutriFit',
  description:
    'Qué son los carbohidratos, tipos, función energética y fuentes. Contenido educativo con revisión humana.',
  alternates: { canonical: `${SITE_URL}/alimentacion/carbohidratos` },
};

export default function CarbohidratosPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Alimentación', href: '/alimentacion' },
        { label: 'Carbohidratos', href: '/alimentacion/carbohidratos' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Carbohidratos
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">¿Qué son?</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Los carbohidratos son la principal fuente de energía del organismo,
          especialmente para el entrenamiento de alta intensidad y la función cerebral.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Tipos</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Complejos: avena, arroz, papa, legumbres, verduras</li>
          <li>Simples: frutas, miel, azúcares añadidos</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Recomendación general</h3>
        <p className="text-sm text-muted-foreground">
          La cantidad depende del nivel de actividad y el objetivo personal.
          Prioriza fuentes integrales y no procesadas.
        </p>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        Información educativa. No reemplaza la asesoría de un profesional de la nutrición.
      </p>
    </section>
  );
}
