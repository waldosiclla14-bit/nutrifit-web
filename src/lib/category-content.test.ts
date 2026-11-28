import { CATEGORIES, GOALS, PRODUCTS } from '@/data/seed';
import { BLOG_POSTS } from '@/data/blog';
import { CATEGORY_CONTENT, getCategoryContent } from '@/lib/category-content';

describe('contenido de las páginas de categoría', () => {
  it('todas las categorías tienen respuesta, guía y al menos 3 FAQ', () => {
    for (const category of CATEGORIES) {
      const content = getCategoryContent(category.key);
      expect(content).toBeDefined();
      expect(content!.answer.length).toBeGreaterThan(40);
      expect(content!.intro.length).toBeGreaterThan(40);
      expect(content!.tips.length).toBeGreaterThanOrEqual(2);
      expect(content!.faq.length).toBeGreaterThanOrEqual(3);
      for (const [q, a] of content!.faq) {
        expect(q.trim().endsWith('?')).toBe(true);
        expect(a.trim().length).toBeGreaterThan(30);
      }
    }
  });

  it('no hay categorías con contenido huérfano', () => {
    for (const key of Object.keys(CATEGORY_CONTENT)) {
      expect(CATEGORIES.some((c) => c.key === key)).toBe(true);
    }
  });

  it('los enlaces internos apuntan a guías y objetivos existentes', () => {
    for (const content of Object.values(CATEGORY_CONTENT)) {
      if (content.guide) {
        expect(BLOG_POSTS.some((p) => p.slug === content.guide)).toBe(true);
      }
      if (content.goal) {
        expect(GOALS[content.goal]).toBeDefined();
      }
    }
  });

  it('no filtra valores rotos ni placeholders', () => {
    const text = JSON.stringify(CATEGORY_CONTENT);
    expect(text).not.toContain('undefined');
    expect(text).not.toContain('[object Object]');
    expect(text).not.toContain('medicales');
    expect(text).not.toContain('commentario');
  });

  it('cada categoría con productos puede mostrar su tabla de precios', () => {
    for (const category of CATEGORIES) {
      const items = PRODUCTS.filter((p) => p.category === category.key);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        expect(Number.isFinite(item.price)).toBe(true);
      }
    }
  });
});
