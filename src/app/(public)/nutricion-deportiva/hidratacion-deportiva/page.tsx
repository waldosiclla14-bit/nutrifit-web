import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'HidrataciÃ³n Deportiva | NutriFit',
  description:
    'HidrataciÃ³n antes, durante y despuÃ©s del entrenamiento. Agua, electrolitos y seÃ±ales de deshidrataciÃ³n.',
  alternates: { canonical: `${SITE_URL}/nutricion-deportiva/hidratacion-deportiva` },
};

export default function HidratacionDeportivaPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'NutriciÃ³n Deportiva', href: '/nutricion-deportiva' },
        { label: 'HidrataciÃ³n deportiva', href: '/nutricion-deportiva/hidratacion-deportiva' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        HidrataciÃ³n Deportiva
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Â¿Por quÃ© hidratarse?</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Incluso una deshidrataciÃ³n leve puede reducir el rendimiento, aumentar
          la fatiga y dificultar la recuperaciÃ³n.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">RecomendaciÃ³n general</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>BebÃ© agua durante el dÃ­a, no solo cuando tengas sed.</li>
          <li>Antes del entrenamiento: 400-600 ml de agua 2-3 horas antes.</li>
          <li>Durante: sorbos regulares, especialmente si hace calor o sudas mucho.</li>
          <li>DespuÃ©s: reponÃ© lo perdido pesÃ¡ndote antes y despuÃ©s si es posible.</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Electrolitos</h3>
        <p className="text-sm text-muted-foreground">
          Para entrenamientos cortos y moderados, el agua suele bastar. Para
          sesiones largas o con mucho calor, considera bebidas con electrolitos.
        </p>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. No reemplaza la asesorÃ­a de un profesional de la salud.
      </p>
    </section>
  );
}

