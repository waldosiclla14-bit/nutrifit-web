import type { Metadata } from 'next';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'AlimentaciÃ³n EconÃ³mica | NutriFit',
  description:
    'CÃ³mo comer bien gastando poco: alimentos nutritivos y econÃ³micos, menÃºs semanales y listas de compras en CLP.',
  alternates: { canonical: `${SITE_URL}/alimentacion/alimentacion-economica` },
};

export default function AlimentacionEconomicaPage() {
  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'AlimentaciÃ³n', href: '/alimentacion' },
        { label: 'AlimentaciÃ³n econÃ³mica', href: '/alimentacion/alimentacion-economica' },
      ]} />

      <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl mb-6">
        AlimentaciÃ³n EconÃ³mica
      </h1>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Principios</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Comer bien no tiene por quÃ© ser caro. Con planificaciÃ³n y los alimentos
          adecuados es posible tener una nutriciÃ³n completa sin gastar de mÃ¡s.
        </p>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Alimentos nutritivos y econÃ³micos</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Lentejas, porotos, garbanzos y otros legumbres secas</li>
          <li>Arroz, pasta, avena y papas</li>
          <li>Huevos</li>
          <li>Pollo (especialmente partes familiares como muslo o pierna)</li>
          <li>Verduras de temporada y congeladas</li>
          <li>Frutas de estaciÃ³n</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Consejos para ahorrar</h3>
        <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
          <li>Haz una lista de compras y cÃºmplela.</li>
          <li>Compra al por mayor productos no perecibles (arroz, lentejas, avena).</li>
          <li>Aprovecha las ofertas de productos de temporada.</li>
          <li>Cocina en volumen y guarda porciones para varios dÃ­as.</li>
          <li>Usa legumbres como fuente principal de proteÃ­na varias veces por semana.</li>
        </ul>

        <h3 className="text-md font-semibold text-ink mt-6 mb-2">Costes estimados en CLP</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Precios referenciales de supermercados en Santiago, Chile. Noviembre 2026. Verificar en tienda.
        </p>
        <table className="w-full text-sm text-muted-foreground border-collapse">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="pb-2 font-semibold text-ink">Producto</th>
              <th className="pb-2 font-semibold text-ink">Precio estimado</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line">
              <td className="py-2">Arroz (1 kg)</td>
              <td className="py-2">Desde $1.200</td>
            </tr>
            <tr className="border-b border-line">
              <td className="py-2">Lentejas (1 kg)</td>
              <td className="py-2">Desde $1.500</td>
            </tr>
            <tr className="border-b border-line">
              <td className="py-2">Huevos (docena)</td>
              <td className="py-2">Desde $3.500</td>
            </tr>
            <tr className="border-b border-line">
              <td className="py-2">Pollo familiar (1 kg)</td>
              <td className="py-2">Desde $3.000</td>
            </tr>
            <tr className="border-b border-line">
              <td className="py-2">Papas (1 kg)</td>
              <td className="py-2">Desde $800</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-2 text-[10px] text-muted-foreground">
          Los precios son estimaciones y pueden variar segÃºn tienda y comuna.
        </p>
      </div>

      <p className="mt-8 text-xs text-muted-foreground text-center">
        InformaciÃ³n educativa. Los precios son estimaciones y pueden variar.
      </p>
    </section>
  );
}

