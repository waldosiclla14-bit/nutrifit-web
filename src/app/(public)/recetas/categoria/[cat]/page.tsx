import type { Metadata } from 'next';
import { Breadcrumbs, RecipeCard } from '@/components/content';
import { SITE_URL } from '@/lib/site';

const RECIPES_BY_CATEGORY: Record<string, Array<{ name: string; href: string }>> = {
  desayunos: [
    { name: 'Avena con fruta y proteína', href: '/recetas/avena-fruta-proteina' },
    { name: 'Tortilla francesa con jamón y queso', href: '/recetas/tortilla-francesa-jamon-queso' },
  ],
  almuerzos: [
    { name: 'Pollo con arroz y verduras', href: '/recetas/pollo-arroz-verduras' },
  ],
  cenas: [
    { name: 'Salmón con quinoa y espárragos', href: '/recetas/salmon-quinoa-esparragos' },
    { name: 'Lomo saltado light', href: '/recetas/lomo-saltado-light' },
  ],
  snacks: [
    { name: 'Yogur griego con frutos secos', href: '/recetas/yogur-frutos-secos' },
    { name: 'Fruta con yogur y granola', href: '/recetas/fruta-yogur-granola' },
  ],
  batidos: [
    { name: 'Batido de plátano y whey', href: '/recetas/batido-platano-whey' },
    { name: 'Batido post-entreno', href: '/recetas/batido-post-entreno' },
    { name: 'Batido pre-entreno', href: '/recetas/batido-pre-entreno' },
  ],
  'meal-prep': [
    { name: 'Bowl de quinoa y pollo', href: '/recetas/bowl-quinoa-pollo' },
  ],
  'alimentacion-deportiva': [
    { name: 'Batido post-entreno', href: '/recetas/batido-post-entreno' },
    { name: 'Batido pre-entreno', href: '/recetas/batido-pre-entreno' },
  ],
  'postres-saludables': [
    { name: 'Mousse de chocolate y aguacate', href: '/recetas/mousse-chocolate-aguacate' },
  ],
  'comidas-economicas': [
    { name: 'Lentejas con arroz', href: '/recetas/lentejas-arroz' },
    { name: 'Ensalada de garbanzo', href: '/recetas/ensalada-garbanzo' },
  ],
  'altas-en-proteina': [
    { name: 'Pollo con arroz y verduras', href: '/recetas/pollo-arroz-verduras' },
  ],
  vegetarianas: [
    { name: 'Hamburguesa de garbanzo', href: '/recetas/hamburguesa-garbanzo' },
  ],
  veganas: [
    { name: 'Curry de garbanzo y espinacas', href: '/recetas/curry-garbanzo-espinacas' },
  ],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cat: string }>;
}): Promise<Metadata> {
  const { cat } = await params;
  const category = CATEGORIES.find((c) => c.key === cat);
  if (!category) return {};

  return {
    title: `Recetas de ${category.label} | NutriFit`,
    description: `Recetas de ${category.label.toLowerCase()} saludables y deportivas.`,
    alternates: { canonical: `${SITE_URL}/recetas/categoria/${cat}` },
  };
}

export default async function RecetasCategoriaPage({
  params,
}: {
  params: Promise<{ cat: string }>;
}) {
  const { cat } = await params;
  const category = CATEGORIES.find((c) => c.key === cat);
  const recipes = RECIPES_BY_CATEGORY[cat] ?? [];

  if (!category) {
    return null;
  }

  return (
    <section className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Inicio', href: '/' },
        { label: 'Recetas', href: '/recetas' },
        { label: category.label, href: `/recetas/categoria/${cat}` },
      ]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink tracking-tight sm:text-4xl">
          Recetas de {category.label}
        </h1>
        <p className="mt-2 text-muted-foreground">
          Explora nuestras recetas de {category.label.toLowerCase()}. Los valores
          nutricionales son estimaciones con fuente declarada.
        </p>
      </div>

      {recipes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((r) => (
            <RecipeCard
              key={r.name}
              name={r.name}
              category={category.label}
              href={r.href}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-line bg-paper p-8 text-center">
          <p className="text-muted-foreground">
            No hay recetas publicadas aún en esta categoría.
          </p>
        </div>
      )}
    </section>
  );
}

const CATEGORIES = [
  { key: 'desayunos', label: 'Desayunos' },
  { key: 'almuerzos', label: 'Almuerzos' },
  { key: 'cenas', label: 'Cenas' },
  { key: 'snacks', label: 'Snacks' },
  { key: 'batidos', label: 'Batidos' },
  { key: 'postres-saludables', label: 'Postres saludables' },
  { key: 'comidas-economicas', label: 'Comidas económicas' },
  { key: 'altas-en-proteina', label: 'Altas en proteína' },
  { key: 'vegetarianas', label: 'Vegetarianas' },
  { key: 'veganas', label: 'Veganas' },
  { key: 'meal-prep', label: 'Meal prep' },
  { key: 'alimentacion-deportiva', label: 'Alimentación deportiva' },
];
