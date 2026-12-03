import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Meal Prep | NutriFit',
  description:
    'PreparaciÃ³n anticipada de comidas: cÃ³mo organizar tu cocina, conservar alimentos y ahorrar tiempo sin descuidar la nutriciÃ³n.',
  alternates: { canonical: `${SITE_URL}/planificacion/meal-prep` },
};

export default function MealPrepPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'PlanificaciÃ³n', href: '/planificacion' },
        { label: 'Meal prep', href: '/planificacion/meal-prep' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Meal Prep: PreparaciÃ³n de Comidas
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Â¿QuÃ© es el meal prep?</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Consiste en preparar porciones de comida con antelaciÃ³n para consumir
          durante la semana, ahorrando tiempo y facilitando una alimentaciÃ³n
          mÃ¡s ordenada.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Pasos bÃ¡sicos</h3>
        <ol className="list-decimal pl-6 text-sm text-muted-foreground space-y-2 mb-4">
          <li>Elige recetas que se conserven bien (guisos, bowls, proteÃ­nas al horno).</li>
          <li>Cocina en volumen y divide en porciones individuales.</li>
          <li>EnfriÃ¡ rÃ¡pido y guardÃ¡ en heladera o freezer segÃºn corresponda.</li>
          <li>EtiquetÃ¡ con fecha de preparaciÃ³n.</li>
        </ol>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Seguridad alimentaria</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>No dejes alimentos perecibles a temperatura ambiente mÃ¡s de 2 horas.</li>
          <li>ConsumÃ­ las comidas preparadas en heladera dentro de los 3-4 dÃ­as.</li>
          <li>Si congelÃ¡s, descongelÃ¡ en heladera, nunca a temperatura ambiente.</li>
          <li>RecalentÃ¡ hasta que estÃ© bien caliente por dentro.</li>
        </ul>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. No reemplaza la asesorÃ­a de un profesional de la salud.
      </p>
    </section>
  );
}

