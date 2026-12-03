'use client';

import Link from 'next/link';

type RecipeCardProps = {
  name: string;
  category: string;
  timeMinutes?: number;
  servings?: number;
  difficulty?: 'fácil' | 'medio' | 'difícil';
  image?: string;
  href?: string;
};

export function RecipeCard({
  name,
  category,
  timeMinutes,
  servings,
  difficulty,
  image,
  href,
}: RecipeCardProps) {
  return (
    <article className="group rounded-xl border border-line bg-paper overflow-hidden">
      {image && (
        <div className="aspect-video bg-gray-100">
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-sport-greenText">
            {category}
          </span>
          {difficulty && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {difficulty}
            </span>
          )}
        </div>
        <Link
          href={href || `#recipe-${name.toLowerCase().replace(/\s+/g, '-')}`}
          className="text-lg font-bold text-ink leading-tight group-hover:text-sport-greenText transition-colors"
        >
          {name}
        </Link>
        <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
          {timeMinutes && <span>{timeMinutes} min</span>}
          {servings && <span>{servings} porción{servings > 1 ? 'es' : ''}</span>}
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
          Receta saludable con información nutricional estimada.
        </p>
      </div>
    </article>
  );
}
