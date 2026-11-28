import type { Product } from '@/types';
import { formatPrice } from '@/lib/utils';

/**
 * Precio por 100 g de proteína, calculado desde los datos declarados en la
 * ficha del producto. Es la métrica que usan las guías serias de Chile y la
 * que mejor citan los asistentes: compara proteína real, no gramos de polvo.
 *
 * Regla importante: si la ficha no declara porciones y proteína por porción,
 * el resultado es `null`. Nunca se estima ni se rellena con un valor típico.
 * Tampoco se usan rangos ("24–27 g") como si fueran una dosis exacta.
 */

const SERVINGS = /porciones por envase|servicios|porciones/i;
const PROTEIN_PER_SERVING = /prote[ií]nas?\s+por\s+porci[oó]n|prote[ií]na\s+por\s+servicio|prote[ií]nas?\s+por\s+servicio/i;
const PLAIN_PROTEIN = /^prote[ií]nas?$/i;
const SERVING_SIZE = /^porci[oó]n$|^servicio$/i;
const RANGE = /\d+\s*[–—-]\s*\d+/;

function findValue(product: Product, pattern: RegExp) {
  return product.nutrientes?.find(([label]) => pattern.test(label.trim()))?.[1];
}

function toNumber(value: string | undefined): number | null {
  if (!value || RANGE.test(value)) return null;
  const match = value.match(/\d+(?:[.,]\d+)?/);
  if (!match) return null;
  const parsed = Number(match[0].replace(',', '.'));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export type ProteinPrice = {
  servings: number | null;
  proteinPerServing: number | null;
  totalProteinGrams: number | null;
  /** CLP por cada 100 g de proteína, redondeado. `null` si no es computable. */
  per100g: number | null;
};

export function getProteinPrice(product: Product): ProteinPrice {
  const servings = toNumber(findValue(product, SERVINGS));
  const explicitProtein = toNumber(findValue(product, PROTEIN_PER_SERVING));

  // Algunas fichas declaran «Porción: 30 g» y «Proteínas: 25 g» por separado.
  // En ese caso el valor de proteínas corresponde a esa porción.
  const hasServingSize = Boolean(findValue(product, SERVING_SIZE));
  const plainProtein = hasServingSize ? toNumber(findValue(product, PLAIN_PROTEIN)) : null;
  const proteinPerServing = explicitProtein ?? plainProtein;

  const totalProteinGrams =
    servings !== null && proteinPerServing !== null ? servings * proteinPerServing : null;

  const per100g =
    product.price > 0 && totalProteinGrams !== null && totalProteinGrams > 0
      ? Math.round((product.price / totalProteinGrams) * 100)
      : null;

  return { servings, proteinPerServing, totalProteinGrams, per100g };
}

/** Texto listo para tablas: nunca muestra NaN ni `undefined`. */
export function formatProteinPrice(product: Product): string {
  const { per100g } = getProteinPrice(product);
  return per100g === null ? 'No declarado' : formatPrice(per100g);
}
