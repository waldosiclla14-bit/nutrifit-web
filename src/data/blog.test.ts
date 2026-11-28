import { BLOG_POSTS, getPost } from '@/data/blog';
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

describe('guías nuevas con foco en Chile', () => {
  const slugs = [
    'como-tomar-whey-protein-chile',
    'omega-3-cuanto-epa-dha-tomar-chile',
    'proteina-vegana-vs-whey-chile',
    'bcaa-vs-whey-chile',
  ];

  it.each(slugs)('%s responde primero, cita una fuente y enlaza solo slugs existentes', (slug) => {
    const post = getPost(slug)!;
    expect(post).toBeDefined();
    expect(post.summary).toContain('Chile');
    expect(post.faq!.length).toBeGreaterThanOrEqual(4);
    expect(
      post.blocks.some(
        (block) =>
          block.type === 'p' &&
          /https:\/\/(link\.springer\.com|www\.efsa\.europa\.eu|www\.ispch\.cl)/.test(block.text),
      ),
    ).toBe(true);

    for (const productSlug of post.products ?? []) {
      expect(PRODUCTS.some((p) => p.slug === productSlug)).toBe(true);
    }
    for (const relatedSlug of post.related ?? []) {
      expect(BLOG_POSTS.some((p) => p.slug === relatedSlug)).toBe(true);
    }
  });

  it.each(slugs)('%s usa precios reales en pesos y contexto local', (slug) => {
    const post = getPost(slug)!;
    const text = [post.summary ?? '', ...post.blocks.map((block) => JSON.stringify(block))].join(' ');
    expect(text).toMatch(/(pesos chilenos|CLP|\$)/);
    expect(text).toMatch(/Metro de Santiago|catálogo chileno|catálogo local/);
    expect(text).toContain('https://www.ispch.cl/rnt/');
  });

  it('la guía de cómo tomar whey usa la tabla calculada y la dosis de la ISSN', () => {
    const post = getPost('como-tomar-whey-protein-chile')!;
    const table = post.blocks.find(
      (block): block is Extract<BlogBlock, { type: 'table' }> =>
        block.type === 'table' && block.head.includes('Precio / 100 g proteína'),
    )!;

    expect(table.rows.length).toBeGreaterThan(0);
    expect(post.blocks.some((block) => block.type === 'p' && block.text.includes('200–250 ml'))).toBe(
      true,
    );
    expect(
      post.blocks.some(
        (block) => block.type === 'p' && block.text.includes('https://link.springer.com/article/10.1186/s12970-017-0177-8'),
      ),
    ).toBe(true);
  });

  it('la guía de omega-3 respeta lo declarado y calcula el costo diario del producto local', () => {
    const post = getPost('omega-3-cuanto-epa-dha-tomar-chile')!;
    const table = post.blocks.find(
      (block): block is Extract<BlogBlock, { type: 'table' }> =>
        block.type === 'table' && block.head.includes('EPA + DHA declarados'),
    )!;
    const premium = PRODUCTS.find((p) => p.slug === 'fnl-omega-3-premium-800mg-epa-400mg-dha-60-capsulas')!;
    const veggie = PRODUCTS.find((p) => p.slug === 'fnl-omega-veggie-60-softgel-omega-3-vegetal')!;

    expect(table.rows[0][2]).toBe('800 mg EPA + 400 mg DHA = 1.200 mg');
    expect(table.rows[0][3]).toBe(formatPrice(premium.price));
    expect(table.rows[0][4]).toContain(formatPrice(Math.round(premium.price / 30)));
    expect(table.rows[1][3]).toBe(formatPrice(veggie.price));
    expect(table.rows[1][2]).toContain('No declarado');
    expect(table.rows[1][4]).toBe('No declarado');
    expect(post.summary).toContain(formatPrice(premium.price));
    expect(post.summary).toContain(formatPrice(veggie.price));
  });

  it('la guía vegana calcula el precio por porción sin inventar porciones', () => {
    const post = getPost('proteina-vegana-vs-whey-chile')!;
    const table = post.blocks.find(
      (block): block is Extract<BlogBlock, { type: 'table' }> =>
        block.type === 'table' && block.head.includes('Precio / porción'),
    )!;
    const slugs = [
      'fullenergic-100-vegan-protein-cookies-cream-1kg',
      'fnl-vegan-protein-900g-proteina-vegana',
    ];

    expect(table.rows).toHaveLength(2);
    slugs.forEach((slug, index) => {
      const product = PRODUCTS.find((p) => p.slug === slug)!;
      expect(table.rows[index][0]).toBe(product.name);
      expect(table.rows[index][3]).toBe(formatPrice(product.price));
      expect(table.rows[index][4]).toMatch(/^≈\$/);
    });
    expect(
      post.blocks.some(
        (block) => block.type === 'p' && block.text.includes('https://link.springer.com/article/10.1186/s12970-014-0064-5'),
      ),
    ).toBe(true);
  });

  it('la guía BCAA distingue proteína completa de perfil de aminoácidos', () => {
    const post = getPost('bcaa-vs-whey-chile')!;
    const bcaa = PRODUCTS.find((p) => p.slug === 'fnl-bcaa-amino-180-capsulas')!;
    const table = post.blocks.find((block): block is Extract<BlogBlock, { type: 'table' }> => block.type === 'table')!;

    expect(table.rows[0][0]).toBe(bcaa.name);
    expect(table.rows[0][1]).toContain('No declarado');
    expect(table.rows[0][3]).toBe(formatPrice(bcaa.price));
    expect(
      post.blocks.some(
        (block) => block.type === 'p' && block.text.includes('https://link.springer.com/article/10.1186/s12970-017-0184-9'),
      ),
    ).toBe(true);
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
