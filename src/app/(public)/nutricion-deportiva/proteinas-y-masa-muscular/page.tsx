import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'ProteÃ­nas y Masa Muscular | NutriFit',
  description:
    'ProteÃ­nas para ganar masa muscular: cuÃ¡ntas necesitas, fuentes, timing y suplementaciÃ³n. Contenido educativo con revisiÃ³n humana.',
  alternates: { canonical: `${SITE_URL}/nutricion-deportiva/proteinas-y-masa-muscular` },
};

export default function ProteinasMasaMuscularPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'NutriciÃ³n Deportiva', href: '/nutricion-deportiva' },
        { label: 'ProteÃ­nas y masa muscular', href: '/nutricion-deportiva/proteinas-y-masa-muscular' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        ProteÃ­nas y Masa Muscular
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Rol de las proteÃ­nas</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Las proteÃ­nas aportan aminoÃ¡cidos necesarios para reparar y construir
          tejido muscular tras el entrenamiento de fuerza.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">RecomendaciÃ³n general</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Las personas que entrenan fuerza suelen necesitar entre 1,6 y 2,2 g de
          proteÃ­na por kg de peso al dÃ­a, distribuidos en varias comidas.
          Consulta con un profesional para tu caso particular.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Fuentes</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Carnes, pescados, huevos, lÃ¡cteos</li>
          <li>Legumbres, soya, tofu, tempeh</li>
          <li>Suplementos proteicos (whey, caseÃ­na, vegetales)</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">SuplementaciÃ³n</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Los suplementos de proteÃ­na son prÃ¡cticos pero no esenciales si ya
          cumples con tu requerimiento diario mediante comida.
        </p>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. No es una dieta personalizada ni prescripciÃ³n clÃ­nica.
      </p>
    </section>
  );
}

