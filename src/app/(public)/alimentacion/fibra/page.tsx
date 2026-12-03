import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Fibra | NutriFit',
  description:
    'Qué es la fibra dietética, tipos, función digestiva y fuentes alimentarias. Contenido educativo con revisión humana.',
  alternates: { canonical: `${SITE_URL}/alimentacion/fibra` },
};

export default function FibraPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Alimentación', href: '/alimentacion' },
        { label: 'Fibra', href: '/alimentacion/fibra' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Fibra
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">¿Qué es?</h2>
        <p className="text-sm text-muted-foreground mb-4">
          La fibra es la parte de los alimentos vegetales que el organismo no
          digiere completamente. Contribuye a la salud digestiva y la saciedad.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Tipos</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Soluble: avena, legumbres, manzana, cítricos</li>
          <li>Insoluble: trigo integral, nueces, verduras, harina integral</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Recomendación general</h3>
        <p className="text-sm text-muted-foreground">
          Incluye variedad de vegetales, frutas, legumbres y granos integrales.
        </p>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        Información educativa. No reemplaza la asesoría de un profesional de la nutrición.
      </p>
    </section>
  );
}
