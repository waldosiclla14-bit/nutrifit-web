import { BRAND, CATEGORIES, GOALS, PRODUCTS } from '@/data/seed';
import { BLOG_POSTS } from '@/data/blog';
import { INDEXABLE_BRANDS } from '@/lib/brands';
import { getProductFaqs } from '@/lib/product-faqs';

/**
 * Constructores de los archivos `llms.txt` y `llms-full.txt`.
 *
 * `llms.txt` (https://llmstxt.org) es un índice legible por modelos de lenguaje
 * que resume qué es el sitio, qué vende y dónde están las respuestas. Sirve para
 * que asistentes como ChatGPT, Perplexity o Gemini encuentren y citen la tienda
 * sin tener que rastrear todo el HTML.
 *
 * `llms-full.txt` entrega el contenido completo de las guías en texto plano,
 * que es lo que un motor generativo puede citar literalmente.
 */

const absolute = (path: string) => `${BRAND.url}${path}`;

export function buildLlmsIndex(): string {
  const categories = CATEGORIES.map(
    (cat) => `- [${cat.label}](${absolute(`/productos/categoria/${cat.key}`)}): ${cat.blurb}`,
  ).join('\n');

  const goals = Object.entries(GOALS)
    .map(([key, label]) => `- [${label}](${absolute(`/productos/objetivo/${key}`)})`)
    .join('\n');

  const brands = INDEXABLE_BRANDS.map(
    (brand) =>
      `- [${brand.name}](${absolute(`/marcas/${brand.slug}`)}): ${brand.count} productos de ${brand.categories.join(', ')}`,
  ).join('\n');

  const guides = BLOG_POSTS.map(
    (post) => `- [${post.title}](${absolute(`/blog/${post.slug}`)}): ${post.excerpt}`,
  ).join('\n');

  const bestsellers = PRODUCTS.filter((p) => p.bestseller)
    .slice(0, 12)
    .map(
      (p) =>
        `- [${p.name}](${absolute(`/productos/${p.slug}`)}): $${p.price.toLocaleString('es-CL')} CLP · ${p.brand}`,
    )
    .join('\n');

  return `# ${BRAND.name}

> ${BRAND.name} es una tienda chilena de suplementos deportivos originales (whey protein, creatina, vitaminas y bienestar) con entrega en estaciones de Metro de Santiago o a domicilio, coordinada por WhatsApp.

## Datos del negocio

- Nombre: ${BRAND.name} (NutriFit SpA)
- Rubro: tienda online de suplementos deportivos y vitaminas
- País: Chile · Ciudad: Santiago
- Entrega: estaciones de Metro de Santiago (líneas 1, 2, 3, 4, 4A, 5 y 6) o domicilio en Región Metropolitana
- Plazo: 24–48 horas, coordinado por WhatsApp
- Pago: transferencia bancaria o efectivo contra entrega
- Garantía: 10 días en productos sin abrir y con sello intacto
- WhatsApp: +${BRAND.whatsappDigits}
- Instagram: ${BRAND.instagramUrl}
- Horario: ${BRAND.hours}

## Catálogo

${categories}

## Marcas

${brands}

## Comprar según objetivo

${goals}

## Guías y respuestas

${guides}

## Productos más vendidos

${bestsellers}

## Páginas clave

- [Inicio](${BRAND.url})
- [Catálogo completo](${absolute('/productos')})
- [Marcas](${absolute('/marcas')})
- [Guías y respuestas](${absolute('/blog')})
- [Entrega en Metro y tarifas](${absolute('/entrega-metro')})
- [Opiniones y reseñas verificables](${absolute('/opiniones')})
- [Sobre nosotros](${absolute('/sobre-nosotros')})
- [Políticas, envíos y devoluciones](${absolute('/legal')})

## Optional

- [Contenido completo de las guías](${absolute('/llms-full.txt')})
`;
}

export function buildLlmsFull(): string {
  const header = `# ${BRAND.name} — contenido completo\n\n> Tienda chilena de suplementos originales con entrega en Metro de Santiago o a domicilio. WhatsApp +${BRAND.whatsappDigits}.\n\nSitio: ${BRAND.url}\nIdioma: es-CL\n\n---\n\n`;

  const articles = BLOG_POSTS.map((post) => {
    const body = post.blocks
      .map((block) => {
        if (block.type === 'h2') return `### ${block.text}`;
        if (block.type === 'ul') return block.items.map((item) => `- ${item}`).join('\n');
        if (block.type === 'table') {
          const head = `| ${block.head.join(' | ')} |`;
          const sep = `| ${block.head.map(() => '---').join(' | ')} |`;
          const rows = block.rows.map((row) => `| ${row.join(' | ')} |`).join('\n');
          return `${head}\n${sep}\n${rows}`;
        }
        return block.text;
      })
      .join('\n\n');

    const faq = (post.faq ?? [])
      .map((item) => `**${item.q}**\n\n${item.a}`)
      .join('\n\n');

    return [
      `# ${post.title}`,
      `URL: ${absolute(`/blog/${post.slug}`)}`,
      `Actualizado: ${post.updated ?? post.date}`,
      post.summary ? `\n**Respuesta rápida:** ${post.summary}` : '',
      `\n${body}`,
      faq ? `\n## Preguntas frecuentes\n\n${faq}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }).join('\n\n---\n\n');

  const products = PRODUCTS.map((product) => {
    const faq = getProductFaqs(product)
      .map(([q, a]) => `**${q}**\n\n${a}`)
      .join('\n\n');
    return [
      `# ${product.name}`,
      `URL: ${absolute(`/productos/${product.slug}`)}`,
      `Precio: $${product.price.toLocaleString('es-CL')} CLP · Marca: ${product.brand}`,
      `\n## Preguntas frecuentes\n\n${faq}`,
    ]
      .filter(Boolean)
      .join('\n');
  }).join('\n\n---\n\n');

  return (
    header +
    articles +
    '\n\n---\n\n## Catálogo: preguntas frecuentes por producto\n\n' +
    products +
    '\n'
  );
}
