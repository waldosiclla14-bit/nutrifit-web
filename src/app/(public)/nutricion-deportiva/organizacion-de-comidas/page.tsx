import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'OrganizaciÃ³n de Comidas | NutriFit',
  description:
    'CÃ³mo organizar tus comidas alrededor del entrenamiento y la vida diaria. Horarios, porciones y practicidad.',
  alternates: { canonical: `${SITE_URL}/nutricion-deportiva/organizacion-de-comidas` },
};

export default function OrganizacionDeComidasPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'NutriciÃ³n Deportiva', href: '/nutricion-deportiva' },
        { label: 'OrganizaciÃ³n de comidas', href: '/nutricion-deportiva/organizacion-de-comidas' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        OrganizaciÃ³n de Comidas
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">DistribuciÃ³n diaria</h2>
        <p className="text-sm text-muted-foreground mb-4">
          No hay un Ãºnico "mejor" horario. Lo mÃ¡s importante es el total de
          calorÃ­as, proteÃ­nas y nutrientes del dÃ­a, adaptado a tu rutina.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Ejemplo de dÃ­a tipo</h3>
        <table className="w-full text-sm text-muted-foreground border-collapse mb-4">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="pb-2 font-semibold text-ink">Momento</th>
              <th className="pb-2 font-semibold text-ink">Enfoque</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line">
              <td className="py-2 font-medium">Desayuno</td>
              <td className="py-2">EnergÃ­a para iniciar el dÃ­a</td>
            </tr>
            <tr className="border-b border-line">
              <td className="py-2 font-medium">Pre-entreno</td>
              <td className="py-2">Carbohidratos + proteÃ­na ligera</td>
            </tr>
            <tr className="border-b border-line">
              <td className="py-2 font-medium">Post-entreno</td>
              <td className="py-2">ProteÃ­na + carbohidrato + hidrataciÃ³n</td>
            </tr>
            <tr className="border-b border-line">
              <td className="py-2 font-medium">Cena</td>
              <td className="py-2">ProteÃ­na + vegetales, porciÃ³n moderada</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. No es una dieta personalizada ni prescripciÃ³n clÃ­nica.
      </p>
    </section>
  );
}

