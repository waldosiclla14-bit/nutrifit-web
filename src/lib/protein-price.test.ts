import { PRODUCTS } from '@/data/seed';
import { formatPrice } from '@/lib/utils';
import { formatProteinPrice, getProteinPrice } from '@/lib/protein-price';

const base = PRODUCTS[0];

function productWith(nutrientes: Array<[string, string]>, price = 86_500) {
  return { ...base, price, nutrientes };
}

describe('getProteinPrice', () => {
  it('calcula precio por 100 g de proteína desde porciones y proteína declaradas', () => {
    const result = getProteinPrice(
      productWith([
        ['Porciones por envase', '80'],
        ['Proteínas por porción', '25 g'],
      ]),
    );

    expect(result).toEqual({
      servings: 80,
      proteinPerServing: 25,
      totalProteinGrams: 2000,
      per100g: 4325,
    });
  });

  it('acepta «Porción» + «Proteínas» cuando la dosis se declara por separado', () => {
    const result = getProteinPrice(
      productWith([
        ['Porciones por envase', '80'],
        ['Porción', '30 g'],
        ['Proteínas', '25 g'],
      ]),
    );

    expect(result.per100g).toBe(4325);
  });

  it('no estima cuando la ficha da un rango en vez de una dosis', () => {
    const result = getProteinPrice(
      productWith([
        ['Porciones por envase', '30'],
        ['Proteínas', '24–27 g'],
      ]),
    );

    expect(result.proteinPerServing).toBeNull();
    expect(result.per100g).toBeNull();
  });

  it('devuelve null si faltan porciones o proteína', () => {
    expect(getProteinPrice(productWith([['Proteínas', '25 g']])).per100g).toBeNull();
    expect(getProteinPrice(productWith([['Porciones por envase', '80']])).per100g).toBeNull();
    expect(getProteinPrice(productWith([], 0)).per100g).toBeNull();
  });

  it('formatea sin NaN ni undefined', () => {
    const computable = productWith([
      ['Porciones por envase', '80'],
      ['Proteínas por porción', '25 g'],
    ]);

    expect(formatProteinPrice(computable)).toBe(formatPrice(4325));
    expect(formatProteinPrice(productWith([]))).toBe('No declarado');
  });
});
