import { PRODUCTS } from '@/data/seed';
import { formatPrice } from '@/lib/utils';
import {
  formatCreatineMonthly,
  formatCreatinePerGram,
  getCreatinePrice,
} from '@/lib/creatine-price';

const base = PRODUCTS[0];

function productWith(nutrientes: Array<[string, string]>, price = 15_000) {
  return { ...base, price, nutrientes };
}

describe('getCreatinePrice', () => {
  it('calcula costo por gramo y por mes desde porciones y dosis declaradas', () => {
    const result = getCreatinePrice(
      productWith([
        ['Creatina por porción', '5 g'],
        ['Porciones', '60 por porción de 5 g'],
      ]),
    );

    expect(result).toEqual({
      servings: 60,
      gramsPerServing: 5,
      totalGrams: 300,
      perGram: 50,
      monthlyCost: 7500,
    });
  });

  it('acepta coma decimal y gramos dentro de la etiqueta de porciones', () => {
    const result = getCreatinePrice(
      productWith([
        ['Creatina monohidratada (por porción de 5g)', '5,0 g'],
        ['Porciones por envase', '200 (5g c/u)'],
      ], 29_990),
    );

    expect(result.perGram).toBe(30);
    expect(result.monthlyCost).toBe(4499);
  });

  it('no deja que un rango de dosis reemplace a la dosis declarada', () => {
    const result = getCreatinePrice(
      productWith([
        ['Dosis diaria', '3–5 g (1 scoop)'],
        ['Porciones', '60 porciones de 5 g'],
      ], 14_000),
    );

    expect(result.gramsPerServing).toBe(5);
    expect(result.perGram).toBe(47);
    expect(result.monthlyCost).toBe(7000);
  });

  it('devuelve null si faltan porciones o gramos', () => {
    expect(getCreatinePrice(productWith([['Creatina por porción', '5 g']])).perGram).toBeNull();
    expect(getCreatinePrice(productWith([['Porciones', '60']])).perGram).toBeNull();
    expect(getCreatinePrice(productWith([], 0)).monthlyCost).toBeNull();
  });

  it('formatea sin NaN ni undefined', () => {
    const computable = productWith([
      ['Creatina por porción', '5 g'],
      ['Porciones', '60 por porción de 5 g'],
    ]);

    expect(formatCreatinePerGram(computable)).toBe(formatPrice(50));
    expect(formatCreatineMonthly(computable)).toBe(formatPrice(7500));
    expect(formatCreatinePerGram(productWith([]))).toBe('No declarado');
    expect(formatCreatineMonthly(productWith([]))).toBe('No declarado');
  });
});
