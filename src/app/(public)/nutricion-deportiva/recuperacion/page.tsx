import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'RecuperaciÃ³n | NutriFit',
  description:
    'RecuperaciÃ³n post-entrenamiento: alimentaciÃ³n, descanso, hidrataciÃ³n y cÃ³mo reconocer el sobreentrenamiento.',
  alternates: { canonical: `${SITE_URL}/nutricion-deportiva/recuperacion` },
};

export default function RecuperacionPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'NutriciÃ³n Deportiva', href: '/nutricion-deportiva' },
        { label: 'RecuperaciÃ³n', href: '/nutricion-deportiva/recuperacion' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        RecuperaciÃ³n
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Pilares de la recuperaciÃ³n</h2>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1 mb-4">
          <li>SueÃ±o: 7-9 horas por noche para la mayorÃ­a de adultos.</li>
          <li>NutriciÃ³n: proteÃ­nas y carbohidratos despuÃ©s de entrenar.</li>
          <li>HidrataciÃ³n: reponer lÃ­quidos y electrolitos perdidos.</li>
          <li>Descanso entre sesiones del mismo grupo muscular.</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">SeÃ±ales de sobreentrenamiento</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Fatiga persistente que no mejora con descanso.</li>
          <li>Rendimiento en descenso a pesar de entrenar mÃ¡s.</li>
          <li>Irritabilidad, insomnio o pÃ©rdida de apetito.</li>
        </ul>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. No reemplaza la asesorÃ­a de un profesional de la salud.
      </p>
    </section>
  );
}

