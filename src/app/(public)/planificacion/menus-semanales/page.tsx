import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'MenÃºs Semanales | NutriFit',
  description:
    'CÃ³mo organizar menÃºs semanales equilibrados: desayunos, almuerzos, cenas y snacks con variedad y practicidad.',
  alternates: { canonical: `${SITE_URL}/planificacion/menus-semanales` },
};

export default function MenusSemanalesPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'PlanificaciÃ³n', href: '/planificacion' },
        { label: 'MenÃºs semanales', href: '/planificacion/menus-semanales' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        MenÃºs Semanales
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">CÃ³mo armar un menÃº semanal</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Un menÃº semanal equilibrado incluye variedad de grupos de alimentos,
          proteÃ­nas en cada comida principal y suficientes vegetales.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Estructura sugerida por dÃ­a</h3>
        <table className="w-full text-sm text-muted-foreground border-collapse mb-4">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="pb-2 font-semibold text-ink">Momento</th>
              <th className="pb-2 font-semibold text-ink">Ejemplo</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line">
              <td className="py-2 font-medium">Desayuno</td>
              <td className="py-2">Avena con fruta y huevo revuelto</td>
            </tr>
            <tr className="border-b border-line">
              <td className="py-2 font-medium">Almuerzo</td>
              <td className="py-2">Pollo, arroz integral y ensalada</td>
            </tr>
            <tr className="border-b border-line">
              <td className="py-2 font-medium">Merienda</td>
              <td className="py-2">Yogur o fruta de estaciÃ³n</td>
            </tr>
            <tr className="border-b border-line">
              <td className="py-2 font-medium">Cena</td>
              <td className="py-2">Pescado o legumbres con verduras al vapor</td>
            </tr>
          </tbody>
        </table>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Consejos prÃ¡cticos</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>PlanificÃ¡ antes de ir al supermercado para evitar compras impulsivas.</li>
          <li>IncluÃ­ al menos una fuente de proteÃ­na en cada comida principal.</li>
          <li>VariÃ¡ los vegetales por color y estaciÃ³n.</li>
          <li>DejÃ¡ espacio para imprevistos; no necesitÃ¡s cocinar todos los dÃ­as.</li>
        </ul>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. No reemplaza la asesorÃ­a de un profesional de la nutriciÃ³n.
      </p>
    </section>
  );
}

