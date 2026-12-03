import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'NutriciÃ³n Deportiva para Principiantes | NutriFit',
  description:
    'GuÃ­a para empezar en la nutriciÃ³n deportiva: conceptos bÃ¡sicos, quÃ© priorizar y quÃ© dejar para despuÃ©s.',
  alternates: { canonical: `${SITE_URL}/nutricion-deportiva/para-principiantes` },
};

export default function ParaPrincipiantesPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'NutriciÃ³n Deportiva', href: '/nutricion-deportiva' },
        { label: 'Para principiantes', href: '/nutricion-deportiva/para-principiantes' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        NutriciÃ³n Deportiva para Principiantes
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Por dÃ³nde empezar</h2>
        <ol className="list-decimal pl-6 text-sm text-muted-foreground space-y-2 mb-4">
          <li>ComÃ© variedad de alimentos reales la mayorÃ­a de los dÃ­as.</li>
          <li>IncluÃ­ proteÃ­na en cada comida principal.</li>
          <li>HidrÃ¡tate antes, durante y despuÃ©s de entrenar.</li>
          <li>DormÃ­ lo suficiente; el descanso es parte del entrenamiento.</li>
          <li>No necesitas suplementos para empezar; la comida es lo primero.</li>
        </ol>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Evita mitos comunes</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>"Necesito suplementos para ver resultados" â€” falso, la base es la comida.</li>
          <li>"MÃ¡s proteÃ­na siempre es mejor" â€” falso, hay un lÃ­mite Ãºtil.</li>
          <li>"Los carbohidratos engordan" â€” falso, el balance calÃ³rico es lo que importa.</li>
        </ul>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. No es una dieta personalizada ni prescripciÃ³n clÃ­nica.
      </p>
    </section>
  );
}

