import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Listas de Compras | NutriFit',
  description:
    'CÃ³mo hacer listas de compras inteligentes: agrupar por categorÃ­as, calcular cantidades y estimar costos en CLP.',
  alternates: { canonical: `${SITE_URL}/planificacion/listas-de-compras` },
};

export default function ListasDeComprasPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'PlanificaciÃ³n', href: '/planificacion' },
        { label: 'Listas de compras', href: '/planificacion/listas-de-compras' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        Listas de Compras
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">CÃ³mo hacer una lista de compras</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Una lista organizada por categorÃ­as te ayuda a comprar solo lo que
          necesitas, reducir desperdicios y controlar el gasto.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Grupos sugeridos</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Verduras y frutas</li>
          <li>Carnes, pescados, huevos y lÃ¡cteos</li>
          <li>Granos, legumbres y tubÃ©rculos</li>
          <li>Aceites, especias y condimentos</li>
          <li>Suplementos (si los usas)</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Coste estimado en CLP</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Los precios varÃ­an segÃºn tienda, temporada y comuna. AnotÃ¡ la fecha
          y la fuente de cada precio para saber si estÃ¡ actualizado.
        </p>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Arroz (1 kg): desde $1.200 aprox.</li>
          <li>Lentejas (1 kg): desde $1.500 aprox.</li>
          <li>Huevos (docena): desde $3.500 aprox.</li>
          <li>Pechuga de pollo (1 kg): desde $4.500 aprox.</li>
        </ul>
        <p className="mt-2 text-[10px] text-muted-foreground">
          Precios referenciales de supermercados en Santiago, Chile. Noviembre 2026. Verificar en tienda.
        </p>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. Los precios son estimaciones y pueden variar.
      </p>
    </section>
  );
}

