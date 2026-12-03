import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Macronutrientes | NutriFit',
  description:
    'Qué son las proteínas, carbohidratos y grasas, sus funciones y fuentes alimentarias. Contenido educativo con revisión humana.',
  alternates: { canonical: `${SITE_URL}/alimentacion/macronutrientes` },
};

export default function MacronutrientesPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Alimentación', href: '/alimentacion' },
        { label: 'Macronutrientes', href: '/alimentacion/macronutrientes' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Macronutrientes
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {[
          {
            name: 'Proteínas',
            desc: 'Nutriente esencial para la construcción y reparación de tejidos, incluida la masa muscular.',
          },
          {
            name: 'Carbohidratos',
            desc: 'Principal fuente de energía del organismo, especialmente para el entrenamiento de alta intensidad.',
          },
          {
            name: 'Grasas',
            desc: 'Necesarias para la producción hormonal, absorción de vitaminas y fuente de energía de reserva.',
          },
        ].map((item) => (
          <article key={item.name} className="rounded-xl border border-line bg-paper p-6">
            <h2 className="text-lg font-bold text-ink mb-2">{item.name}</h2>
            <p className="text-sm text-muted-foreground">{item.desc}</p>
          </article>
        ))}
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        Información educativa. No reemplaza la asesoría de un profesional de la nutrición.
      </p>
    </section>
  );
}
