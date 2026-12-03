import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getIngredientBySlug } from '@/lib/content/ingredients';
import { EvidenceBadge, Breadcrumbs } from '@/components/content';
import { SITE_URL } from '@/lib/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ingredient = getIngredientBySlug(slug);
  if (!ingredient) return {};

  return {
    title: `${ingredient.commonName} | NutriFit`,
    description:
      ingredient.description.length > 160
        ? `${ingredient.description.slice(0, 159).trimEnd()}…`
        : ingredient.description,
    alternates: { canonical: `${SITE_URL}/enciclopedia/${slug}` },
    openGraph: {
      title: `${ingredient.commonName} | NutriFit`,
      description: ingredient.description,
      url: `${SITE_URL}/enciclopedia/${slug}`,
      type: 'article',
    },
  };
}

export default async function IngredientPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const ingredient = getIngredientBySlug(slug);

  if (!ingredient) {
    notFound();
  }

  const isDraft = ingredient.status !== 'published';

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Enciclopedia',
        item: `${SITE_URL}/enciclopedia`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: ingredient.commonName,
        item: `${SITE_URL}/enciclopedia/${slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <section className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Inicio', href: '/' },
          { label: 'Enciclopedia', href: '/enciclopedia' },
          { label: ingredient.commonName, href: `/enciclopedia/${slug}` },
        ]}
      />

      <div className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
            {ingredient.commonName}
          </h1>
          {ingredient.scientificName && (
            <p className="text-muted-foreground text-sm mt-1 italic">
              {ingredient.scientificName}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <EvidenceBadge level={ingredient.evidenceLevel} />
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
            Esta ficha es un borrador estructural. El contenido no ha sido
            revisado ni verificado. No usar como referencia científica ni
            médica.
          </p>
        </div>
      )}

      <div className="prose prose-lg text-ink max-w-none">
        <p>{ingredient.description}</p>

        <h2 className="mt-8 text-xl font-semibold text-ink">Compuestos principales</h2>
        {ingredient.mainCompounds.length > 0 ? (
          <ul className="list-disc pl-6 mt-2 text-muted-foreground">
            {ingredient.mainCompounds.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-muted-foreground text-sm">
            No hay compuestos registrados en esta ficha.
          </p>
        )}

        <h2 className="mt-8 text-xl font-semibold text-ink">Usos tradicionales</h2>
        {ingredient.traditionalUses.length > 0 ? (
          <ul className="list-disc pl-6 mt-2 text-muted-foreground">
            {ingredient.traditionalUses.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-muted-foreground text-sm">
            No hay usos tradicionales registrados en esta ficha.
          </p>
        )}

        <h2 className="mt-8 text-xl font-semibold text-ink">Limitaciones de la evidencia</h2>
        <ul className="list-disc pl-6 mt-2 text-muted-foreground">
          {ingredient.evidenceLimitations.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>

        <h2 className="mt-8 text-xl font-semibold text-ink">Seguridad y precauciones</h2>
        <ul className="list-disc pl-6 mt-2 text-muted-foreground">
          {ingredient.safety.precautions.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>

        {ingredient.safety.contraindications.length > 0 && (
          <>
            <h3 className="mt-6 text-lg font-semibold text-ink">
              Contraindicaciones
            </h3>
            <ul className="list-disc pl-6 mt-2 text-muted-foreground">
              {ingredient.safety.contraindications.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </>
        )}

        <h2 className="mt-8 text-xl font-semibold text-ink">Fuentes y referencias</h2>
        {ingredient.sourceIds.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            {ingredient.sourceIds.length} fuente(s) registrada(s). Las URLs
            y detalles se mostrarán cuando el módulo de fuentes esté activo.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Sin fuentes registradas aún.
          </p>
        )}
      </div>

      <div className="mt-12 pt-8 border-t border-line text-xs text-muted-foreground">
        Actualizado: {new Date(ingredient.updatedAt).toLocaleDateString('es-CL')}
      </div>
      </section>
    </>
  );
}
