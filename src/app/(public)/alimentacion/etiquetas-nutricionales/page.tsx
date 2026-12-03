import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Etiquetado Nutricional | NutriFit',
  description:
    'Cómo leer y entender las etiquetas nutricionales de alimentos y suplementos en Chile. Porciones, calorías, nutrientes y %VD.',
  alternates: { canonical: `${SITE_URL}/alimentacion/etiquetas-nutricionales` },
};

export default function EtiquetasNutricionalesPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Alimentación', href: '/alimentacion' },
        { label: 'Etiquetas nutricionales', href: '/alimentacion/etiquetas-nutricionales' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Etiquetado Nutricional
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">¿Qué observar?</h2>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1 mb-4">
          <li>Tamaño de la porción y número de porciones por envase</li>
          <li>Calorías por porción</li>
          <li>Proteínas, carbohidratos, grasas, fibra y sodio</li>
          <li>% Valor Diario (VD) de cada nutriente</li>
          <li>Lista de ingredientes (ordenados por cantidad)</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">En suplementos en Chile</h3>
        <p className="text-sm text-muted-foreground">
          Revisa el registro del ISP cuando corresponda, el sello de garantía, el
          lote y la fecha de vencimiento antes de comprar.
        </p>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        Información educativa. No reemplaza la asesoría de un profesional de la salud.
      </p>
    </section>
  );
}
