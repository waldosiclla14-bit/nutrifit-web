import { PRODUCTS } from '@/data/seed';
import { getProductFaqs } from '@/lib/product-faqs';
import { formatPrice } from '@/lib/utils';
import { siteConfig } from '@/lib/site-config';
import { buildLlmsFull } from '@/lib/llms';

describe('FAQ de todo el catálogo', () => {
  it('cada producto tiene al menos 3 preguntas con respuesta', () => {
    for (const product of PRODUCTS) {
      const faqs = getProductFaqs(product);
      expect(faqs.length).toBeGreaterThanOrEqual(3);
      for (const [q, a] of faqs) {
        expect(q.trim().endsWith('?')).toBe(true);
        expect(a.trim().length).toBeGreaterThan(20);
      }
    }
  });

  it('no filtra valores rotos ni placeholders', () => {
    for (const product of PRODUCTS) {
      const text = JSON.stringify(getProductFaqs(product));
      expect(text).not.toContain('undefined');
      expect(text).not.toContain('[object Object]');
      expect(text).not.toContain('NaN');
    }
  });

  it('respeta las FAQ redactadas a mano cuando existen', () => {
    const whey = PRODUCTS.find((p) => p.id === 4)!;
    expect(getProductFaqs(whey)).toEqual(whey.faqs);
  });

  it('usa el modo de uso real del producto en la respuesta', () => {
    const berberina = PRODUCTS.find((p) => p.id === 10)!;
    const faqs = getProductFaqs(berberina);
    expect(faqs[0][1]).toContain(berberina.modoUso.slice(0, 30));
  });

  it('usa las tarifas y garantía de siteConfig, nunca números sueltos', () => {
    const creatina = PRODUCTS.find((p) => p.id === 22)!;
    const text = JSON.stringify(getProductFaqs(creatina));
    expect(text).toContain(formatPrice(siteConfig.delivery.metroFee));
    expect(text).toContain(String(siteConfig.warranty.days));
  });

  it('llms-full contiene las FAQ de todos los productos', () => {
    const full = buildLlmsFull();
    for (const product of PRODUCTS) {
      expect(full).toContain(`/productos/${product.slug}`);
      for (const [question] of getProductFaqs(product)) {
        expect(full).toContain(question);
      }
    }
  });

  it('avisa la cafeína solo cuando el producto la declara', () => {
    const quemador = PRODUCTS.find((p) => p.id === 17)!;
    const omega = PRODUCTS.find((p) => p.id === 9)!;
    expect(JSON.stringify(getProductFaqs(quemador))).toContain('cafeína');
    expect(JSON.stringify(getProductFaqs(omega)).toLowerCase()).not.toContain('contiene cafe');
  });
});
