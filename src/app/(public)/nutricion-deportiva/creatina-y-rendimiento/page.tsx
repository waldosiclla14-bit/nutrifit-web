import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Creatina y Rendimiento | NutriFit',
  description:
    'Creatina monohidratada: quÃ© dice la evidencia, cÃ³mo usarla y quÃ© esperar. Contenido educativo con revisiÃ³n humana.',
  alternates: { canonical: `${SITE_URL}/nutricion-deportiva/creatina-y-rendimiento` },
};

export default function CreatinaRendimientoPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'NutriciÃ³n Deportiva', href: '/nutricion-deportiva' },
        { label: 'Creatina y rendimiento', href: '/nutricion-deportiva/creatina-y-rendimiento' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Creatina y Rendimiento
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">QuÃ© dice la evidencia</h2>
        <p className="text-sm text-muted-foreground mb-4">
          La creatina monohidratada es uno de los suplementos con mÃ¡s evidencia
          en humanos para mejorar el rendimiento en esfuerzos de alta intensidad
          y corta duraciÃ³n, y apoyar el ganado de masa muscular con entrenamiento
          de fuerza.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">QuÃ© NO es</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>No es un esteroide.</li>
          <li>No produce resultados por sÃ­ sola sin entrenamiento.</li>
          <li>No es necesaria para todos los deportistas.</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Consideraciones</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>MantenÃ© una hidrataciÃ³n adecuada.</li>
          <li>Algunas personas experimentan retenciÃ³n de agua inicial.</li>
          <li>ConsultÃ¡ con un profesional si tienes condiciones renales previas.</li>
        </ul>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. No reemplaza la asesorÃ­a de un profesional de la salud.
      </p>
    </section>
  );
}

