import type { IngredientProfile } from '@/types/content';
import { IngredientCard } from './IngredientCard';

export function IngredientList({
  ingredients,
  emptyMessage,
}: {
  ingredients: IngredientProfile[];
  emptyMessage?: string;
}) {
  if (ingredients.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-paper p-8 text-center">
        <p className="text-muted-foreground">{emptyMessage ?? 'No hay ingredientes disponibles.'}</p>
      </div>
    );
  }

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {ingredients.map((ingredient) => (
        <IngredientCard key={ingredient.slug} ingredient={ingredient} />
      ))}
    </section>
  );
}
