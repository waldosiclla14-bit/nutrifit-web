import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs, MedicalDisclaimer, EvidenceTable, SourceList } from '@/components/content';
import { SITE_URL } from '@/lib/site';

type Comparative = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  intro: string;
  table: Array<{ aspecto: string; whey: string; vegetal: string }>;
  conclusion: string;
  evidence?: Array<{ tipo: string; nivel: 'Fuerte' | 'Moderada' | 'Limitada' | 'Preliminar' | 'Insuficiente'; descripcion: string }>;
  sources: Array<{ title: string; institution?: string; url: string; doi?: string; pmid?: string; type?: string }>;
  status: 'draft' | 'published';
  updatedAt: string;
};

const COMPARATIVES: Comparative[] = [
  {
    slug: 'proteina-whey-vs-vegetal',
    title: 'Whey vs proteína vegetal',
    category: 'Suplementos',
    summary:
      'Diferencias entre proteína de suero de leche y proteína vegetal: origen, perfil de aminoácidos, digestibilidad y uso.',
    intro:
      'Tanto la proteína de suero (whey) como las proteínas vegetales pueden ayudarte a cubrir tus requerimientos diarios de proteína. La elección depende de tus preferencias, tolerancias y objetivo.',
    table: [
      { aspecto: 'Origen', whey: 'Suero de leche (animal)', vegetal: 'Soya, arveja, arroz, cáñamo (vegetal)' },
      { aspecto: 'Perfil de aminoácidos', whey: 'Complejo, rico en leucina', vegetal: 'Varía; la soya es completa, otras pueden necesitar combinación' },
      { aspecto: 'Digestibilidad', whey: 'Rápida y alta', vegetal: 'Variable; algunas son menos digestibles' },
      { aspecto: 'Lactosa', whey: 'Contiene (concentrado); aislada tiene muy poca', vegetal: 'Libre de lactosa' },
      { aspecto: 'Uso común', whey: 'Post-entreno y entre comidas', vegetal: 'Cualquier momento del día' },
    ],
    conclusion:
      'Si no tienes restricciones lácteas y buscas absorción rápida post-entreno, la whey es una buena opción. Si eres vegano, intolerante a la lactosa o prefieres fuentes vegetales, una proteína vegetal combinada (soya + arveja, por ejemplo) puede cubrir tus necesidades igual de bien.',
    evidence: [
      { tipo: 'Consenso general de nutrición deportiva', nivel: 'Moderada', descripcion: 'Cumplir con el requerimiento diario de proteína es más importante que la fuente específica.' },
    ],
    sources: [],
    status: 'draft',
    updatedAt: '2026-11-30',
  },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const comp = COMPARATIVES.find((c) => c.slug === slug);
  if (!comp) return {};

  return {
    title: `${comp.title} | NutriFit`,
    description: comp.summary,
    alternates: { canonical: `${SITE_URL}/comparativas/${slug}` },
    openGraph: {
      title: `${comp.title} | NutriFit`,
      description: comp.summary,
      url: `${SITE_URL}/comparativas/${slug}`,
      type: 'article',
    },
  };
}

export default async function ComparativePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const comp = COMPARATIVES.find((c) => c.slug === slug);

  if (!comp) {
    notFound();
  }

  const isDraft = comp.status !== 'published';

  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Comparativas', href: '/comparativas' },
        { label: comp.title, href: `/comparativas/${slug}` },
      ]} />

      <div className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
            {comp.title}
          </h1>
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium border ${
              isDraft
                ? 'bg-amber-100 text-amber-800 border-amber-200'
                : 'bg-green-100 text-green-800 border-green-200'
            }`}
          >
            {isDraft ? 'Borrador' : 'Publicado'}
          </span>
        </div>
      </div>

      {isDraft && (
        <div className="mb-6 rounded-md bg-amber-50 p-4 border border-amber-100">
          <p className="text-sm text-amber-800">
            Esta comparativa es un borrador estructural. El contenido no ha sido
            revisado ni verificado.
          </p>
        </div>
      )}

      <p className="text-muted-foreground text-sm mb-6">
        {comp.summary}
      </p>

      <MedicalDisclaimer variant="detail" />

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Comparativa directa</h2>
        <table className="w-full text-sm text-muted-foreground border-collapse mb-6">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="pb-2 font-semibold text-ink">Aspecto</th>
              <th className="pb-2 font-semibold text-ink">Whey protein</th>
              <th className="pb-2 font-semibold text-ink">Proteína vegetal</th>
            </tr>
          </thead>
          <tbody>
            {comp.table.map((row) => (
              <tr key={row.aspecto} className="border-b border-line">
                <td className="py-2 font-medium text-ink">{row.aspecto}</td>
                <td className="py-2">{row.whey}</td>
                <td className="py-2">{row.vegetal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Conclusión</h2>
        <p className="text-sm text-muted-foreground">{comp.conclusion}</p>
      </div>

      {comp.evidence && comp.evidence.length > 0 && (
        <div className="mt-12">
          <EvidenceTable rows={comp.evidence} />
        </div>
      )}

      <div className="mt-12">
        <SourceList sources={comp.sources} />
      </div>

      <div className="mt-12 pt-8 border-t border-line text-xs text-muted-foreground">
        Actualizado: {new Date(comp.updatedAt).toLocaleDateString('es-CL')}
      </div>
    </section>
  );
}
