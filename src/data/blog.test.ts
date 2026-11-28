import { getPost } from '@/data/blog';
import { PRODUCTS } from '@/data/seed';
import type { BlogBlock } from '@/types';
import { formatPrice } from '@/lib/utils';
import { formatProteinPrice } from '@/lib/protein-price';
import { formatCreatineMonthly, formatCreatinePerGram } from '@/lib/creatine-price';

describe('guía de precio de whey protein', () => {
  const post = getPost('precio-whey-protein-chile-2026')!;

  it('incluye una tabla calculada desde las fichas del catálogo', () => {
    const table = post.blocks.find(
      (block): block is Extract<BlogBlock, { type: 'table' }> =>
        block.type === 'table' && block.head.includes('Precio / 100 g proteína'),
    );

    expect(table).toBeDefined();
    expect(table!.rows.length).toBeGreaterThan(0);

    for (const row of table!.rows) {
      const product = PRODUCTS.find((p) => p.name === row[0]);
      expect(product).toBeDefined();
      expect(row[1]).toBe(formatPrice(product!.price));
      expect(row[2]).toBe(formatProteinPrice(product!));
    }
  });

  it('declara explícitamente el conflicto de interés', () => {
    expect(
      post.blocks.some(
        (block) => block.type === 'p' && block.text.includes('NutriFit vende estos productos'),
      ),
    ).toBe(true);
  });

  it('explica en la FAQ por qué aparece «No declarado»', () => {
    const faq = post.faq?.find((item) => item.q.includes('100 g de proteína'));

    expect(faq).toBeDefined();
    expect(faq!.a).toContain('No declarado');
  });
});

describe('guía de creatina', () => {
  const post = getPost('creatina-guia-completa')!;

  it('publica una tabla de costo por gramo y por mes calculada desde las fichas', () => {
    const table = post.blocks.find(
      (block): block is Extract<BlogBlock, { type: 'table' }> =>
        block.type === 'table' && block.head.includes('Costo / mes (5 g/día)'),
    );

    expect(table).toBeDefined();
    expect(table!.rows).toHaveLength(3);

    for (const row of table!.rows) {
      const product = PRODUCTS.find((p) => p.name === row[0]);
      expect(product).toBeDefined();
      expect(row[1]).toBe(formatPrice(product!.price));
      expect(row[2]).toBe(formatCreatinePerGram(product!));
      expect(row[3]).toBe(formatCreatineMonthly(product!));
    }
  });

  it('ordena la tabla por costo mensual y lo refleja en la respuesta corta', () => {
    const costs = post
      .blocks!.filter((block): block is Extract<BlogBlock, { type: 'table' }> => block.type === 'table')
      .flatMap((table) => table.rows.map((row) => row[3]))
      .map((value) => Number(value.replace(/[^\d]/g, '')));

    expect(costs).toEqual([...costs].sort((a, b) => a - b));
    expect(post.summary).toContain(formatPrice(Math.min(...costs)));
    expect(post.summary).toContain(formatPrice(Math.max(...costs)));
  });

  it('declara el conflicto de interés y explica el cálculo en la FAQ', () => {
    expect(
      post.blocks.some(
        (block) => block.type === 'p' && block.text.includes('NutriFit vende estos productos'),
      ),
    ).toBe(true);
    expect(post.faq?.some((item) => item.q.includes('costo por gramo'))).toBe(true);
  });
});

describe('fuentes verificables de las guías', () => {
  it('referencia el Registro Nacional de Trámites del ISP', () => {
    const post = getPost('como-saber-si-un-suplemento-es-original')!;

    expect(
      post.blocks.some(
        (block) => block.type === 'p' && block.text.includes('https://www.ispch.cl/rnt/'),
      ),
    ).toBe(true);
    expect(post.faq?.some((item) => item.a.includes('https://www.ispch.cl/rnt/'))).toBe(true);
  });

  it('cita el position stand de la ISSN en la guía de proteína', () => {
    const post = getPost('cuanta-proteina-tomar-al-dia')!;
    const source = 'https://link.springer.com/article/10.1186/s12970-017-0177-8';

    expect(
      post.blocks.some((block) => block.type === 'p' && block.text.includes(source)),
    ).toBe(true);
    expect(post.faq?.some((item) => item.a.includes(source))).toBe(true);
  });
});
