import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs, MedicalDisclaimer } from '@/components/content';
import { SITE_URL } from '@/lib/site';

type Author = {
  slug: string;
  name: string;
  roleLabel: string;
  bio: string;
  credentials?: string;
  isActive: boolean;
  updatedAt: string;
};

const AUTHORS: Author[] = [
  {
    slug: 'nutri-fit-equipo-editorial',
    name: 'Equipo editorial NutriFit',
    roleLabel: 'Equipo editorial',
    bio:
      'Equipo responsable de crear, revisar y publicar el contenido educativo de NutriFit: enciclopedia de ingredientes, guías de alimentación, recetas y artículos de nutrición deportiva.',
    credentials: 'Equipo editorial interno de NutriFit Suplementos, Santiago, Chile.',
    isActive: true,
    updatedAt: '2026-11-30',
  },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = AUTHORS.find((a) => a.slug === slug);
  if (!author) return {};

  return {
    title: `${author.name} | NutriFit`,
    description: author.bio,
    alternates: { canonical: `${SITE_URL}/autores/${slug}` },
    openGraph: {
      title: `${author.name} | NutriFit`,
      description: author.bio,
      url: `${SITE_URL}/autores/${slug}`,
      type: 'profile',
    },
  };
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const author = AUTHORS.find((a) => a.slug === slug);

  if (!author) {
    notFound();
  }

  return (
    <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Autores', href: '/autores' },
        { label: author.name, href: `/autores/${slug}` },
      ]} />

      <div className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
            {author.name}
          </h1>
          <span className="text-xs font-bold uppercase tracking-wider text-sport-greenText">
            {author.roleLabel}
          </span>
        </div>
      </div>

      <MedicalDisclaimer variant="detail" />

      <p className="text-muted-foreground text-sm mb-6">
        {author.bio}
      </p>

      {author.credentials && (
        <div className="rounded-xl border border-line bg-paper p-6 mb-8">
          <h2 className="text-lg font-bold text-ink mb-3">Credenciales</h2>
          <p className="text-sm text-muted-foreground">{author.credentials}</p>
        </div>
      )}

      <div className="mt-12 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink mb-4">Política de revisión</h2>
        <p className="text-sm text-muted-foreground">
          Todo el contenido publicado en NutriFit pasa por un proceso de revisión
          humana antes de publicarse. Los autores no aprueban su propio contenido.
          La IA solo genera borradores y nunca publica ni aprueba contenido.
        </p>
      </div>

      <div className="mt-12 pt-8 border-t border-line text-xs text-muted-foreground">
        Actualizado: {new Date(author.updatedAt).toLocaleDateString('es-CL')}
      </div>
    </section>
  );
}
