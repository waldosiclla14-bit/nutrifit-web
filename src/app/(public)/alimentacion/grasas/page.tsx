import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Grasas | NutriFit',
  description:
    'Qué son las grasas, tipos, función hormonal y fuentes saludables. Contenido educativo con revisión humana.',
  alternates: { canonical: `${SITE_URL}/alimentacion/grasas` },
};

export default function GrasasPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Alimentación', href: '/alimentacion' },
        { label: 'Grasas', href: '/alimentacion/grasas' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Grasas
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">¿Qué son?</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Las grasas son necesarias para la producción hormonal, la absorción de
          vitaminas liposolubles y como fuente de energía de reserva.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Tipos</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Insaturadas: aceite de oliva, aguacate, frutos secos, pescado</li>
          <li>Saturadas: carnes grasas, lácteos enteros, aceites tropicales</li>
          <li>Trans: evitar; presentes en algunos productos ultraprocesados</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Recomendación general</h3>
        <p className="text-sm text-muted-foreground">
          Prioriza fuentes insaturadas y limita grasas trans industriales.
        </p>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        Información educativa. No reemplaza la asesoría de un profesional de la nutrición.
      </p>
    </section>
  );
}
