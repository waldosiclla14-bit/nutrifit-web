import type { Product } from '@/types';
import { formatPrice } from '@/lib/utils';

/**
 * Costo real de creatina monohidratada por gramo y por mes.
 *
 * La comparación honesta no es el precio del envase, sino cuántos gramos de
 * creatina entrega y cuánto cuesta mantener 5 g/día (150 g al mes). Los datos
 * salen de las fichas: si no hay porciones o gramos declarados, el resultado
 * es `null` y la tabla muestra «No declarado».
 */

const SERVINGS = /^porciones(?: por envase)?\b|^servicios\b/i;
const CREATINE_PER_SERVING = /^creatina(?: monohidratada)?\b|^creatina por porción\b/i;
const RANGE = /\d+\s*[–—-]\s*\d+/;
const GRAMS_IN_VALUE = /(\d+(?:[.,]\d+)?)\s*g\b/i;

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

function gramsPerServingFrom(product: Product): number | null {
  const explicit = toNumber(findValue(product, CREATINE_PER_SERVING));
  if (explicit !== null) return explicit;

  // Varias fichas declaran «60 porciones de 5 g» o «200 (5g c/u)». El primer
  // número son las porciones; el que va seguido de «g» es la dosis real.
  const servingsValue = findValue(product, SERVINGS);
  const match = servingsValue?.match(GRAMS_IN_VALUE);
  if (!match || RANGE.test(servingsValue!)) return null;
  const parsed = Number(match[1].replace(',', '.'));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export type CreatinePrice = {
  servings: number | null;
  gramsPerServing: number | null;
  totalGrams: number | null;
  /** CLP por gramo de creatina, redondeado. */
  perGram: number | null;
  /** CLP por 30 días a 5 g/día (150 g), redondeado. */
  monthlyCost: number | null;
};

export function getCreatinePrice(product: Product): CreatinePrice {
  const servings = toNumber(findValue(product, SERVINGS));
  const gramsPerServing = gramsPerServingFrom(product);
  const totalGrams = servings !== null && gramsPerServing !== null ? servings * gramsPerServing : null;

  const perGram =
    product.price > 0 && totalGrams !== null && totalGrams > 0
      ? Math.round(product.price / totalGrams)
      : null;

  const monthlyCost =
    product.price > 0 && totalGrams !== null && totalGrams > 0
      ? Math.round((product.price / totalGrams) * 150)
      : null;

  return { servings, gramsPerServing, totalGrams, perGram, monthlyCost };
}

function format(value: number | null): string {
  return value === null ? 'No declarado' : formatPrice(value);
}

export function formatCreatinePerGram(product: Product): string {
  return format(getCreatinePrice(product).perGram);
}

export function formatCreatineMonthly(product: Product): string {
  return format(getCreatinePrice(product).monthlyCost);
}
