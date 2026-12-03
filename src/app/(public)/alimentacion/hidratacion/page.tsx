import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Hidratación | NutriFit',
  description:
    'Importancia del agua y los electrolitos, cuánto beber y cuándo hidratarse antes, durante y después del entrenamiento.',
  alternates: { canonical: `${SITE_URL}/alimentacion/hidratacion` },
};

export default function HidratacionPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Alimentación', href: '/alimentacion' },
        { label: 'Hidratación', href: '/alimentacion/hidratacion' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Hidratación
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">¿Por qué es importante?</h2>
        <p className="text-sm text-muted-foreground mb-4">
          El agua es esencial para la regulación de la temperatura, el transporte
          de nutrientes y el rendimiento físico y cognitivo.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Recomendación general</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Bebe agua regularmente durante el día, no solo cuando tengas sed.</li>
          <li>Aumenta la ingesta antes, durante y después del entrenamiento.</li>
          <li>En entrenamientos prolongados o con mucho calor, considera electrolitos.</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Señales de deshidratación</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Sed intensa</li>
          <li>Orina oscura y con poco volumen</li>
          <li>Fatiga y mareos</li>
        </ul>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        Información educativa. No reemplaza la asesoría de un profesional de la salud.
      </p>
    </section>
  );
}
