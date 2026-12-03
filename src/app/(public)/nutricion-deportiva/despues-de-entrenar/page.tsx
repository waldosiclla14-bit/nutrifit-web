import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'DespuÃ©s de Entrenar | NutriFit',
  description:
    'QuÃ© comer despuÃ©s de entrenar para recuperaciÃ³n muscular y reposiciÃ³n de glucÃ³geno. ProteÃ­nas, carbohidratos e hidrataciÃ³n.',
  alternates: { canonical: `${SITE_URL}/nutricion-deportiva/despues-de-entrenar` },
};

export default function DespuesDeEntrenarPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'NutriciÃ³n Deportiva', href: '/nutricion-deportiva' },
        { label: 'DespuÃ©s de entrenar', href: '/nutricion-deportiva/despues-de-entrenar' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        AlimentaciÃ³n DespuÃ©s de Entrenar
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Objetivo</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Reparar tejido muscular, reponer glucÃ³geno y rehidratar.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">QuÃ© priorizar</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>ProteÃ­na de calidad (carnes, pescados, huevos, lÃ¡cteos, suplementos).</li>
          <li>Carbohidratos para reponer energÃ­a (arroz, papa, pasta, fruta).</li>
          <li>Agua y electrolitos si sudaste mucho.</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Timing sugerido</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Dentro de la hora posterior al entrenamiento es un buen momento, pero
          lo mÃ¡s importante es el total de proteÃ­nas y calorÃ­as del dÃ­a.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Ejemplos</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Pollo con arroz y verduras.</li>
          <li>Batido de whey con plÃ¡tano y leche.</li>
          <li>Tortilla de huevo con pan integral y aguacate.</li>
        </ul>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. No es una dieta personalizada ni prescripciÃ³n clÃ­nica.
      </p>
    </section>
  );
}

