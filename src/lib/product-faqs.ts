import type { Product } from '@/types';
import { formatPrice } from '@/lib/utils';
import { siteConfig } from '@/lib/site-config';

type Faq = [string, string];

const BRAND_PREFIX =
  /^(FullEnergic|FNL|Rain|Natural Medix|Eco Naturales|OstroVit|Ultimate Nutrition|Keep|Maya Verra)\s+/i;
// Estas filas son dosis, no presentación: no deben responder "¿cuánto trae?".
const DOSAGE_LABEL = /porci[oó]n diaria|dosis diaria|por porci[oó]n|por servicio|diaria/i;

/** Nombre corto para no repetir marca, peso y presentación en cada pregunta. */
function shortName(product: Product): string {
  const name = product.name
    .replace(BRAND_PREFIX, '')
    .replace(/\s*[–—-]\s*\d+.*$/, '')
    .replace(/\s+\d+(?:[.,]\d+)?\s*(?:kg|g|lb|ml|cc)\b.*$/i, '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return name.length > 42 ? `${name.slice(0, 40).trim()}…` : name || product.categoryLabel;
}

function nutrient(product: Product, label: RegExp): string | null {
  return (
    product.nutrientes?.find(
      ([key, value]) => label.test(key) && !DOSAGE_LABEL.test(key) && !!value,
    )?.[1] ?? null
  );
}

/** Presentación real, leída de la tabla nutricional o del nombre del producto. */
function presentation(product: Product): string | null {
  const fromTable = nutrient(
    product,
    /presentaci[oó]n|contenido|porciones por envase|servicios|duraci[oó]n|meses?|capacidad/i,
  );
  if (fromTable) return /^\d+$/.test(fromTable) ? `${fromTable} porciones` : fromTable;
  const fromName = product.name.match(/\d+\s*(?:c[aá]psulas|softgel|tabletas|kg|g\b)/i);
  return fromName ? fromName[0] : null;
}

function ingredients(product: Product): string[] {
  if (product.ingredientes?.length) return product.ingredientes.slice(0, 5);
  return (product.nutrientes ?? [])
    .filter(([label]) => !DOSAGE_LABEL.test(label))
    .slice(0, 4)
    .map(([label, value]) => `${label}: ${value}`);
}

function deliveryFaq(): Faq {
  return [
    '¿Es original y cómo me lo entregan?',
    `Sí. En NutriFit vendemos productos originales, sellados y con su etiqueta. Entregamos en estaciones de Metro de Santiago por ${formatPrice(siteConfig.delivery.metroFee)} o a domicilio desde ${formatPrice(siteConfig.delivery.domicilioFeeFrom)}, coordinado por WhatsApp. Si el producto llega sin abrir y con el sello intacto, tienes ${siteConfig.warranty.days} días de garantía.`,
  ];
}

/**
 * FAQ visible para TODAS las fichas.
 *
 * - Si el producto trae `faqs` redactadas a mano, se usan tal cual.
 * - Si no, se construyen desde los datos reales: modo de uso, presentación,
 *   ingredientes y políticas de entrega/garantía. No se inventan beneficios,
 *   dosis ni resultados que no estén en la ficha.
 *
 * ProductDetail es un client component prerenderizado, así que este contenido
 * queda en el HTML inicial y puede ser leído por motores y asistentes.
 */
export function getProductFaqs(product: Product): Faq[] {
  if (product.faqs?.length) return product.faqs;

  const name = shortName(product);
  const faqs: Faq[] = [];
  const modoUso = product.modoUso?.trim();
  const isAccessory = product.category === 'accesorios';

  if (modoUso) {
    faqs.push([
      `¿Cómo se ${isAccessory ? 'usa' : 'toma'} ${name}?`,
      `Según el modo de uso indicado por el fabricante: ${modoUso.endsWith('.') ? modoUso : `${modoUso}.`}`,
    ]);
  }

  if (isAccessory) {
    const capacidad = nutrient(product, /capacidad/i);
    const cierre = nutrient(product, /cierre/i);
    if (capacidad || cierre) {
      faqs.push([
        `¿Qué capacidad y cierre tiene ${name}?`,
        [capacidad ? `Capacidad: ${capacidad}` : '', cierre ? `Cierre: ${cierre}` : '']
          .filter(Boolean)
          .join('. ')
          .concat('.'),
      ]);
    }
    const surtido = /surtido/i.test(product.name)
      ? ' Al ser un surtido, el color o diseño puede variar: indícanos tu preferencia en los comentarios del pedido.'
      : '';
    faqs.push([
      `¿Qué incluye ${name}?`,
      `Se entrega ${product.name.toLowerCase()}.${surtido} Sus características están detalladas en la tabla de esta ficha.`,
    ]);
  } else {
    const present = presentation(product);
    if (present) {
      faqs.push([
        `¿Cuánto dura o cuántas porciones trae ${name}?`,
        `Presentación: ${present}. La porción diaria está en la sección «Modo de uso» de esta ficha: con esa información puedes calcular cuánto te durará el envase.`,
      ]);
    }
    const list = ingredients(product);
    if (list.length) {
      faqs.push([
        `¿Qué contiene ${name}?`,
        `Los ingredientes o componentes declarados son: ${list.join(', ')}. La lista completa está en la sección de composición de esta ficha. Si tienes alergias o tomas medicamentos, revísala antes de comprar.`,
      ]);
    }
  }

  faqs.push(deliveryFaq());

  const ingredientText = `${product.ingredientes?.join(' ') ?? ''} ${product.desc ?? ''}`;
  if (/cafe[ií]na/i.test(ingredientText)) {
    faqs.push([
      '¿Contiene cafeína? ¿A qué hora conviene tomarlo?',
      'Sí, esta fórmula declara cafeína entre sus ingredientes. Si eres sensible a los estimulantes, evita tomarlo cerca de la hora de dormir y consulta a un profesional si tomas medicamentos o tienes alguna condición médica.',
    ]);
  }

  return faqs;
}
