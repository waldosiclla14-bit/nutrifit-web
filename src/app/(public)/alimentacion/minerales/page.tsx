import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Minerales | NutriFit',
  description:
    'QuÃ© son los minerales, tipos, funciones y fuentes alimentarias. Contenido educativo con revisiÃ³n humana.',
  alternates: { canonical: `${SITE_URL}/alimentacion/minerales` },
};

export default function MineralesPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'AlimentaciÃ³n', href: '/alimentacion' },
        { label: 'Minerales', href: '/alimentacion/minerales' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Minerales
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Â¿QuÃ© son?</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Los minerales son nutrientes inorgÃ¡nicos esenciales para funciones como
          la salud Ã³sea, la contracciÃ³n muscular y el equilibrio de lÃ­quidos.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Tipos</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>
            <strong>Macrominerales:</strong> calcio, fÃ³sforo, magnesio, sodio,
            potasio, cloro y azufre (se necesitan en mayor cantidad).
          </li>
          <li>
            <strong>Microminerales u oligoelementos:</strong> hierro, zinc,
            yodo, selenio, cobre, manganeso, flÃºor y cromo (se necesitan en
            cantidades muy pequeÃ±as).
          </li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Fuentes comunes</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>LÃ¡cteos y vegetales de hoja verde (calcio)</li>
          <li>Carnes, legumbres y frutos secos (hierro, zinc)</li>
          <li>Pescados marinos y sal yodada (yodo)</li>
          <li>PlÃ¡tanos, papas y aguacate (potasio)</li>
        </ul>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. No reemplaza la asesorÃ­a de un profesional de la nutriciÃ³n.
      </p>
    </section>
  );
}

