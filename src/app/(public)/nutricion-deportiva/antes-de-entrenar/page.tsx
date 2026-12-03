import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Antes de Entrenar | NutriFit',
  description:
    'QuÃ© comer antes de entrenar para tener energÃ­a y rendimiento. Timing, carbohidratos, proteÃ­nas y ejemplos prÃ¡cticos.',
  alternates: { canonical: `${SITE_URL}/nutricion-deportiva/antes-de-entrenar` },
};

export default function AntesDeEntrenarPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'NutriciÃ³n Deportiva', href: '/nutricion-deportiva' },
        { label: 'Antes de entrenar', href: '/nutricion-deportiva/antes-de-entrenar' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        AlimentaciÃ³n Antes de Entrenar
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Objetivo</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Tener energÃ­a disponible sin pesadez estomacal durante el entrenamiento.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">QuÃ© priorizar</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Carbohidratos de fÃ¡cil digestiÃ³n (fruta, avena, pan tostado).</li>
          <li>ProteÃ­na moderada (huevo, yogur, queso fresco).</li>
          <li>Poca grasa y poca fibra cerca del entrenamiento.</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Timing sugerido</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>2-3 horas antes: comida completa equilibrada.</li>
          <li>30-60 minutos antes: snack ligero de carbohidrato + proteÃ­na.</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Ejemplos</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>PlÃ¡tano con una cucharada de mantequilla de manÃ­.</li>
          <li>Avena con fruta y clara de huevo.</li>
          <li>Yogur griego con frutos rojos.</li>
        </ul>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. No es una dieta personalizada ni prescripciÃ³n clÃ­nica.
      </p>
    </section>
  );
}

