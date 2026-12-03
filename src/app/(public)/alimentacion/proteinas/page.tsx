import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Proteínas | NutriFit',
  description:
    'Qué son las proteínas, cuántas necesitas, fuentes alimentarias y suplementación. Contenido educativo con revisión humana.',
  alternates: { canonical: `${SITE_URL}/alimentacion/proteinas` },
};

export default function ProteinasPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Alimentación', href: '/alimentacion' },
        { label: 'Proteínas', href: '/alimentacion/proteinas' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Proteínas
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">¿Qué son?</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Las proteínas son macronutrientes compuestos por aminoácidos, esenciales
          para la construcción y reparación de tejidos, incluida la masa muscular.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Fuentes alimentarias</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Carnes, pescados, huevos y lácteos</li>
          <li>Legumbres, soya y derivados</li>
          <li>Frutos secos y semillas</li>
          <li>Suplementos proteicos (whey, caseína, vegetales)</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Recomendación general</h3>
        <p className="text-sm text-muted-foreground">
          Las necesidades varían según edad, peso, actividad física y objetivo.
          Consulta con un profesional para una recomendación personalizada.
        </p>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        Información educativa. No reemplaza la asesoría de un profesional de la nutrición.
      </p>
    </section>
  );
}
