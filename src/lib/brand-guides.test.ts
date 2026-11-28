import { BLOG_POSTS, getPost } from '@/data/blog';
import { PRODUCTS } from '@/data/seed';
import { BRAND_COMPARISONS } from '@/lib/brand-comparisons';
import { INDEXABLE_BRANDS } from '@/lib/brands';
import { buildLlmsFull } from '@/lib/llms';
import { formatPrice } from '@/lib/utils';
import sitemap from '@/app/sitemap';

const GUIDE_SLUGS = [
  'fnl-vs-fullenergic',
  'rain-vs-fnl',
  'mejores-marcas-suplementos-chile',
];

describe('guías comparativas de marca', () => {
  it('las 3 guías existen y son answer-first', () => {
    for (const slug of GUIDE_SLUGS) {
      const post = getPost(slug);
      expect(post).toBeDefined();
      expect(post!.summary!.length).toBeGreaterThan(80);
      expect(post!.faq!.length).toBeGreaterThanOrEqual(3);
      expect(post!.blocks.some((b) => b.type === 'table')).toBe(true);
      expect(post!.keywords!.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('todos los productos recomendados existen en el catálogo', () => {
    for (const slug of GUIDE_SLUGS) {
      const post = getPost(slug)!;
      for (const productSlug of post.products ?? []) {
        expect(PRODUCTS.some((p) => p.slug === productSlug)).toBe(true);
      }
    }
  });

  it('todas las guías relacionadas existen', () => {
    for (const slug of GUIDE_SLUGS) {
      const post = getPost(slug)!;
      for (const related of post.related ?? []) {
        expect(BLOG_POSTS.some((p) => p.slug === related)).toBe(true);
      }
    }
  });

  it('los precios citados coinciden con el catálogo', () => {
    const text = GUIDE_SLUGS.map((slug) => JSON.stringify(getPost(slug)!.blocks)).join(' ');
    const bySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug)!.price;
    const cited = (slug: string) => expect(text).toContain(formatPrice(bySlug(slug)));
    cited('fullenergic-100-whey-protein-1kg');
    cited('whey-protein-fnl-947g-chocolate-suizo');
    cited('fullenergic-creatina-300g');
    cited('fnl-creatina-monohidratada-1kg-200-porciones-6-6-meses');
    cited('rain-oxido-nitrico-ultra-booster-1200-mg-60-capsulas');
    cited('ostrovit-100-whey-protein-700g-chocolate-dream');
  });

  it('los enlaces desde páginas de marca apuntan a guías reales', () => {
    for (const [brandSlug, links] of Object.entries(BRAND_COMPARISONS)) {
      expect(INDEXABLE_BRANDS.some((b) => b.slug === brandSlug)).toBe(true);
      for (const link of links) {
        const guideSlug = link.href.replace('/blog/', '');
        expect(getPost(guideSlug)).toBeDefined();
      }
    }
  });

  it('las guías llegan al sitemap y a llms-full', () => {
    const urls = sitemap().map((entry) => entry.url);
    const full = buildLlmsFull();
    for (const slug of GUIDE_SLUGS) {
      expect(urls).toContain(`https://nutrifitsuplementos.cl/blog/${slug}`);
      expect(full).toContain(`/blog/${slug}`);
      expect(full).toContain(getPost(slug)!.summary);
    }
  });
});
