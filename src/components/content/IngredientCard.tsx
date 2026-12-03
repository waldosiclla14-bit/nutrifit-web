import Link from 'next/link';
import type { IngredientProfile } from '@/types/content';
import { EvidenceBadge } from './EvidenceBadge';

export function IngredientCard({ ingredient }: { ingredient: IngredientProfile }) {
  return (
    <article className="group rounded-xl border border-line bg-paper p-6 hover:border-accent/50 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/enciclopedia/${ingredient.slug}`}
            className="text-ink text-lg font-semibold leading-tight group-hover:text-accent transition-colors"
          >
            {ingredient.commonName}
          </Link>
          {ingredient.scientificName && (
            <p className="text-muted-foreground text-sm mt-0.5 italic">
              {ingredient.scientificName}
            </p>
          )}
        </div>
        <EvidenceBadge level={ingredient.evidenceLevel} />
      </div>

      <p className="text-muted-foreground text-sm mt-3 line-clamp-3">
        {ingredient.description}
      </p>

      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <span>Estado:</span>
        <span className="capitalize">{ingredient.status}</span>
      </div>
    </article>
  );
}
