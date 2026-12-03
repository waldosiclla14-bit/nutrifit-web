import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Vitaminas | NutriFit',
  description:
    'QuÃ© son las vitaminas, tipos, funciones y fuentes alimentarias. Contenido educativo con revisiÃ³n humana.',
  alternates: { canonical: `${SITE_URL}/alimentacion/vitaminas` },
};

export default function VitaminasPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'AlimentaciÃ³n', href: '/alimentacion' },
        { label: 'Vitaminas', href: '/alimentacion/vitaminas' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Vitaminas
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Â¿QuÃ© son?</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Las vitaminas son micronutrientes esenciales que el cuerpo necesita en
          pequeÃ±as cantidades para funcionar correctamente.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Tipos</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>
            <strong>Hidrosolubles:</strong> vitamina C y complejo B. Se eliminan
            con la orina si sobran.
          </li>
          <li>
            <strong>Liposolubles:</strong> vitaminas A, D, E y K. Se almacenan
            en el cuerpo y necesitan grasa para absorberse.
          </li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Fuentes comunes</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Frutas y verduras (especialmente cÃ­tricos y hoja verde)</li>
          <li>Huevos, lÃ¡cteos y carnes</li>
          <li>Pescados y mariscos</li>
          <li>Cereales fortificados</li>
        </ul>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. No reemplaza la asesorÃ­a de un profesional de la nutriciÃ³n.
      </p>
    </section>
  );
}

