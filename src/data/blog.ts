import type { BlogPost, Product } from '@/types';
import { PRODUCTS } from '@/data/seed';
import { formatPrice } from '@/lib/utils';
import { formatProteinPrice } from '@/lib/protein-price';
import {
  formatCreatineMonthly,
  formatCreatinePerGram,
  getCreatinePrice,
} from '@/lib/creatine-price';

/**
 * Guías y respuestas de NutriFit.
 *
 * Cada artículo está escrito "answer-first": el `summary` responde la pregunta
 * del título en 2–3 frases, y luego el cuerpo la desarrolla con listas y tablas.
 * Ese formato es el que mejor citan Google AI Overviews, ChatGPT y Perplexity,
 * y también el que más convierte porque enlaza directo a productos del catálogo.
 *
 * Reglas de contenido:
 * - Sin promesas médicas ni de resultados garantizados.
 * - Dosis y rangos basados en consenso general de nutrición deportiva.
 * - Siempre cerrar con que no reemplaza la asesoría de un profesional.
 */
/**
 * Productos de whey comparados por precio por 100 g de proteína.
 * Los valores se calculan desde las fichas (porciones × proteína por porción),
 * así que nunca quedan desactualizados si cambia un precio o una dosis.
 */
const WHEY_PRICE_SLUGS = [
  'fullenergic-100-whey-protein-1kg',
  'whey-protein-fnl-947g-chocolate-suizo',
  'fnl-sport-nutrition-whey-protein-woman',
  'ostrovit-100-whey-protein-700g-chocolate-dream',
  'ultimate-nutrition-prostar-whey-protein-5-lb-sabor-banana',
];

const WHEY_PRICE_ROWS: string[][] = WHEY_PRICE_SLUGS.flatMap((slug) => {
  const product = PRODUCTS.find((p) => p.slug === slug);
  return product
    ? [[product.name, formatPrice(product.price), formatProteinPrice(product)]]
    : [];
});

const CREATINE_PRICE_PRODUCTS = [
  'fullenergic-creatina-300g',
  'eco-naturales-creatina-monohidratada-300g',
  'fnl-creatina-monohidratada-1kg-200-porciones-6-6-meses',
]
  .flatMap((slug) => PRODUCTS.filter((p) => p.slug === slug))
  .sort((a, b) => {
    const aCost = getCreatinePrice(a).monthlyCost;
    const bCost = getCreatinePrice(b).monthlyCost;
    return (aCost ?? Infinity) - (bCost ?? Infinity);
  });

const CREATINE_PRICE_ROWS: string[][] = CREATINE_PRICE_PRODUCTS.map((product: Product) => [
  product.name,
  formatPrice(product.price),
  formatCreatinePerGram(product),
  formatCreatineMonthly(product),
]);

const CREATINE_MONTHLY_COSTS = CREATINE_PRICE_PRODUCTS.map((product) =>
  getCreatinePrice(product).monthlyCost,
).filter((cost): cost is number => cost !== null);

const CREATINE_MONTHLY_RANGE = CREATINE_MONTHLY_COSTS.length
  ? `${formatPrice(Math.min(...CREATINE_MONTHLY_COSTS))} y ${formatPrice(Math.max(...CREATINE_MONTHLY_COSTS))}`
  : 'No declarado';

/**
 * Algunas fichas chilenas declaran las porciones en texto libre ("30 porciones
 * aprox."). Solo las usamos cuando el número es único: un rango ("25–28") se
 * marca como No declarado para no convertir una estimación en una dosis fija.
 */
function servingsFromDescription(product: Product): number | null {
  if (/\d+\s*[–—-]\s*\d+\s*porciones/i.test(product.desc ?? '')) return null;
  const match = product.desc?.match(/(\d+)\s*porciones/i);
  const servings = match ? Number(match[1]) : NaN;
  return Number.isFinite(servings) && servings > 0 ? servings : null;
}

function proteinGramsFromLabel(product: Product): number | null {
  const value = product.nutrientes?.find(
    ([label]) => /^prote[ií]nas?$/i.test(label.trim()),
  )?.[1];
  const match = value?.match(/\d+(?:[.,]\d+)?/);
  if (!match || /\d+\s*[–—-]\s*\d+/.test(match[0])) return null;
  const grams = Number(match[0].replace(',', '.'));
  return Number.isFinite(grams) && grams > 0 ? grams : null;
}

function pricePerDeclaredServing(product: Product): string {
  const servings = servingsFromDescription(product);
  return servings ? `≈${formatPrice(Math.round(product.price / servings))}` : 'No declarado';
}

const VEGAN_PROTEIN_PRODUCTS = [
  'fullenergic-100-vegan-protein-cookies-cream-1kg',
  'fnl-vegan-protein-900g-proteina-vegana',
]
  .flatMap((slug) => PRODUCTS.filter((p) => p.slug === slug));

const VEGAN_PROTEIN_ROWS: string[][] = VEGAN_PROTEIN_PRODUCTS.map((product) => [
  product.name,
  `${proteinGramsFromLabel(product) ?? 'No declarado'} g`,
  `${servingsFromDescription(product) ?? 'No declarado'}`,
  formatPrice(product.price),
  pricePerDeclaredServing(product),
]);

const OMEGA_PREMIUM = PRODUCTS.find(
  (p) => p.slug === 'fnl-omega-3-premium-800mg-epa-400mg-dha-60-capsulas',
)!;
const OMEGA_VEGGIE = PRODUCTS.find((p) => p.slug === 'fnl-omega-veggie-60-softgel-omega-3-vegetal')!;
const OMEGA_DAILY_COST = `${formatPrice(Math.round(OMEGA_PREMIUM.price / 30))} / día (≈30 días)`;

const BCAA_PRODUCT = PRODUCTS.find((p) => p.slug === 'fnl-bcaa-amino-180-capsulas')!;
const WHEY_FOR_TIMING = PRODUCTS.find((p) => p.slug === 'fullenergic-100-whey-protein-1kg')!;

/**
 * Las guías nuevas buscan el producto por nombre completo: si cambia el slug
 * al regenerar el catálogo, el enlace sigue apuntando a la ficha correcta.
 */
function productByName(name: string): Product {
  const product = PRODUCTS.find((p) => p.name === name);
  if (!product) throw new Error(`Producto del catálogo no encontrado: ${name}`);
  return product;
}

/** Costo diario usando solo días declarados en la ficha (nunca estimados). */
function dailyCost(product: Product, declaredDays: number): string {
  return Number.isFinite(declaredDays) && declaredDays > 0
    ? `≈${formatPrice(Math.round(product.price / declaredDays))} / día`
    : 'No declarado';
}

const BERBERINA = productByName('Rain Berberina 1000mg – 60 Cápsulas Vegetales');
const CITRULINA = productByName('Rain L-Citrulina Ultra Booster 1800mg – 90 Cápsulas');
const ARGININA = productByName('FNL L-Arginina 650 mg – 200 Cápsulas');
const NO_BOOSTER = productByName('Rain Óxido Nítrico Ultra Booster 1200 mg – 60 Cápsulas');
const COLAGENO = productByName('FNL Colágeno Hidrolizado 150 Cápsulas (2,5 meses)');
const WHEY_WOMAN = productByName('FNL Sport Nutrition Whey Protein Woman');
const CARNITINA = productByName('FNL L-Carnitina 90 Cápsulas 1500mg Sin Sabor');
const SHILAJIT = productByName('Rain Shilajit 500mg – 90 Cápsulas Vegetales');
const ASHWAGANDHA = productByName('FNL Ashwagandha 800mg + Vit B6 + Vit B12 – 90 Cápsulas');
const MELENA = productByName('FNL Melena de León 90 Cápsulas');
const ZMA = productByName('FNL ZMA Bestial – 90 Cápsulas');
const VITAMINA_C = productByName('FNL Vitamina C 1000mg Neutra / No Ácida 90 Cápsulas (3 meses)');
const VITAMINS_WOMAN = productByName('FNL Vitamins Woman 60 Cápsulas');
const FENOGRECO = productByName('Fenogreco Natural Medix');
const OREGANO = productByName('FNL Aceite de Orégano 60 Cápsulas Softgel');
const CREATINA = productByName('FullEnergic Creatina 300g');

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'precio-whey-protein-chile-2026',
    title: '¿Cuánto cuesta la whey protein en Chile? Precios 2026',
    excerpt:
      'Rangos reales de precio por kilo, por porción y por 100 g de proteína, qué los explica y cómo elegir sin pagar de más. Incluye tabla comparativa 2026.',
    category: 'Precios',
    readTime: '6 min',
    date: '2026-11-18',
    updated: '2026-11-27',
    summary:
      'En Chile, la whey protein concentrada de 1 kg cuesta entre $16.000 y $32.000, y la aislada entre $28.000 y $48.000. Lo que realmente importa no es el precio del envase sino el precio por 100 g de proteína real: comparamos nuestro catálogo con esa métrica y marcamos los datos que la ficha no declara.',
    keywords: [
      'precio whey protein chile',
      'cuánto cuesta la proteína',
      'whey protein barata chile',
      'proteína precio por porción',
    ],
    products: [
      'fullenergic-100-whey-protein-1kg',
      'fullenergic-100-vegan-protein-cookies-cream-1kg',
      'ostrovit-100-whey-protein-700g-chocolate-dream',
      'fnl-creatina-monohidratada-1kg-200-porciones-6-6-meses',
    ],
    related: ['que-proteina-elegir', 'cuanta-proteina-tomar-al-dia', 'donde-comprar-suplementos-santiago'],
    blocks: [
      {
        type: 'p',
        text: 'El precio de la whey protein en Chile depende de tres cosas: el tipo de proteína (concentrada, aislada o hidrolizada), el tamaño del envase y el canal de venta. Un mismo producto puede costar 40% más en una gran tienda que en una tienda especializada que importa directo.',
      },
      { type: 'h2', text: 'Precios de referencia en Chile (2026)' },
      {
        type: 'table',
        head: ['Formato', 'Tipo', 'Precio típico', 'Precio por porción'],
        rows: [
          ['450 g (1 lb)', 'Concentrada', '$12.000 – $22.000', '$600 – $900'],
          ['1 kg', 'Concentrada', '$16.000 – $32.000', '$570 – $900'],
          ['1 kg', 'Aislada (WPI)', '$28.000 – $48.000', '$1.000 – $1.500'],
          ['2,27 kg (5 lb)', 'Concentrada', '$38.000 – $60.000', '$550 – $800'],
          ['2,27 kg (5 lb)', 'Aislada (WPI)', '$55.000 – $90.000', '$900 – $1.300'],
        ],
      },
      {
        type: 'p',
        text: 'Regla simple: divide el precio del envase por la cantidad de porciones que indica la etiqueta. Para ir un paso más allá, divide ese resultado por los gramos de proteína de cada porción y multiplica por 100. Así comparas proteína real y no gramos de polvo.',
      },
      { type: 'h2', text: 'Precio por 100 g de proteína en nuestro catálogo' },
      {
        type: 'table',
        head: ['Producto', 'Precio envase', 'Precio / 100 g proteína'],
        rows: WHEY_PRICE_ROWS,
      },
      {
        type: 'p',
        text: 'Calculado desde las fichas vigentes: precio ÷ (porciones × proteína por porción) × 100. Cuando la ficha no declara porciones o entrega un rango en vez de una dosis, mostramos «No declarado» en lugar de estimar.',
      },
      {
        type: 'p',
        text: 'Aviso de transparencia: NutriFit vende estos productos. Esta tabla compara solo nuestro catálogo, no es un ranking independiente del mercado chileno.',
      },
      { type: 'h2', text: 'Por qué varía tanto el precio' },
      {
        type: 'ul',
        items: [
          'Tipo de filtrado: la aislada pasa por más procesos y tiene menos lactosa y grasa, por eso cuesta más.',
          'Marca y certificaciones: sellos como Informed Sport o Creapure suben el precio, pero solo son necesarios para deportistas federados.',
          'Canal de venta: supermercados y marketplaces agregan márgenes altos; las tiendas especializadas suelen tener precio más directo.',
          'Tamaño: el formato de 5 lb siempre baja el costo por porción entre 20% y 30%.',
        ],
      },
      { type: 'h2', text: 'Cómo elegir sin pagar de más' },
      {
        type: 'p',
        text: 'Si estás empezando, una concentrada de 1 kg es suficiente y es la opción con mejor relación precio-calidad. Si tienes intolerancia a la lactosa o buscas una proteína más pura, conviene una aislada o una proteína vegana. En ambos casos revisa que el envase traiga sello, lote y fecha de vencimiento visible: es la señal más confiable de que el producto es original.',
      },
      {
        type: 'p',
        text: 'En NutriFit vendemos whey desde $16.000 el kilo, con entrega en estaciones de Metro de Santiago o a domicilio. Puedes comparar el catálogo completo y ver el precio por producto antes de decidir.',
      },
    ],
    faq: [
      {
        q: '¿Cuál es la whey protein más barata en Chile?',
        a: 'Las concentradas de marcas económicas en formato de 1 kg suelen partir cerca de $16.000. Lo importante es comparar el precio por porción y verificar que el producto sea original.',
      },
      {
        q: '¿Es más barato comprar proteína en Mercado Libre?',
        a: 'A veces el precio de lista es menor, pero debes sumar envío y verificar la autenticidad del vendedor. Las tiendas especializadas suelen incluir asesoría y entrega coordinada.',
      },
      {
        q: '¿La proteína más cara es mejor?',
        a: 'No necesariamente. Una concentrada de buena calidad cubre las necesidades de la mayoría. La aislada conviene si tienes intolerancia a la lactosa o buscas una absorción más rápida.',
      },
      {
        q: '¿Cómo se calcula el precio por 100 g de proteína?',
        a: 'Se divide el precio del envase por las porciones declaradas y por los gramos de proteína de cada porción, y ese resultado se multiplica por 100. Si la ficha no declara porciones o da un rango, conviene marcarlo como «No declarado» antes que estimar.',
      },
    ],
  },
  {
    slug: 'como-saber-si-un-suplemento-es-original',
    title: '¿Cómo saber si un suplemento es original en Chile?',
    excerpt:
      'Checklist práctico para verificar sello, lote, vencimiento y vendedor antes de comprar whey o creatina. Evita imitaciones.',
    category: 'Compra segura',
    readTime: '5 min',
    date: '2026-11-10',
    updated: '2026-11-22',
    summary:
      'Para saber si un suplemento es original revisa cuatro cosas antes de comprar: sello de seguridad intacto, número de lote y fecha de vencimiento impresos, código de verificación del fabricante y que el vendedor emita boleta. Si el precio es sospechosamente bajo o el envase no trae lote legible, es señal de alerta.',
    keywords: [
      'cómo saber si un suplemento es original',
      'suplemento falso chile',
      'verificar creatina original',
      'whey protein original',
    ],
    products: [
      'fullenergic-creatina-300g',
      'fnl-creatina-monohidratada-1kg-200-porciones-6-6-meses',
      'fullenergic-100-whey-protein-1kg',
      'fnl-omega-3-premium-800mg-epa-400mg-dha-60-capsulas',
    ],
    related: ['precio-whey-protein-chile-2026', 'creatina-guia-completa', 'donde-comprar-suplementos-santiago'],
    blocks: [
      {
        type: 'p',
        text: 'El mercado chileno tiene suplementos originales y también imitaciones. La diferencia casi nunca está en el sabor: está en el envase, el lote y la trazabilidad. Estos son los puntos que puedes revisar tú mismo al recibir un producto.',
      },
      { type: 'h2', text: 'Checklist de 6 señales de un producto original' },
      {
        type: 'ul',
        items: [
          'Sello de seguridad intacto: tapa y precinto sin cortes ni pegamento visible.',
          'Lote y vencimiento impresos directamente en el envase, no en una etiqueta pegada encima.',
          'Código de verificación o QR del fabricante que puedas consultar en su sitio oficial.',
          'Etiqueta en español con registro sanitario o importador responsable cuando corresponda.',
          'Boleta o factura: un vendedor serio siempre la emite.',
          'Precio coherente: si está muy por debajo del mercado, conviene desconfiar.',
        ],
      },
      { type: 'h2', text: 'Qué revisar en creatina específicamente' },
      {
        type: 'p',
        text: 'La creatina monohidratada original suele ser un polvo blanco, sin olor fuerte y con disolución rápida. Revisa que la etiqueta indique “creatina monohidratada” y la cantidad por porción (normalmente 5 g). Si el envase no declara lote ni vencimiento, no lo compres.',
      },
      { type: 'h2', text: 'Cómo comprar seguro en Santiago' },
      {
        type: 'p',
        text: 'Comprar en una tienda que entrega en Metro o a domicilio no garantiza por sí solo la autenticidad, pero sí te da un punto de contacto y boleta. En NutriFit cada pedido se entrega con sello de garantía, lote visible y opción de pago contra entrega, para que revises el producto antes de pagar.',
      },
      {
        type: 'h2',
        text: 'Dónde revisar un registro sanitario en Chile',
      },
      {
        type: 'p',
        text: 'Si la etiqueta indica un número de registro sanitario o trámite ante el Instituto de Salud Pública (ISP), puedes buscarlo en el Registro Nacional de Trámites (RNT): https://www.ispch.cl/rnt/. Que un trámite aparezca en el RNT no reemplaza revisar el lote, el sello y la boleta: es una capa más de verificación, no una garantía de autenticidad por sí sola.',
      },
    ],
    faq: [
      {
        q: '¿Cómo verifico el lote de una whey protein?',
        a: 'El lote viene impreso en el envase, generalmente cerca del vencimiento. Puedes compararlo con el código que el fabricante publica o consulta en su sitio web o redes oficiales.',
      },
      {
        q: '¿Los suplementos de Marketplace son originales?',
        a: 'No todos. Revisa la reputación del vendedor, que emita boleta y que las reseñas mencionen el producto real. Ante la duda, compra en una tienda especializada con devolución.',
      },
      {
        q: '¿Qué hago si recibí un producto vencido o abierto?',
        a: 'No lo consumas. Contacta al vendedor de inmediato y solicita el cambio. En NutriFit tienes 10 días de garantía en productos sin abrir y con sello intacto.',
      },
      {
        q: '¿Cómo sé si el registro sanitario de un suplemento es real?',
        a: 'Si la etiqueta trae un número de trámite o registro del ISP, búscalo en el Registro Nacional de Trámites (RNT) en https://www.ispch.cl/rnt/. Si no aparece o el número no coincide con el producto, pide antecedentes al vendedor antes de comprar.',
      },
    ],
  },
  {
    slug: 'cuanta-proteina-tomar-al-dia',
    title: '¿Cuánta proteína debo tomar al día? Guía por peso',
    excerpt:
      'Cálculo simple según tu peso y objetivo, cuántos shakes equivalen y cómo repartirla durante el día. Basado en consenso deportivo.',
    category: 'Nutrición',
    readTime: '6 min',
    date: '2026-11-02',
    updated: '2026-11-27',
    summary:
      'Si entrenas fuerza, la referencia es 1,6 a 2,2 g de proteína por kilo de peso al día. Para una persona de 70 kg eso equivale a entre 112 g y 154 g diarios, que se cubren con comida y, si falta, con uno o dos shakes de whey.',
    keywords: [
      'cuánta proteína tomar al día',
      'proteína por kilo de peso',
      'cuántos gramos de proteína',
      'proteína para ganar masa muscular',
    ],
    products: [
      'fullenergic-100-whey-protein-1kg',
      'fullenergic-100-vegan-protein-cookies-cream-1kg',
      'fnl-vegan-protein-900g-proteina-vegana',
      'fnl-sport-nutrition-whey-protein-woman',
    ],
    related: ['que-proteina-elegir', 'stack-suplementos', 'whey-o-creatina-cual-elegir'],
    blocks: [
      {
        type: 'p',
        text: 'La proteína no es solo para culturistas: es el nutriente que repara el músculo después de entrenar. La cantidad diaria depende de tu peso y de cuánto entrenas, no de cuántos shakes tomes.',
      },
      { type: 'h2', text: 'Cuánta proteína necesitas según tu peso' },
      {
        type: 'table',
        head: ['Peso', 'Objetivo mantenimiento (1,2 g/kg)', 'Objetivo fuerza (1,8 g/kg)', 'Objetivo volumen (2,2 g/kg)'],
        rows: [
          ['60 kg', '72 g', '108 g', '132 g'],
          ['70 kg', '84 g', '126 g', '154 g'],
          ['80 kg', '96 g', '144 g', '176 g'],
          ['90 kg', '108 g', '162 g', '198 g'],
        ],
      },
      {
        type: 'p',
        text: 'Si ya cubres esa cantidad con huevos, carnes, legumbres y lácteos, no necesitas suplemento. La whey es una ayuda práctica cuando te falta proteína o no tienes tiempo para cocinar.',
      },
      { type: 'h2', text: '¿Cuántos shakes son? ' },
      {
        type: 'p',
        text: 'Una porción típica de whey aporta entre 24 g y 27 g de proteína. Si necesitas 40 g extra al día, basta con uno o dos shakes. Reparte la proteína en 3 a 5 comidas; no es necesario tomarla toda de una vez.',
      },
      { type: 'h2', text: 'Errores comunes' },
      {
        type: 'ul',
        items: [
          'Contar solo los shakes y olvidar la proteína de las comidas reales.',
          'Tomar proteína aunque ya cubras tus requerimientos: el exceso no se convierte en más músculo.',
          'Elegir una proteína sin revisar cuántos gramos aporta por porción.',
          'Descuidar el total calórico: sin superávit no hay ganancia de masa.',
        ],
      },
      {
        type: 'p',
        text: 'El rango de 1,6 a 2,2 g/kg/día y la recomendación de repartir la ingesta se alinean con el position stand de la International Society of Sports Nutrition sobre proteína y ejercicio: https://link.springer.com/article/10.1186/s12970-017-0177-8. Es una referencia para personas sanas que entrenan; las necesidades específicas debe evaluarlas un profesional.',
      },
      {
        type: 'p',
        text: 'Este contenido es educativo y no reemplaza la evaluación de un nutricionista, especialmente si tienes una condición de salud o un objetivo deportivo específico.',
      },
    ],
    faq: [
      {
        q: '¿Cuánta proteína puedo absorber en una comida?',
        a: 'El cuerpo aprovecha la proteína de forma continua. Repartirla en varias comidas es útil, pero no necesitas obsesionarte con un máximo por comida.',
      },
      {
        q: '¿Es malo tomar mucha proteína?',
        a: 'En personas sanas, rangos de 1,6 a 2,2 g/kg son considerados seguros. Si tienes enfermedad renal o hepática, consulta a un profesional antes de aumentar.',
      },
      {
        q: '¿Puedo cubrir toda mi proteína solo con whey?',
        a: 'Técnicamente sí, pero no es recomendable. La comida real aporta otros nutrientes. Usa la whey como complemento, no como base de tu alimentación.',
      },
      {
        q: '¿De dónde sale el rango de 1,6 a 2,2 g por kilo?',
        a: 'Del position stand de la International Society of Sports Nutrition sobre proteína y ejercicio: https://link.springer.com/article/10.1186/s12970-017-0177-8. Aplica a personas sanas que entrenan; no reemplaza la evaluación individual.',
      },
    ],
  },
  {
    slug: 'whey-o-creatina-cual-elegir',
    title: '¿Whey o creatina: cuál elegir primero?',
    excerpt:
      'Diferencias, para qué sirve cada una, si se pueden tomar juntas y en qué orden comprarlas si tienes presupuesto limitado.',
    category: 'Comparativas',
    readTime: '5 min',
    date: '2026-10-26',
    updated: '2026-11-15',
    summary:
      'Si tu objetivo es cubrir proteína y recuperar, elige whey. Si buscas fuerza y potencia en series cortas, elige creatina. Si puedes comprar ambas, ese es el stack más probado: whey para el total diario de proteína y creatina monohidratada 5 g al día.',
    keywords: [
      'whey o creatina',
      'creatina o proteína',
      'cuál tomar primero',
      'stack proteína creatina',
    ],
    products: [
      'fullenergic-100-whey-protein-1kg',
      'fullenergic-creatina-300g',
      'eco-naturales-creatina-monohidratada-300g',
      'fnl-creatina-monohidratada-1kg-200-porciones-6-6-meses',
    ],
    related: ['creatina-guia-completa', 'stack-suplementos', 'cuanta-proteina-tomar-al-dia'],
    blocks: [
      {
        type: 'p',
        text: 'No compiten: hacen cosas distintas. La whey es proteína, es decir, materia prima para reparar músculo. La creatina es un compuesto que ayuda a producir energía en esfuerzos cortos e intensos.',
      },
      { type: 'h2', text: 'Comparación rápida' },
      {
        type: 'table',
        head: ['Criterio', 'Whey protein', 'Creatina monohidratada'],
        rows: [
          ['Para qué sirve', 'Cubrir proteína diaria y recuperación', 'Fuerza, potencia y rendimiento'],
          ['Dosis típica', '1–2 porciones de 25–30 g', '5 g al día, todos los días'],
          ['Cuándo tomarla', 'Post-entreno o entre comidas', 'Cualquier hora, con constancia'],
          ['Resultado esperado', 'Apoyo a masa muscular si hay superávit', 'Más fuerza en 2–4 semanas'],
          ['Costo mensual aproximado', '$16.000 – $32.000', '$5.000 – $15.000'],
        ],
      },
      { type: 'h2', text: '¿Se pueden tomar juntas?' },
      {
        type: 'p',
        text: 'Sí. No hay interacción negativa y es una combinación habitual. Puedes mezclar la creatina con el batido de whey sin problema; lo importante es mantener la creatina todos los días, incluso los de descanso.',
      },
      { type: 'h2', text: '¿Cuál comprar primero si tengo presupuesto limitado?' },
      {
        type: 'p',
        text: 'Si tu alimentación ya tiene suficiente proteína, la creatina suele dar más retorno por peso invertido. Si te cuesta llegar a tu meta diaria de proteína, la whey resuelve ese problema primero. Para la mayoría, el pack whey + creatina es la compra más eficiente.',
      },
    ],
    faq: [
      {
        q: '¿La creatina engorda?',
        a: 'No aporta calorías relevantes. Puede aumentar levemente el peso por retención de agua intramuscular, que es parte de su mecanismo y no es grasa.',
      },
      {
        q: '¿Necesito hacer fase de carga de creatina?',
        a: 'No es obligatorio. Con 5 g diarios la saturación muscular se alcanza en 2 a 4 semanas. La fase de carga solo acelera ese proceso.',
      },
      {
        q: '¿Puedo tomar whey si soy intolerante a la lactosa?',
        a: 'Puedes elegir una proteína aislada, que tiene muy poca lactosa, o una proteína vegana a base de soya y arveja.',
      },
    ],
  },
  {
    slug: 'donde-comprar-suplementos-santiago',
    title: '¿Dónde comprar suplementos originales en Santiago con entrega en Metro?',
    excerpt:
      'Cómo funciona la entrega en estaciones de Metro, qué comunas cubre el despacho a domicilio y cómo verificar que el producto llegue sellado.',
    category: 'Entrega',
    readTime: '4 min',
    date: '2026-10-18',
    updated: '2026-11-12',
    summary:
      'En Santiago puedes comprar suplementos originales online y recibirlos en cualquier estación de Metro de las líneas 1, 2, 3, 4, 4A, 5 y 6, o a domicilio por Blue Express. La entrega se coordina por WhatsApp en 24 a 48 horas y conviene pagar contra entrega para revisar el sello antes de pagar.',
    keywords: [
      'dónde comprar suplementos santiago',
      'suplementos entrega metro',
      'whey protein santiago',
      'comprar creatina santiago',
    ],
    products: [
      'fullenergic-100-whey-protein-1kg',
      'fullenergic-creatina-300g',
      'fnl-omega-3-premium-800mg-epa-400mg-dha-60-capsulas',
    ],
    related: ['como-saber-si-un-suplemento-es-original', 'precio-whey-protein-chile-2026', 'que-proteina-elegir'],
    blocks: [
      {
        type: 'p',
        text: 'Comprar suplementos en Santiago tiene un problema logístico: los envíos tradicionales cobran aparte y no siempre coinciden con tu horario. La entrega en Metro resuelve eso porque tú eliges la estación y el horario.',
      },
      { type: 'h2', text: 'Cómo funciona la entrega en Metro' },
      {
        type: 'ul',
        items: [
          'Eliges tus productos y completas tus datos en el carrito.',
          'Seleccionas línea y estación de Metro.',
          'Confirmas el pedido por WhatsApp y coordinamos día y hora.',
          'Revisas el sello y el lote antes de pagar en efectivo o por transferencia.',
        ],
      },
      { type: 'h2', text: 'Cobertura' },
      {
        type: 'table',
        head: ['Zona', 'Cobertura', 'Plazo'],
        rows: [
          ['Metro Santiago', 'Líneas 1, 2, 3, 4, 4A, 5 y 6 · +140 estaciones', '24–48 h'],
          ['Domicilio RM', 'Santiago por Blue Express', '1–2 días hábiles'],
          ['Regiones', 'Consultar disponibilidad por WhatsApp', '3–4 días hábiles'],
        ],
      },
      { type: 'h2', text: 'Qué revisar al recibir' },
      {
        type: 'p',
        text: 'Antes de pagar, verifica que el precinto esté intacto, que el lote y el vencimiento sean legibles y que el producto coincida con lo que pediste. Si algo no cuadra, no lo recibas: puedes coordinar el cambio con la tienda.',
      },
      {
        type: 'p',
        text: 'NutriFit entrega en todas las estaciones de Metro de Santiago y a domicilio en la Región Metropolitana. Todos los productos son originales y llevan sello de garantía.',
      },
    ],
    faq: [
      {
        q: '¿Hay monto mínimo de compra?',
        a: 'No. Puedes pedir desde un solo producto y coordinar la entrega en la estación que te acomode.',
      },
      {
        q: '¿Puedo pagar contra entrega?',
        a: 'Sí, aceptamos efectivo en el punto de entrega y transferencia bancaria. Así puedes revisar el producto antes de pagar.',
      },
      {
        q: '¿Hacen envíos a regiones?',
        a: 'El checkout público está enfocado en la Región Metropolitana. Para regiones, consúltanos por WhatsApp para confirmar disponibilidad y costo.',
      },
    ],
  },
  {
    slug: 'que-proteina-elegir',
    title: '¿Qué proteína elegir según tu objetivo?',
    excerpt:
      'Diferencias entre whey, caseína y proteína vegana, y cuál conviene según tu objetivo y tolerancia a la lactosa.',
    category: 'Guías',
    readTime: '5 min',
    date: '2026-07-20',
    updated: '2026-11-01',
    summary:
      'Para ganar masa y recuperar rápido, la whey concentrada es la opción más eficiente. Si tienes intolerancia a la lactosa, elige una aislada o una proteína vegana de soya y arveja. La caseína se reserva para la noche por su digestión lenta.',
    keywords: ['qué proteína elegir', 'whey o caseína', 'proteína vegana', 'proteína para masa muscular'],
    products: [
      'fullenergic-100-whey-protein-1kg',
      'fullenergic-100-vegan-protein-cookies-cream-1kg',
      'fnl-vegan-protein-900g-proteina-vegana',
    ],
    related: ['cuanta-proteina-tomar-al-dia', 'whey-o-creatina-cual-elegir', 'stack-suplementos'],
    blocks: [
      { type: 'h2', text: 'Whey protein: la clásica para ganar masa' },
      {
        type: 'p',
        text: 'La proteína de suero de leche (whey) se absorbe rápido y tiene un perfil completo de aminoácidos, incluyendo BCAAs. Es ideal para tomar después de entrenar, cuando tu cuerpo necesita recuperarse lo antes posible.',
      },
      {
        type: 'ul',
        items: [
          'Objetivo: ganancia muscular y recuperación.',
          'Cuándo: post-entreno o como refuerzo proteico durante el día.',
          'Dosis: 1 porción de 25–30 g, una o dos veces al día.',
        ],
      },
      { type: 'h2', text: 'Proteína vegana: rendimiento sin lácteos' },
      {
        type: 'p',
        text: 'Las proteínas vegetales (soya, arveja) combinan fuentes para lograr un perfil completo de aminoácidos. Si no consumes lácteos, son tu mejor alternativa y rinden igual en recuperación.',
      },
      {
        type: 'ul',
        items: [
          'Objetivo: misma recuperación, cero lactosa.',
          'Ideal para personas veganas o con intolerancia a la lactosa.',
          'Combina soya + arveja para un perfil completo.',
        ],
      },
      { type: 'h2', text: 'Proteína de liberación lenta' },
      {
        type: 'p',
        text: 'La caseína se digiere despacio y libera aminoácidos de forma sostenida. Es perfecta antes de dormir o en periodos largos sin comer, para evitar el catabolismo nocturno.',
      },
    ],
    faq: [
      {
        q: '¿La proteína vegana es peor que la whey?',
        a: 'No. Bien formulada, con combinación de fuentes, ofrece un perfil de aminoácidos completo y resultados comparables para recuperación.',
      },
      {
        q: '¿Puedo mezclar whey con leche?',
        a: 'Sí, aunque con leche sumas calorías y lactosa. Con agua la absorción es más rápida y el aporte calórico menor.',
      },
    ],
  },
  {
    slug: 'creatina-guia-completa',
    title: 'Creatina: cómo tomarla y cuánto cuesta al mes en Chile',
    excerpt:
      'Dosis, beneficios, mitos y costo real por gramo y por mes con 5 g/día. Tabla comparativa de creatina monohidratada en Chile.',
    category: 'Educación',
    readTime: '8 min',
    date: '2026-07-12',
    updated: '2026-11-27',
    summary:
      `La creatina monohidratada se toma 5 g al día, todos los días, a cualquier hora; no requiere fase de carga y la saturación llega en 2–4 semanas. En nuestro catálogo, 30 días a esa dosis cuestan entre ${CREATINE_MONTHLY_RANGE}. Para comparar envases, divide el precio entre los gramos de creatina que declara la ficha.`,
    keywords: [
      'creatina cómo tomar',
      'creatina dosis',
      'creatina monohidratada',
      'precio creatina chile',
      'creatina costo por gramo',
      'cuánto cuesta creatina al mes',
      'mitos creatina',
    ],
    products: [
      'fullenergic-creatina-300g',
      'fnl-creatina-monohidratada-1kg-200-porciones-6-6-meses',
      'eco-naturales-creatina-monohidratada-300g',
    ],
    related: ['whey-o-creatina-cual-elegir', 'stack-suplementos', 'como-saber-si-un-suplemento-es-original'],
    blocks: [
      { type: 'h2', text: '¿Qué es la creatina?' },
      {
        type: 'p',
        text: 'Es uno de los suplementos con más evidencia científica del deporte. La creatina monohidrato aumenta la disponibilidad de fosfocreatina muscular, mejorando la fuerza, la potencia y la capacidad de entrenar más duro en series cortas de alta intensidad.',
      },
      { type: 'h2', text: '¿Cómo se toma?' },
      {
        type: 'ul',
        items: [
          'Dosis: 5 g al día, todos los días, incluso los de descanso.',
          'Con agua o jugo, con o sin comida (se absorbe mejor con carbohidratos).',
          'No es necesaria una fase de carga: la saturación llega en 2–4 semanas.',
        ],
      },
      { type: 'h2', text: 'Cuánto cuesta un mes de creatina' },
      {
        type: 'p',
        text: 'El precio del envase engaña: un pote de 300 g puede durar 60 días o más según cuánta creatina traiga cada porción. La cuenta que compara es precio ÷ gramos de creatina declarados; para un mes, esa misma división se multiplica por 150 g (5 g/día durante 30 días).',
      },
      {
        type: 'table',
        head: ['Producto', 'Precio envase', 'Costo / g', 'Costo / mes (5 g/día)'],
        rows: CREATINE_PRICE_ROWS,
      },
      {
        type: 'p',
        text: 'Calculado desde las fichas vigentes. Cuando no hay porciones o gramos por porción declarados, mostramos «No declarado» en vez de estimar. Aviso de transparencia: NutriFit vende estos productos; la tabla compara solo nuestro catálogo y no es un ranking independiente del mercado.',
      },
      {
        type: 'p',
        text: 'La dosis de 5 g/día y el carácter no obligatorio de la fase de carga son consistentes con la revisión de nutrición deportiva de la International Society of Sports Nutrition (ISSN): https://link.springer.com/article/10.1186/s12970-018-0242-y. Ante condiciones de salud o uso en menores, consulta a un profesional.',
      },
      { type: 'h2', text: 'Mitos comunes' },
      {
        type: 'ul',
        items: [
          'Mito: “La creatina daña los riñones”. Es segura en dosis normales para personas sanas.',
          'Mito: “Retiene agua y me hincha”. La retención intramuscular es leve y es parte del mecanismo.',
          'Mito: “Solo sirve para hipertrofia”. También mejora rendimiento en deportes explosivos.',
        ],
      },
    ],
    faq: [
      {
        q: '¿A qué hora se toma la creatina?',
        a: 'A cualquier hora, siempre que sea todos los días. La constancia importa más que el momento exacto.',
      },
      {
        q: '¿Hay que descansar de la creatina?',
        a: 'No es necesario hacer ciclos en personas sanas. Se puede mantener de forma continua.',
      },
      {
        q: '¿Cuánto cuesta tomar creatina al mes en Chile?',
        a: `Con 5 g al día se consumen 150 g al mes. En nuestro catálogo ese mes cuesta entre ${CREATINE_MONTHLY_RANGE}, según cuánta creatina declare cada envase. Revisa siempre el costo por gramo antes que el precio del pote.`,
      },
      {
        q: '¿Cómo se calcula el costo por gramo de creatina?',
        a: 'Divide el precio del envase entre los gramos de creatina que declara la ficha: porciones multiplicadas por gramos por porción. Si la ficha no declara esos datos, marca «No declarado» en vez de estimar.',
      },
    ],
  },
  {
    slug: 'stack-suplementos',
    title: 'Cómo armar tu stack de suplementos',
    excerpt: 'Combinaciones para ganar masa, perder grasa o mejorar rendimiento, y en qué orden comprarlas.',
    category: 'Consejos',
    readTime: '6 min',
    date: '2026-06-28',
    updated: '2026-10-30',
    summary:
      'Para volumen, el stack base es whey + creatina. Para definición, proteína + vitaminas y un déficit calórico bien controlado. Para rendimiento, creatina + un pre-entreno con citrulina. No necesitas más de 2 o 3 suplementos a la vez.',
    keywords: ['stack de suplementos', 'combinar suplementos', 'suplementos para volumen', 'suplementos para definición'],
    products: [
      'fullenergic-100-whey-protein-1kg',
      'fullenergic-creatina-300g',
      'rain-l-citrulina-ultra-booster-1800mg-90-capsulas',
      'fnl-vitamins-woman-60-capsulas',
    ],
    related: ['whey-o-creatina-cual-elegir', 'creatina-guia-completa', 'cuanta-proteina-tomar-al-dia'],
    blocks: [
      { type: 'h2', text: 'Ganar masa muscular' },
      {
        type: 'p',
        text: 'La base es un superávit calórico y entrenamiento de fuerza. Los suplementos acompañan, no reemplazan. Un stack clásico para volumen es whey + creatina.',
      },
      {
        type: 'ul',
        items: [
          'Whey Protein: para cubrir tus proteínas diarias (1,6–2 g por kg).',
          'Creatina monohidrato: para más fuerza y volumen de entrenamiento.',
        ],
      },
      { type: 'h2', text: 'Perder grasa manteniendo músculo' },
      {
        type: 'p',
        text: 'En déficit calórico prioriza mantener proteínas altas y energía para entrenar. Aquí la proteína + vitaminas es la combinación clave.',
      },
      {
        type: 'ul',
        items: [
          'Proteína vegana o whey: saciedad y preservación muscular.',
          'Vitaminas y minerales: para cubrir carencias en dietas restrictivas.',
        ],
      },
      { type: 'h2', text: 'Mejorar rendimiento' },
      {
        type: 'p',
        text: 'Si tu foco es rendir más en cada sesión, la creatina y un buen pre-entreno con óxido nítrico marcan la diferencia en intensidad y bombeo.',
      },
      {
        type: 'ul',
        items: [
          'Creatina: fuerza y potencia sostenida.',
          'Pre-entreno / óxido nítrico: energía, foco y vasodilatación.',
        ],
      },
    ],
    faq: [
      {
        q: '¿Cuántos suplementos debería tomar a la vez?',
        a: 'Dos o tres bien elegidos suelen ser suficientes. Más productos no significan mejores resultados y dificultan medir qué funciona.',
      },
      {
        q: '¿Puedo tomar pre-entreno todos los días?',
        a: 'Conviene reservarlo para sesiones exigentes o usarlo con moderación por la cafeína. Revisa tu tolerancia y horario de sueño.',
      },
    ],
  },
  {
    slug: 'fnl-vs-fullenergic',
    title: 'FNL vs FullEnergic: comparativa real de suplementos',
    excerpt:
      'Dos marcas del catálogo NutriFit comparadas por catálogo, precio y productos equivalentes: whey, proteína vegana y creatina.',
    category: 'Comparativas',
    readTime: '7 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'La diferencia principal entre FNL y FullEnergic es el catálogo, no la calidad: FNL tiene 21 productos en 7 categorías ($12.000–$48.000) y FullEnergic 3 en proteínas y creatina ($15.000–$18.000). En productos equivalentes, la whey de 1 kg de FullEnergic cuesta $16.000 frente a $45.000 de la Whey FNL de 947 g. Antes de elegir, compara dosis declarada y precio por porción, no solo el nombre de la marca.',
    keywords: [
      'fnl vs fullenergic',
      'fullenergic o fnl',
      'comparativa suplementos chile',
      'whey fullenergic vs fnl',
      'creatina fullenergic vs fnl',
    ],
    products: [
      'fullenergic-100-whey-protein-1kg',
      'whey-protein-fnl-947g-chocolate-suizo',
      'fnl-sport-nutrition-whey-protein-woman',
      'fullenergic-100-vegan-protein-cookies-cream-1kg',
      'fnl-vegan-protein-900g-proteina-vegana',
      'fullenergic-creatina-300g',
      'fnl-creatina-monohidratada-1kg-200-porciones-6-6-meses',
    ],
    related: [
      'mejores-marcas-suplementos-chile',
      'rain-vs-fnl',
      'que-proteina-elegir',
      'creatina-guia-completa',
    ],
    blocks: [
      {
        type: 'p',
        text: 'FNL y FullEnergic son las dos marcas del catálogo que se prestan a comparación directa, porque ambas venden whey protein, proteína vegana y creatina. Esta comparativa usa solo datos verificables de las fichas de NutriFit: cantidad de productos, categorías, presentación y precio de referencia. No evaluamos calidad ni resultados, que dependen de cada persona.',
      },
      { type: 'h2', text: 'Ficha de cada marca' },
      {
        type: 'table',
        head: ['', 'FNL', 'FullEnergic'],
        rows: [
          ['Productos en catálogo', '21', '3'],
          ['Categorías', '7 (proteínas, creatinas, rendimiento, bienestar, vitaminas, minerales y control de peso)', '2 (proteínas y creatinas)'],
          ['Rango de precios', '$12.000 – $48.000', '$15.000 – $18.000'],
          ['Whey protein', '947 g ($45.000) y Woman ($48.000)', '1 kg ($16.000)'],
          ['Proteína vegana', '900 g ($30.000)', '1 kg ($18.000)'],
          ['Creatina', 'Monohidratada 1 kg, 200 porciones ($29.990)', 'Monohidratada 300 g ($15.000)'],
        ],
      },
      { type: 'h2', text: 'Comparación producto por producto' },
      {
        type: 'p',
        text: 'Si tu decisión es entre un producto y otro, estos son los pares que realmente se comparan. Los precios son de referencia al 27-nov-2026 y pueden cambiar: revisa la ficha antes de comprar.',
      },
      {
        type: 'table',
        head: ['Producto', 'FNL', 'FullEnergic', 'Qué mirar'],
        rows: [
          ['Whey protein', 'Whey Protein FNL 947 g — $45.000', '100% Whey Protein 1 kg — $16.000', 'Formato y sabor; revisa la porción de cada ficha'],
          ['Whey para mujer', 'Sport Nutrition Whey Protein Woman — $48.000', 'Sin equivalente declarado', 'Fórmula específica con nutrientes adicionales'],
          ['Proteína vegana', 'Vegan Protein 900 g — $30.000', '100% Vegan Protein 1 kg — $18.000', 'Revisa la fuente de proteínas en ingredientes'],
          ['Creatina', 'Monohidratada 1 kg — $29.990', 'Monohidratada 300 g — $15.000', '300 g rinden ~60 porciones de 5 g; 1 kg rinde ~200'],
        ],
      },
      { type: 'h2', text: 'Cómo decidir sin basarte solo en la marca' },
      {
        type: 'ul',
        items: [
          'Define el producto primero: si buscas creatina, compara gramos y porciones; si buscas proteína, compara gramos de proteína por porción.',
          'Calcula el precio por porción: divide el precio del envase entre las porciones declaradas en la etiqueta.',
          'Revisa la lista de ingredientes: es donde se declara la fuente de proteína, si lleva lactasa y si contiene cafeína u otros activos.',
          'Verifica autenticidad: sello intacto, lote y vencimiento legibles, y vendedor que emita boleta.',
        ],
      },
      {
        type: 'p',
        text: 'En resumen: FullEnergic es la opción cuando quieres un formato grande de whey o vegana a precio de entrada; FNL conviene si necesitas variedad de categorías en una sola marca o un envase de creatina de 1 kg. Ambas se entregan en estaciones de Metro de Santiago o a domicilio desde NutriFit.',
      },
    ],
    faq: [
      {
        q: '¿Cuál es mejor, FNL o FullEnergic?',
        a: 'Depende del producto que busques. FNL ofrece 21 productos en 7 categorías y FullEnergic se enfoca en 3 productos de proteína y creatina. Compara la ficha específica: dosis, ingredientes y precio por porción.',
      },
      {
        q: '¿Cuál whey sale más barata por porción?',
        a: 'La whey de 1 kg de FullEnergic tiene un precio de lista menor ($16.000) que la Whey FNL de 947 g ($45.000). Para comparar bien, divide cada precio por el número de porciones que indica cada etiqueta.',
      },
      {
        q: '¿Cuál creatina dura más?',
        a: 'La creatina FNL es de 1 kg con 200 porciones declaradas (unos 6 meses a 5 g diarios). La de FullEnergic es de 300 g, unas 60 porciones. La de 1 kg tiene mayor costo inicial pero menor precio por porción.',
      },
      {
        q: '¿Ambas marcas se entregan en Santiago?',
        a: 'Sí. Todos los productos están disponibles para entrega en estaciones de Metro de Santiago o a domicilio, coordinada por WhatsApp. Revisa la sección Entrega Metro para tarifas y cobertura.',
      },
    ],
  },
  {
    slug: 'rain-vs-fnl',
    title: 'Rain vs FNL: qué marca elegir según tu objetivo',
    excerpt:
      'Rain se enfoca en rendimiento y bienestar; FNL cubre siete categorías. Comparativa con productos y precios reales del catálogo.',
    category: 'Comparativas',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'Rain tiene 5 productos ($15.000–$18.000) centrados en rendimiento —óxido nítrico, L-citrulina y TestoFull— y bienestar —berberina y shilajit—. FNL tiene 21 productos ($12.000–$48.000) en 7 categorías, incluidas proteínas, creatina, vitaminas y BCAA. Si buscas "pump", mira Rain; si buscas proteína, creatina o un catálogo amplio, mira FNL.',
    keywords: [
      'rain vs fnl',
      'rain suplementos chile',
      'comparativa rain fnl',
      'oxido nitrico rain o fnl',
    ],
    products: [
      'rain-oxido-nitrico-ultra-booster-1200-mg-60-capsulas',
      'rain-l-citrulina-ultra-booster-1800mg-90-capsulas',
      'rain-testofull-ultra-180-capsulas',
      'fnl-bcaa-amino-180-capsulas',
      'fnl-l-arginina-650-mg-200-capsulas',
      'rain-berberina-1000mg-60-capsulas-vegetales',
      'rain-shilajit-500mg-90-capsulas-vegetales',
    ],
    related: [
      'mejores-marcas-suplementos-chile',
      'fnl-vs-fullenergic',
      'stack-suplementos',
      'donde-comprar-suplementos-santiago',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Rain y FNL no compiten producto por producto: casi no tienen artículos equivalentes. Se comparan por enfoque. Rain concentra su oferta en dos objetivos concretos —rendimiento y bienestar— y FNL cubre un abanico más amplio. Aquí usamos solo datos del catálogo NutriFit.',
      },
      { type: 'h2', text: 'Diferencias de catálogo' },
      {
        type: 'table',
        head: ['', 'Rain', 'FNL'],
        rows: [
          ['Productos', '5', '21'],
          ['Categorías', 'Rendimiento y bienestar', '7 categorías, desde proteínas hasta vitaminas'],
          ['Rango de precios', '$15.000 – $18.000', '$12.000 – $48.000'],
          ['Rendimiento', 'Óxido Nítrico 1200 mg, L-Citrulina 1800 mg, TestoFull', 'BCAA + Amino, L-Arginina 650 mg'],
          ['Bienestar', 'Berberina 1000 mg, Shilajit 500 mg', 'Omega 3, ashwagandha, colágeno, melena de león y más'],
          ['Proteínas y creatina', 'Sin productos en estas categorías', 'Whey, vegana y creatina monohidratada'],
        ],
      },
      { type: 'h2', text: 'Cuándo elegir cada una' },
      {
        type: 'ul',
        items: [
          'Elige Rain si tu objetivo está en la sesión de entrenamiento: la marca declara óxido nítrico y L-citrulina en cápsulas, que se usan antes de entrenar según el modo de uso de cada ficha.',
          'Elige FNL si necesitas completar varias necesidades con una sola marca: Tiene desde whey y creatina hasta multivitamínicos y omega 3.',
          'Revisa la cafeína: si entrenas tarde o eres sensible a estimulantes, lee la lista de ingredientes antes de elegir un producto de rendimiento.',
          'No dupliques activos: si combinas un óxido nítrico con un pre-entreno, revisa las dosis declaradas de ambos.',
        ],
      },
      {
        type: 'p',
        text: 'Ambas marcas se pueden combinar con creatina: la creatina es un suplemento de uso diario y los productos de rendimiento se usan alrededor del entrenamiento. En NutriFit puedes llevar ambos en una sola entrega a Metro o a domicilio.',
      },
    ],
    faq: [
      {
        q: '¿Rain o FNL para ganar músculo?',
        a: 'Ninguna de las dos define un producto específico "para ganar músculo" en su catálogo de rendimiento. Para ese objetivo, revisa las proteínas y la creatina de FNL, y consulta la guía «Whey o creatina: cuál elegir».',
      },
      {
        q: '¿Qué producto de Rain da más pump?',
        a: 'Rain declara Óxido Nítrico Ultra Booster 1200 mg y L-Citrulina Ultra Booster 1800 mg, ambos en la categoría Rendimiento. La respuesta varía por persona: revisa la dosis y el modo de uso de cada ficha.',
      },
      {
        q: '¿Tiene cafeína el óxido nítrico de Rain?',
        a: 'Revisa la sección de ingredientes de la ficha del producto: ahí se declara si la fórmula incluye cafeína. Si eres sensible a los estimulantes, consulta antes de usarlo.',
      },
      {
        q: '¿Puedo combinar Rain con creatina?',
        a: 'Sí, son categorías distintas y se usan en momentos diferentes. Sigue el modo de uso de cada ficha y evita duplicar estimulantes si el producto ya los contiene.',
      },
    ],
  },
  {
    slug: 'mejores-marcas-suplementos-chile',
    title: 'Marcas de suplementos en Chile: comparativa por necesidad 2026',
    excerpt:
      'Qué marcas hay en el catálogo NutriFit, cuántos productos tienen y para qué objetivo sirve cada una, con precios reales.',
    category: 'Comparativas',
    readTime: '8 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'No hay una marca objetivamente mejor para todos: en NutriFit, FNL cubre 7 categorías con 21 productos ($12.000–$48.000), FullEnergic se concentra en proteínas y creatina ($15.000–$18.000), y Rain en rendimiento y bienestar ($15.000–$18.000). La decisión correcta parte del producto: compara la dosis declarada, la presentación y el precio por porción, y verifica sello, lote y vencimiento.',
    keywords: [
      'mejores marcas de suplementos en chile',
      'marcas de suplementos chile 2026',
      'qué marca de creatina comprar chile',
      'qué marca de whey comprar chile',
    ],
    products: [
      'fullenergic-100-whey-protein-1kg',
      'fnl-omega-3-premium-800mg-epa-400mg-dha-60-capsulas',
      'rain-oxido-nitrico-ultra-booster-1200-mg-60-capsulas',
      'fnl-creatina-monohidratada-1kg-200-porciones-6-6-meses',
      'aguaje-hinojo-maca-triple',
      'ostrovit-100-whey-protein-700g-chocolate-dream',
    ],
    related: [
      'fnl-vs-fullenergic',
      'rain-vs-fnl',
      'como-saber-si-un-suplemento-es-original',
      'donde-comprar-suplementos-santiago',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Buscar "la mejor marca" suele llevar a una respuesta engañosa: una marca puede ser excelente en creatina y no vender proteína. Esta guía organiza las marcas presentes en el catálogo NutriFit por lo que realmente puedes comprar en cada una, con cantidades y precios de referencia al 27-nov-2026.',
      },
      { type: 'h2', text: 'Marcas disponibles y su foco' },
      {
        type: 'table',
        head: ['Marca', 'Productos', 'Precio de referencia', 'Foco según catálogo'],
        rows: [
          ['FNL', '21', '$12.000 – $48.000', 'Catálogo amplio: 7 categorías'],
          ['Rain', '5', '$15.000 – $18.000', 'Rendimiento y bienestar'],
          ['FullEnergic', '3', '$15.000 – $18.000', 'Proteínas y creatina'],
          ['Natural Medix', '2', '$15.000', 'Bienestar (extractos vegetales)'],
          ['Eco Naturales', '1', '$14.000', 'Creatina monohidratada'],
          ['OstroVit', '1', '$31.500', 'Whey protein 700 g'],
          ['Ultimate Nutrition', '1', '$86.500', 'Whey protein 5 lb'],
          ['Keep', '1', '$6.000', 'Accesorio: shaker 700 ml'],
          ['Maya Verra', '1', '$12.000', 'Bienestar: drenaje linfático'],
        ],
      },
      { type: 'h2', text: 'Cómo elegir según lo que necesitas' },
      {
        type: 'ul',
        items: [
          'Proteína: compara gramos de proteína por porción y precio por porción. Hay opciones de 1 kg desde $16.000 y formatos grandes de 5 lb para quien consume a diario.',
          'Creatina: busca monohidratada y declara porciones. Un envase de 300 g rinde unas 60 porciones de 5 g; uno de 1 kg, unas 200.',
          'Rendimiento: revisa si la fórmula incluye estimulantes y a qué hora la usarás. Los productos de óxido nítrico y L-citrulina se toman antes de entrenar según la ficha.',
          'Bienestar: omega 3, adaptógenos y vitaminas se usan como apoyo, nunca como reemplazo de una alimentación equilibrada ni de tratamiento médico.',
        ],
      },
      { type: 'h2', text: 'La verificación importa más que la marca' },
      {
        type: 'p',
        text: 'Sin importar la marca, revisa siempre cuatro señales: sello intacto, lote y fecha de vencimiento legibles, código de verificación del fabricante si lo hubiera, y boleta o factura. Un precio demasiado bajo respecto al resto del mercado es una señal de alerta. Si tienes dudas, escríbenos por WhatsApp antes de comprar.',
      },
      {
        type: 'p',
        text: 'En NutriFit vendemos productos originales y sellados, con entrega en estaciones de Metro de Santiago o a domicilio. Puedes filtrar por marca dentro del catálogo y comparar fichas antes de decidir.',
      },
    ],
    faq: [
      {
        q: '¿Cuál es la mejor marca de suplementos en Chile?',
        a: 'Depende del producto que necesites. FNL tiene el catálogo más amplio de NutriFit (21 productos en 7 categorías), FullEnergic se enfoca en proteínas y creatina, y Rain en rendimiento y bienestar. Compara el producto específico, no solo la marca.',
      },
      {
        q: '¿Qué marca de whey protein es buena y barata?',
        a: 'Para empezar, una concentrada de 1 kg es suficiente y suele tener mejor relación precio-calidad. En nuestro catálogo hay opciones de 1 kg desde $16.000. Compara siempre el precio por porción y verifica que sea original.',
      },
      {
        q: '¿Qué marca de creatina elegir?',
        a: 'Busca creatina monohidratada, sin rellenos, con porción declarada. Hay formatos de 300 g y de 1 kg: elige según cuánto la uses y calcula el costo por porción antes de decidir.',
      },
      {
        q: '¿Por qué hay tanta diferencia de precio entre marcas?',
        a: 'Influye el tipo de ingrediente, el tamaño del envase, las certificaciones y el canal de venta. Un formato grande baja el precio por porción, aunque cueste más al inicio.',
      },
    ],
  },
  {
    slug: 'como-tomar-whey-protein-chile',
    title: '¿Cómo tomar whey protein en Chile? Guía práctica 2026',
    excerpt:
      'Cuándo tomar whey, con cuánta agua, agua o leche y cuántas porciones al día. Ejemplos con precios reales en pesos chilenos y entrega en Metro de Santiago.',
    category: 'Guías',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'Para tomar whey protein, disuelve una porción en 200–250 ml de agua o leche y tómala después de entrenar o en el momento del día en que no completes tu proteína. Lo que más importa es el total diario y repartir la proteína en 4–6 comidas de 20–40 g, no la hora exacta. En Chile puedes comparar nuestro catálogo en pesos y recibir en estaciones de Metro de Santiago.',
    keywords: [
      'cómo tomar whey protein chile',
      'cuándo tomar whey protein',
      'whey con agua o leche',
      'cuántas porciones de whey al día',
    ],
    products: [
      'fullenergic-100-whey-protein-1kg',
      'whey-protein-fnl-947g-chocolate-suizo',
      'ostrovit-100-whey-protein-700g-chocolate-dream',
      'botella-keep-sport-shaker-700-ml-surtido',
    ],
    related: [
      'cuanta-proteina-tomar-al-dia',
      'que-proteina-elegir',
      'whey-o-creatina-cual-elegir',
      'precio-whey-protein-chile-2026',
    ],
    blocks: [
      {
        type: 'p',
        text: 'La forma correcta de tomar whey protein en Chile es simple: una porción del envase en 200–250 ml de líquido, agitada en un shaker, en cualquier momento del día que ayude a completar tu proteína total. No necesitas una ventana de 30 minutos después de entrenar para aprovecharla.',
      },
      { type: 'h2', text: 'Paso a paso: cómo preparar tu porción' },
      {
        type: 'ul',
        items: [
          'Revisa la ficha: la porción declarada varía entre productos. La whey FullEnergic de 1 kg indica 1 porción de aproximadamente 35–40 g en 200–250 ml de agua fría o leche descremada.',
          'Agrega el polvo al líquido, no el líquido al polvo: se disuelve mejor y deja menos grumos.',
          'Agita 10–15 segundos en un shaker y tómalo dentro del día; no necesita reposo ni horno.',
          'Si la ficha entrega un rango de proteína, como 24–27 g por porción, no lo transformes en una dosis fija: usa la porción que el fabricante declara.',
        ],
      },
      {
        type: 'p',
        text: 'El position stand de la International Society of Sports Nutrition sobre proteína y ejercicio recomienda repartir la ingesta a lo largo del día, idealmente cada 3–4 horas, con comidas de 20–40 g de proteína, y señala que el momento peri-entrenamiento importa sobre todo como una oportunidad para subir el total diario. Fuente: https://link.springer.com/article/10.1186/s12970-017-0177-8.',
      },
      { type: 'h2', text: '¿Antes o después de entrenar?' },
      {
        type: 'table',
        head: ['Momento', 'Cuándo conviene', 'Cómo prepararlo'],
        rows: [
          ['Después de entrenar', 'Cuando entrenaste en ayunas o tu comida anterior fue liviana', '1 porción en 200–250 ml de agua; suma un carbohidrato si tu objetivo es recuperar'],
          ['Media mañana o media tarde', 'Cuando no llegas a tu proteína diaria con las comidas', '1 porción en agua o leche como colación'],
          ['Antes de entrenar', 'Si te sienta bien y no te deja pesado en el estómago', '1 porción con agua, al menos 1–2 horas antes'],
          ['Antes de dormir', 'Si tu cena tiene poca proteína', '1 porción en leche o agua, según tolerancia'],
        ],
      },
      { type: 'h2', text: '¿Con agua o con leche?' },
      {
        type: 'p',
        text: 'Con agua: la opción más liviana, sin calorías ni lactosa añadida; conviene si estás en definición o si el envase es concentrado y ya contiene lactosa. Con leche: suma calorías, proteína y una textura más cremosa; conviene si buscas ganar peso o prefieres el sabor. En ambos casos cuenta esas calorías dentro de tu día.',
      },
      { type: 'h2', text: 'Cuánto cuesta tomar whey en Chile' },
      {
        type: 'table',
        head: ['Producto', 'Precio envase', 'Precio / 100 g proteína'],
        rows: WHEY_PRICE_ROWS,
      },
      {
        type: 'p',
        text: `Precios en pesos chilenos calculados desde las fichas vigentes: precio ÷ (porciones × proteína por porción) × 100. Por ejemplo, la whey FullEnergic de 1 kg cuesta ${formatPrice(WHEY_FOR_TIMING.price)}. Cuando la ficha da un rango o no declara porciones, mostramos «No declarado». Aviso de transparencia: NutriFit vende estos productos; la tabla compara solo nuestro catálogo, no es un ranking independiente del mercado chileno.`,
      },
      { type: 'h2', text: 'Errores frecuentes' },
      {
        type: 'ul',
        items: [
          'Tomar whey en vez de comidas completas de forma permanente: el suplemento complementa, no reemplaza una alimentación equilibrada.',
          'Doblar la porción porque entrenaste más: el exceso de proteína no se convierte automáticamente en más músculo.',
          'Comprar sin revisar sello, lote y vencimiento: en Chile puedes verificar el registro sanitario en el RNT del ISP (https://www.ispch.cl/rnt/).',
          'Mezclarla con líquido caliente: puede cambiar la textura y el sabor. Usa agua fría o a temperatura ambiente.',
        ],
      },
      {
        type: 'p',
        text: 'En NutriFit despachamos whey original con sello intacto y boleta, con entrega en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana. Si tienes dudas sobre cuál porción usar, escríbenos por WhatsApp antes de comprar.',
      },
    ],
    faq: [
      {
        q: '¿Cuántas porciones de whey protein debo tomar al día en Chile?',
        a: 'Depende de tu proteína total diaria. Como referencia, busca 4–6 comidas de 20–40 g de proteína repartidas en el día y usa whey para cubrir el faltante. Una o dos porciones suelen ser suficientes; no existe una regla universal de tres batidos diarios.',
      },
      {
        q: '¿Es mejor tomar whey con agua o con leche?',
        a: 'Con agua es más liviana y no agrega lactosa ni calorías; con leche es más cremosa y suma proteína y calorías. Elige según tu objetivo (definición o ganancia) y tu tolerancia digestiva.',
      },
      {
        q: '¿Tengo que tomarla justo después de entrenar?',
        a: 'No. La hora exacta importa menos que el total diario y el reparto de proteína. Después de entrenar es un momento práctico, especialmente si tu comida anterior fue liviana, pero una porción en otra comida también cumple el objetivo.',
      },
      {
        q: '¿Por qué algunas fichas chilenas dicen «No declarado» en la tabla de precios?',
        a: 'Porque el fabricante entrega un rango de proteína o no declara porciones. Preferimos marcar «No declarado» antes que inventar una dosis o un precio por 100 g de proteína.',
      },
      {
        q: '¿Cómo sé que la whey que compro en Chile es original?',
        a: 'Revisa sello intacto, lote y fecha de vencimiento legibles, pide boleta y consulta el Registro Nacional de Trámites del ISP en https://www.ispch.cl/rnt/.',
      },
    ],
  },
  {
    slug: 'omega-3-cuanto-epa-dha-tomar-chile',
    title: '¿Cuánto EPA y DHA tomar al día? Guía de omega-3 en Chile',
    excerpt:
      'Referencia de 250 mg de EPA + DHA, cuánto declaran los productos disponibles en Chile, precio por día en pesos y cuándo conviene pedir asesoría.',
    category: 'Nutrición',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      `La referencia internacional más citada para adultos es 250 mg de omega-3 de cadena larga al día, que en Chile se declara como EPA y DHA en las fichas; conviene contrastarla con lo que entrega cada envase. FNL Omega 3 Premium declara 800 mg de EPA y 400 mg de DHA por porción de 2 cápsulas y cuesta ${formatPrice(OMEGA_PREMIUM.price)} en 60 cápsulas (≈30 días). FNL Omega Veggie cuesta ${formatPrice(OMEGA_VEGGIE.price)} y no declara miligramos por cápsula, así que no estimamos su aporte diario.`,
    keywords: [
      'omega 3 cuánto EPA DHA tomar chile',
      'cuánto omega 3 al día chile',
      'omega 3 premium EPA DHA precio chile',
      'omega 3 vegano chile',
    ],
    products: [
      'fnl-omega-3-premium-800mg-epa-400mg-dha-60-capsulas',
      'fnl-omega-veggie-60-softgel-omega-3-vegetal',
    ],
    related: [
      'stack-suplementos',
      'como-saber-si-un-suplemento-es-original',
      'donde-comprar-suplementos-santiago',
    ],
    blocks: [
      {
        type: 'p',
        text: 'La pregunta correcta no es «cuántas cápsulas», sino «cuántos miligramos de EPA y DHA». Dos cápsulas de un producto pueden aportar 1.200 mg y las de otro mucho menos: por eso en Chile conviene leer la tabla nutricional antes de comparar precios.',
      },
      { type: 'h2', text: 'La referencia de 250 mg al día' },
      {
        type: 'p',
        text: 'El comunicado de la Autoridad Europea de Seguridad Alimentaria señala que una ingesta diaria de 250 mg de ácidos grasos omega-3 de cadena larga en adultos puede reducir el riesgo de enfermedad cardíaca. En las fichas chilenas, esos omega-3 de cadena larga se declaran como EPA y DHA. Es una referencia general, no una indicación médica ni una promesa de resultado. Fuente: https://www.efsa.europa.eu/en/press/news/nda100326.',
      },
      {
        type: 'p',
        text: 'En Chile no reemplazamos esa referencia por una cifra inventada: si consumes pescado azul varias veces por semana o tienes una condición médica, la dosis debe evaluarla un profesional. Lo que sí puedes hacer es verificar cuánto declara el envase que vas a comprar.',
      },
      { type: 'h2', text: 'Lo que declaran los productos en nuestro catálogo chileno' },
      {
        type: 'table',
        head: ['Producto', 'Porción declarada', 'EPA + DHA declarados', 'Precio envase', 'Costo diario estimado'],
        rows: [
          [
            OMEGA_PREMIUM.name,
            '2 cápsulas al día',
            '800 mg EPA + 400 mg DHA = 1.200 mg',
            formatPrice(OMEGA_PREMIUM.price),
            OMEGA_DAILY_COST,
          ],
          [
            OMEGA_VEGGIE.name,
            '1–2 softgel al día',
            'No declarado (solo indica DHA y EPA de microalgas)',
            formatPrice(OMEGA_VEGGIE.price),
            'No declarado',
          ],
        ],
      },
      {
        type: 'p',
        text: 'El costo diario del primero se calcula con 60 cápsulas a 2 por día = 30 días. El Omega Veggie declara un rango de 1–2 softgel y no informa miligramos por unidad, así que no convertimos ese rango en una dosis fija ni inventamos un costo exacto. Aviso de transparencia: NutriFit vende estos productos; la tabla compara solo nuestro catálogo chileno.',
      },
      { type: 'h2', text: 'Pescado, algas y ALA: no es lo mismo' },
      {
        type: 'ul',
        items: [
          'El aceite de pescado aporta EPA y DHA directamente. La ficha de FNL Omega 3 Premium declara 800 mg de EPA y 400 mg de DHA por porción de 2 cápsulas.',
          'Las microalgas son la fuente original de la que los peces obtienen omega-3; el Omega Veggie declara DHA y EPA vegetales, sin sabor a pescado.',
          'La chía, la linaza y las nueces aportan ALA, que el cuerpo convierte a EPA y DHA con baja eficiencia. No cuentes esos gramos como si fueran EPA y DHA ya formados.',
          'Toma los softgel con una comida que contenga algo de grasa: mejora la absorción de estos ácidos grasos liposolubles.',
        ],
      },
      { type: 'h2', text: 'Qué revisar antes de comprar omega-3 en Chile' },
      {
        type: 'ul',
        items: [
          'Miligramos exactos de EPA y DHA por porción, no solo «1.000 mg de aceite».',
          'Origen: pescado o microalgas, especialmente si eres vegano o tienes alergia al pescado.',
          'Número de cápsulas y porciones por envase, para calcular el costo real por día en pesos.',
          'Sello, lote y vencimiento, y boleta. El registro sanitario se revisa en el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'Si estás embarazada, lactando, tomas anticoagulantes o tienes una condición médica, consulta a tu médico o matrona antes de suplementarte. Esta guía es información general y no reemplaza la asesoría profesional. En NutriFit entregamos en estaciones de Metro de Santiago y puedes revisar la ficha completa de cada producto antes de decidir.',
      },
    ],
    faq: [
      {
        q: '¿Cuánto EPA y DHA debo tomar al día en Chile?',
        a: 'Como referencia general en adultos, 250 mg de omega-3 de cadena larga al día, declarados como EPA + DHA en las fichas (https://www.efsa.europa.eu/en/press/news/nda100326). Tu necesidad real depende de tu alimentación y de tu situación de salud; consulta a un profesional si tienes dudas.',
      },
      {
        q: '¿Cuántos miligramos aporta FNL Omega 3 Premium?',
        a: 'La ficha declara 800 mg de EPA y 400 mg de DHA por porción de 2 cápsulas: 1.200 mg en total. El envase de 60 cápsulas rinde ≈30 días a esa porción.',
      },
      {
        q: '¿Cuánto EPA y DHA tiene el Omega Veggie?',
        a: 'No declarado. La ficha indica que contiene DHA y EPA de microalgas y una dosis de 1–2 softgel al día, pero no informa miligramos por cápsula. Preferimos no estimar ese valor.',
      },
      {
        q: '¿Es mejor omega-3 de pescado o vegano?',
        a: 'Depende de tu dieta y tolerancia. El de pescado declara EPA y DHA directos; el de microalgas también, sin origen animal. La chía y la linaza aportan ALA, que se convierte con baja eficiencia.',
      },
      {
        q: '¿Puedo tomar omega-3 si estoy embarazada o tomo medicamentos?',
        a: 'Consulta primero a tu médico o matrona. La ficha de FNL Omega 3 Premium advierte que no se recomienda en embarazo, lactancia ni menores de 8 años salvo indicación profesional.',
      },
    ],
  },
  {
    slug: 'proteina-vegana-vs-whey-chile',
    title: '¿Proteína vegana o whey en Chile? Guía para elegir en 2026',
    excerpt:
      'Diferencias reales entre whey y proteína vegana, precios por porción en pesos chilenos y qué declara cada envase del catálogo local.',
    category: 'Comparativas',
    readTime: '7 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, whey y proteína vegana pueden cumplir el mismo objetivo si completas tu proteína diaria y entrenas. La whey es de origen lácteo; las opciones veganas de nuestro catálogo declaran soya con arveja o guisante y son sin lactosa. Un ensayo randomizado comparó proteína de arveja con whey durante 12 semanas y encontró resultados similares en grosor muscular; la elección práctica depende de tolerancia, dieta y precio por porción.',
    keywords: [
      'proteina vegana vs whey chile',
      'whey o proteina vegetal chile',
      'proteina vegana precio chile',
      'proteina sin lactosa chile',
    ],
    products: [
      'fullenergic-100-vegan-protein-cookies-cream-1kg',
      'fnl-vegan-protein-900g-proteina-vegana',
      'fullenergic-100-whey-protein-1kg',
      'whey-protein-fnl-947g-chocolate-suizo',
    ],
    related: [
      'cuanta-proteina-tomar-al-dia',
      'que-proteina-elegir',
      'precio-whey-protein-chile-2026',
      'bcaa-vs-whey-chile',
    ],
    blocks: [
      {
        type: 'p',
        text: 'La disputa whey versus vegana suele resolverse en la etiqueta, no en el marketing. Ambas pueden aportar proteína suficiente si tu dieta total cubre tus requerimientos y acompañas entrenamiento de fuerza. La diferencia está en el origen, la tolerancia digestiva, el perfil de aminoácidos y el precio por porción en pesos chilenos.',
      },
      { type: 'h2', text: 'Diferencias que sí se pueden verificar' },
      {
        type: 'table',
        head: ['Aspecto', 'Whey', 'Proteína vegana'],
        rows: [
          ['Origen', 'Suero de leche (lácteo)', 'Soya + arveja o guisante, según ficha'],
          ['Lactosa', 'Presente en concentrada; revisa la ficha', 'Declarada libre de lactosa en las opciones del catálogo'],
          ['Digestión', 'Suele ser rápida', 'Depende de la mezcla; la de soya y arveja se describe como textura más densa'],
          ['Perfil de aminoácidos', 'Completo, con BCAA y glutamina declarados', 'Completo según ficha; las proporciones exactas no siempre se declaran'],
          ['Precio', 'Compara precio por 100 g de proteína', 'Compara precio por porción declarada'],
        ],
      },
      {
        type: 'p',
        text: 'Un estudio randomizado doble ciego publicado en el Journal of the International Society of Sports Nutrition comparó proteína de arveja con whey durante 12 semanas de entrenamiento de fuerza y reportó incrementos similares de grosor muscular. No significa que todo polvo vegano sea equivalente: significa que el origen vegetal, por sí solo, no impide progresar. Fuente: https://link.springer.com/article/10.1186/s12970-014-0064-5.',
      },
      { type: 'h2', text: 'Precios reales en Chile: proteínas veganas del catálogo' },
      {
        type: 'table',
        head: ['Producto', 'Proteína por porción', 'Porciones declaradas', 'Precio envase', 'Precio / porción'],
        rows: VEGAN_PROTEIN_ROWS,
      },
      {
        type: 'p',
        text: 'Los valores salen de las fichas chilenas vigentes: porciones declaradas en texto libre y gramos de proteína por porción en la tabla nutricional. Si la ficha no declara porciones o entrega un rango, mostramos «No declarado». Aviso de transparencia: NutriFit vende estos productos; comparamos solo nuestro catálogo, no el mercado chileno completo.',
      },
      { type: 'h2', text: 'Cómo comparar contra una whey' },
      {
        type: 'p',
        text: 'Para whey usa el precio por 100 g de proteína calculado en nuestra guía de precios 2026: esa métrica corrige por la cantidad real de proteína y no solo por el peso del envase. Para las veganas de arriba mostramos precio por porción porque sus fichas declaran porciones, pero no siempre entregan el dato en el mismo formato. No mezclamos ambas cifras en una sola tabla para no comparar manzanas con peras.',
      },
      { type: 'h2', text: 'Cuál elegir según tu caso' },
      {
        type: 'ul',
        items: [
          'Eres vegano o evitas lácteos: elige una vegana declarada sin lactosa, como FullEnergic (soya + arveja) o FNL (guisante).',
          'Tienes intolerancia a la lactosa: una proteína vegana evita el problema sin depender de que la whey sea aislada.',
          'Buscas el menor precio por porción: compara las cifras en pesos de la tabla antes de decidir; la diferencia entre marcas puede ser grande.',
          'Prefieres sabor y disolución: las whey concentradas suelen mezclarse más fácil; la vegana de soya puede ser algo más densa.',
          'No entrenas ni necesitas más proteína: ninguna de las dos es obligatoria; primero revisa tu alimentación habitual.',
        ],
      },
      {
        type: 'p',
        text: 'El position stand de la ISSN sobre proteína y ejercicio resume la idea clave: el total diario y el reparto de la proteína importan más que la fuente específica cuando el perfil de aminoácidos es adecuado. Fuente: https://link.springer.com/article/10.1186/s12970-017-0177-8.',
      },
      {
        type: 'p',
        text: 'En NutriFit vendemos ambas opciones con sello intacto, boleta y entrega en Metro de Santiago o a domicilio. Revisa el registro sanitario en el RNT del ISP si quieres confirmar el producto antes de comprar: https://www.ispch.cl/rnt/.',
      },
    ],
    faq: [
      {
        q: '¿La proteína vegana da menos músculo que la whey en Chile?',
        a: 'No por su origen. Un ensayo de 12 semanas con proteína de arveja y whey encontró resultados similares en grosor muscular. Lo decisivo es completar tu proteína diaria, entrenar y elegir un producto con perfil de aminoácidos declarado.',
      },
      {
        q: '¿Cuál es más barata en Chile, whey o vegana?',
        a: `Depende del producto. En nuestro catálogo, la vegana FullEnergic cuesta ${pricePerDeclaredServing(VEGAN_PROTEIN_PRODUCTS[0])} por porción declarada y la FNL ${pricePerDeclaredServing(VEGAN_PROTEIN_PRODUCTS[1])}. Para whey compara el precio por 100 g de proteína en nuestra guía de precios 2026.`,
      },
      {
        q: '¿La proteína vegana contiene BCAA?',
        a: 'Las fichas declaran perfiles completos de aminoácidos, pero no siempre entregan gramos específicos de leucina, isoleucina y valina. Si necesitas cifras exactas, revisa la etiqueta del envase que vas a comprar.',
      },
      {
        q: '¿Puedo tomar whey si soy intolerante a la lactosa?',
        a: 'La whey concentrada contiene lactosa. Si tienes intolerancia, evalúa una whey aislada o una proteína vegana declarada sin lactosa como las de esta guía.',
      },
      {
        q: '¿Por qué aparece «No declarado» en alguna fila?',
        a: 'Porque la ficha no entrega el dato en formato verificable o entrega un rango. No convertimos estimaciones en cifras fijas: es la misma regla que usamos en todas las guías de NutriFit.',
      },
    ],
  },
  {
    slug: 'bcaa-vs-whey-chile',
    title: '¿Necesitas BCAA si ya tomas whey? Comparativa para Chile',
    excerpt:
      'Qué aportan los BCAA y la whey, qué declara la ficha chilena de cada producto y cuándo tiene sentido comprar uno u otro.',
    category: 'Comparativas',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, si ya tomas whey protein y completas tu proteína diaria, no necesitas BCAA: la whey incluye leucina, isoleucina y valina dentro de un perfil completo. Una revisión del Journal of the International Society of Sports Nutrition concluye que afirmar que los BCAA solos estimulan la síntesis proteica no está justificado. FNL BCAA + Amino declara 11 aminoácidos y 6 cápsulas al día, pero no declara gramos de proteína por porción: no reemplaza una porción de whey.',
    keywords: [
      'bcaa vs whey chile',
      '¿necesito bcaa si tomo whey?',
      'bcaa proteina completa diferencia',
      'bcaa precio chile',
    ],
    products: [
      'fnl-bcaa-amino-180-capsulas',
      'fullenergic-100-whey-protein-1kg',
      'whey-protein-fnl-947g-chocolate-suizo',
    ],
    related: ['whey-o-creatina-cual-elegir', 'como-tomar-whey-protein-chile', 'stack-suplementos', 'que-proteina-elegir'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta en Chile es no, en la mayoría de los casos. Los BCAA son tres aminoácidos esenciales: leucina, isoleucina y valina. La whey protein es una proteína completa que ya los contiene junto con los otros aminoácidos esenciales. Si tu dieta cubre tu proteína diaria, agregar BCAA no aporta una pieza que faltaba.',
      },
      { type: 'h2', text: 'Qué dice la evidencia' },
      {
        type: 'p',
        text: 'La revisión «Branched-chain amino acids and muscle protein synthesis in humans: myth or reality?» concluye que la afirmación de que consumir BCAA estimula la síntesis de proteína muscular o genera una respuesta anabólica en personas no está justificada: para construir proteína se necesitan los 20 aminoácidos, no solo tres. Fuente: https://link.springer.com/article/10.1186/s12970-017-0184-9.',
      },
      {
        type: 'p',
        text: 'El position stand de la ISSN sobre proteína y ejercicio prioriza el total diario y la distribución de comidas con 20–40 g de proteína. Fuente: https://link.springer.com/article/10.1186/s12970-017-0177-8.',
      },
      { type: 'h2', text: 'Comparativa con productos disponibles en Chile' },
      {
        type: 'table',
        head: ['Producto', 'Qué declara la ficha', 'Uso según ficha', 'Precio envase'],
        rows: [
          [
            BCAA_PRODUCT.name,
            'BCAA + 11 aminoácidos (leucina, isoleucina, valina, glutamina y otros). Gramos de proteína por porción: No declarado',
            '6 cápsulas al día, idealmente después de entrenar o entre comidas',
            formatPrice(BCAA_PRODUCT.price),
          ],
          [
            WHEY_FOR_TIMING.name,
            'Whey concentrada con perfil completo de aminoácidos; proteína por porción declarada como rango 24–27 g',
            '1 porción en 200–250 ml de agua o leche después de entrenar o como colación',
            formatPrice(WHEY_FOR_TIMING.price),
          ],
        ],
      },
      {
        type: 'p',
        text: 'Ojo con la diferencia importante: un BCAA aislado aporta solo tres aminoácidos, pero el producto de esta tabla declara 11. Aun así, no declara cuántos gramos de proteína completa entrega por porción, así que no equivale a una porción de whey. Precios en pesos chilenos. Aviso de transparencia: NutriFit vende estos productos; comparamos solo nuestro catálogo.',
      },
      { type: 'h2', text: 'Entonces, ¿cuándo tiene sentido comprar BCAA?' },
      {
        type: 'ul',
        items: [
          'Si prefieres un formato en cápsulas y te resulta cómodo tomarlo después de entrenar, entendiendo que complementa y no reemplaza tu proteína diaria.',
          'Si tu alimentación ya cubre proteína, la prioridad debería ser una proteína completa como whey o vegana antes que BCAA aislados.',
          'Si tienes una indicación profesional específica, sigue esa indicación por sobre una guía general.',
          'Si el envase no declara gramos de aminoácidos por porción, pide el detalle antes de comprar: en Chile tienes derecho a revisar la etiqueta.',
        ],
      },
      {
        type: 'p',
        text: 'Verifica siempre sello, lote y vencimiento, y consulta el registro sanitario en el RNT del ISP: https://www.ispch.cl/rnt/. En NutriFit despachamos con boleta y entrega en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana.',
      },
    ],
    faq: [
      {
        q: '¿Necesito BCAA si ya tomo whey protein?',
        a: 'En general no. La whey es una proteína completa que ya incluye leucina, isoleucina y valina. Si llegas a tu proteína diaria, los BCAA agregados no aportan un aminoácido faltante. Revisión de referencia: https://link.springer.com/article/10.1186/s12970-017-0184-9.',
      },
      {
        q: '¿Cuántos gramos de BCAA declara FNL BCAA + Amino?',
        a: 'No declarado. La ficha lista los aminoácidos presentes y una posología de 6 cápsulas al día, pero no informa gramos por porción. No estimamos ese valor.',
      },
      {
        q: '¿Los BCAA ayudan a ganar músculo?',
        a: 'Sin los otros aminoácidos esenciales y sin suficiente proteína total, la evidencia no respalda afirmar que estimulen la síntesis muscular. Fuente: https://link.springer.com/article/10.1186/s12970-017-0184-9.',
      },
      {
        q: '¿Puedo tomar BCAA en ayunas?',
        a: 'Puedes hacerlo si tu ficha lo permite y te sienta bien, pero no reemplaza una comida ni una porción de proteína completa. Si entrenas en ayunas, una porción de whey o vegana después del entrenamiento es una forma más directa de sumar proteína total.',
      },
      {
        q: '¿Dónde compro BCAA o whey originales en Chile?',
        a: 'Revisa sello, lote, vencimiento y boleta, y valida el registro en el RNT del ISP: https://www.ispch.cl/rnt/. En NutriFit puedes comparar fichas y recibir en Metro de Santiago.',
      },
    ],
  },
  {
    slug: 'berberina-como-tomar-chile',
    title: 'Berberina 1000 mg: cómo tomarla y qué dice la evidencia en Chile',
    excerpt:
      'Dosis declarada, horario, precio real por día y límites de la evidencia. Guía local sin promesas de peso ni reemplazo de tratamiento.',
    category: 'Guías',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, Rain Berberina 1000 mg declara 500 mg por cápsula y 2 cápsulas al día (una con el almuerzo y otra con la cena): 60 cápsulas cuestan ' +
      formatPrice(BERBERINA.price) +
      ', unos ' +
      dailyCost(BERBERINA, 30).replace(' / día', '') +
      '. Un metaanálisis de 18 documentos encontró diferencias en marcadores metabólicos con berberina sola, pero eso no la convierte en un tratamiento ni en un quemador de grasa: sigue la ficha y consulta si tomas medicamentos.',
    keywords: [
      'berberina chile',
      'berberina como tomar',
      'berberina 1000 mg precio chile',
      'berberina para que sirve chile',
    ],
    products: [BERBERINA.slug, SHILAJIT.slug],
    related: ['rain-vs-fnl', 'donde-comprar-suplementos-santiago', 'como-saber-si-un-suplemento-es-original'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta en Chile es: la dosis que declara el envase de Rain Berberina es 2 cápsulas diarias de 500 mg, repartidas con el almuerzo y la cena. El envase de 60 cápsulas declara 1 mes de uso, así que el costo diario se calcula con el precio del catálogo: ' +
          dailyCost(BERBERINA, 30) +
          '. No hay una dosis universal válida para todas las personas.',
      },
      { type: 'h2', text: 'Qué dice la evidencia (y qué no dice)' },
      {
        type: 'p',
        text: 'El metaanálisis «Efficacy and Safety of Berberine Alone for Several Metabolic Disorders» reunió 18 documentos elegibles y reportó diferencias estadísticas en triglicéridos, colesterol total, LDL, HDL, HOMA-IR y glucosa en ayunas. Los propios autores plantean que se necesitan estudios mejores. No es un medicamento, no reemplaza un tratamiento indicado por un médico y esta guía no promete pérdida de peso. Fuente: https://pmc.ncbi.nlm.nih.gov/articles/PMC8107691/.',
      },
      { type: 'h2', text: 'Ficha del producto disponible en nuestro catálogo' },
      {
        type: 'table',
        head: ['Producto', 'Dosis declarada', 'Envase', 'Precio envase', 'Costo diario'],
        rows: [
          [
            BERBERINA.name,
            '500 mg por cápsula; 2 cápsulas al día (1.000 mg/día)',
            '60 cápsulas vegetales (1 mes)',
            formatPrice(BERBERINA.price),
            dailyCost(BERBERINA, 30),
          ],
        ],
      },
      {
        type: 'p',
        text: 'Precios en pesos chilenos, calculados desde las fichas vigentes: precio ÷ 30 días declarados. Aviso de transparencia: NutriFit vende estos productos; mostramos solo nuestro catálogo, no un ranking independiente. Si una ficha no declara un dato, en nuestras guías aparece «No declarado».',
      },
      { type: 'h2', text: 'Cómo usarla con criterio' },
      {
        type: 'ul',
        items: [
          'Respeta la posología de la etiqueta: 1 cápsula con el almuerzo y 1 con la cena, con abundante agua.',
          'Si tomas medicamentos para la glucosa, anticoagulantes o tienes una condición crónica, consulta al profesional antes de empezar: la evidencia no sustituye la indicación clínica.',
          'No la combines automáticamente con otros productos para «bajar de peso»: revisa las etiquetas y evita duplicar ingredientes.',
          'Compra con boleta, revisa lote y vencimiento, y valida el registro sanitario en el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'En NutriFit puedes revisar la ficha completa y recibir tu pedido en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana. Ante cualquier duda sobre dosis o interacciones, la indicación profesional prevalece sobre esta guía.',
      },
    ],
    faq: [
      {
        q: '¿Cuántas cápsulas de berberina 1000 mg debo tomar al día?',
        a: 'La ficha de Rain Berberina declara 2 cápsulas diarias de 500 mg: una con el almuerzo y otra con la cena, para 1.000 mg al día. No excedas la dosis del envase sin indicación profesional.',
      },
      {
        q: '¿Cuánto cuesta la berberina al mes en Chile?',
        a: 'El envase de 60 cápsulas cuesta ' + formatPrice(BERBERINA.price) + ' en nuestro catálogo. Como declara 30 días de uso, el costo estimado es ' + dailyCost(BERBERINA, 30) + '. Precio en pesos chilenos.',
      },
      {
        q: '¿La berberina sirve para bajar de peso?',
        a: 'No lo prometemos. El metaanálisis citado estudió marcadores metabólicos, no pérdida de peso garantizada. Fuente: https://pmc.ncbi.nlm.nih.gov/articles/PMC8107691/.',
      },
      {
        q: '¿Puedo tomar berberina si estoy con medicamentos?',
        a: 'Consulta primero al profesional que te los indicó. Un suplemento no reemplaza un tratamiento ni debe sumarse sin revisar posibles interacciones.',
      },
      {
        q: '¿Dónde compro berberina original en Santiago?',
        a: 'Revisa sello, lote, vencimiento y boleta, y consulta el RNT del ISP: https://www.ispch.cl/rnt/. NutriFit entrega en Metro de Santiago y a domicilio en la Región Metropolitana.',
      },
    ],
  },
  {
    slug: 'colageno-hidrolizado-cuantos-mg-chile',
    title: 'Colágeno hidrolizado en Chile: cuánto tomar y qué declara la evidencia',
    excerpt:
      'Qué dicen las fichas locales, cuánto cuesta al día y por qué no prometemos cambios en la piel sin evidencia de calidad.',
    category: 'Guías',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, FNL Colágeno Hidrolizado declara péptidos tipo I de bovino de ≤2.000 Da, 2 cápsulas al día y 150 cápsulas (2,5 meses) por ' +
      formatPrice(COLAGENO.price) +
      ' (≈' +
      formatPrice(Math.round(COLAGENO.price / 75)) +
      '/día). Un metaanálisis de 23 ensayos mostró mejoras al agrupar todos los estudios, pero al separar por financiamiento y calidad desaparecieron: por eso no prometemos cambios en piel, uñas ni articulaciones.',
    keywords: [
      'colageno hidrolizado chile',
      'cuanto tomar colageno en capsulas',
      'colageno hidrolizado precio chile',
      'colageno para la piel evidencia',
    ],
    products: [COLAGENO.slug, WHEY_WOMAN.slug],
    related: ['como-saber-si-un-suplemento-es-original', 'cuanta-proteina-tomar-al-dia', 'mejores-marcas-suplementos-chile'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta en Chile es seguir la posología de la ficha: 2 cápsulas al día con agua o jugo natural. La presentación de 150 cápsulas declara 2,5 meses (75 días), por lo que el costo es ' +
          formatPrice(Math.round(COLAGENO.price / 75)) +
          ' al día con el precio de ' +
          formatPrice(COLAGENO.price) +
          '. La ficha no declara miligramos de colágeno por cápsula: ese dato queda como «No declarado».',
      },
      { type: 'h2', text: 'Qué encontró la evidencia' },
      {
        type: 'p',
        text: 'Una revisión sistemática y metaanálisis de 23 ensayos randomizados (1.474 participantes) informó mejoras en hidratación, elasticidad y arrugas al agrupar todos los estudios. Pero al separarlos, los estudios sin financiamiento farmacéutico no mostraron efecto y los estudios de alta calidad tampoco; la conclusión de los autores es que hoy no hay evidencia clínica que respalde usar colágeno para prevenir o tratar el envejecimiento de la piel. Fuentes: https://pubmed.ncbi.nlm.nih.gov/40324552/ y https://doi.org/10.1016/j.amjmed.2025.04.034.',
      },
      { type: 'h2', text: 'Qué puedes comparar en el catálogo chileno' },
      {
        type: 'table',
        head: ['Producto', 'Colágeno declarado', 'Dosis según ficha', 'Precio envase', 'Costo diario'],
        rows: [
          [
            COLAGENO.name,
            'Péptidos tipo I bovino ≤2.000 Da; mg por cápsula: No declarado',
            '2 cápsulas al día',
            formatPrice(COLAGENO.price),
            formatPrice(Math.round(COLAGENO.price / 75)) + ' / día (75 días declarados)',
          ],
          [
            WHEY_WOMAN.name,
            'Colágeno hidrolizado en ingredientes; mg por porción: No declarado',
            '1 porción en 200–250 ml de agua o leche',
            formatPrice(WHEY_WOMAN.price),
            'No declarado',
          ],
        ],
      },
      {
        type: 'p',
        text: 'Precios en pesos chilenos. Calculamos el costo diario solo cuando el envase declara una cantidad de días o de cápsulas y una dosis única; si no, mostramos «No declarado». Aviso de transparencia: NutriFit vende estos productos; esta tabla compara solo nuestro catálogo.',
      },
      { type: 'h2', text: 'Cómo elegir sin dejarse llevar por el marketing' },
      {
        type: 'ul',
        items: [
          'Pide la etiqueta: si no indica miligramos de colágeno por porción ni peso molecular, no puedes comparar dosis entre marcas.',
          'Si buscas proteína para masa muscular, prioriza una proteína completa con gramos declarados; el colágeno no se usa como reemplazo de una porción de whey.',
          'No interpretes «2,5 meses» como una promesa de resultados: es solo el rendimiento declarado del envase.',
          'Verifica sello, lote y vencimiento, y consulta el registro sanitario en el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'En NutriFit despachamos con boleta y ofrecemos entrega en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana. Esta guía es información, no indicación médica.',
      },
    ],
    faq: [
      {
        q: '¿Cuánto colágeno hidrolizado debo tomar al día?',
        a: 'Sigue la ficha del producto: FNL Colágeno Hidrolizado indica 2 cápsulas diarias. No declares una dosis en miligramos si el envase no la informa: en la ficha de este producto aparece como «No declarado».',
      },
      {
        q: '¿Cuánto dura y cuánto cuesta al día el envase de 150 cápsulas?',
        a: 'La ficha declara 2,5 meses (75 días) a 2 cápsulas diarias y un precio de ' + formatPrice(COLAGENO.price) + '. El costo estimado es ' + formatPrice(Math.round(COLAGENO.price / 75)) + ' al día.',
      },
      {
        q: '¿El colágeno mejora la piel?',
        a: 'No podemos afirmarlo como resultado garantizado. El metaanálisis de 23 ensayos encontró mejoras al agrupar los estudios, pero no en los estudios de alta calidad ni en los sin financiamiento farmacéutico. Fuente: https://pubmed.ncbi.nlm.nih.gov/40324552/.',
      },
      {
        q: '¿El colágeno reemplaza la proteína de mi entrenamiento?',
        a: 'No. FNL Sport Nutrition Whey Protein Woman declara 28 g de proteína por porción; el colágeno hidrolizado de esa ficha no declara miligramos. Para proteína total, revisa siempre los gramos declarados.',
      },
      {
        q: '¿Dónde comprar colágeno original en Santiago?',
        a: 'Revisa lote, vencimiento y boleta, y valida el registro en el RNT del ISP: https://www.ispch.cl/rnt/. En NutriFit puedes recibir en Metro de Santiago.',
      },
    ],
  },
  {
    slug: 'l-carnitina-para-que-sirve-chile',
    title: 'L-carnitina: para qué sirve y cuánto tomar en Chile',
    excerpt:
      'Dosis declarada, precio por día y lo que muestran realmente los estudios: rendimiento en alta intensidad, no “quema grasa” garantizada.',
    category: 'Guías',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, FNL L-Carnitina declara 500 mg de L-carnitina tartrato por cápsula y 3 cápsulas al día: 1.500 mg de tartrato diarios, 90 cápsulas por ' +
      formatPrice(CARNITINA.price) +
      ' (≈' +
      formatPrice(Math.round(CARNITINA.price / 30)) +
      '/día). Una revisión sistemática encontró efectos en rendimiento de alta intensidad con dosis distintas a la de esta ficha y sin mejoras en ejercicio moderado; no hay base para prometer que «quema grasa».',
    keywords: [
      'l carnitina chile',
      'carnitina para que sirve',
      'cuanto tomar l carnitina',
      'l carnitina precio chile',
    ],
    products: [CARNITINA.slug, 'fnl-creatina-monohidratada-1kg-200-porciones-6-6-meses'],
    related: ['creatina-guia-completa', 'stack-suplementos', 'donde-comprar-suplementos-santiago'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta: la L-carnitina participa en el transporte de ácidos grasos a la mitocondria, pero eso no significa que tomarla queme grasa por sí sola. La ficha chilena de FNL declara 500 mg de L-carnitina tartrato por cápsula y 3 cápsulas diarias con agua: 1.500 mg de tartrato al día, con un costo de ' +
          formatPrice(Math.round(CARNITINA.price / 30)) +
          ' diarios para un envase de ' +
          formatPrice(CARNITINA.price) +
          '. La ficha no declara cuántos miligramos de L-carnitina base contiene ese tartrato: «No declarado».',
      },
      { type: 'h2', text: 'Qué muestran los estudios' },
      {
        type: 'p',
        text: 'Una revisión sistemática de 11 estudios encontró que 3–4 g ingeridos 60–90 minutos antes de la prueba, o 2–2,72 g/día durante 9–24 semanas, mejoraron algunas variables de rendimiento de alta intensidad; no hubo mejoras en ejercicio de intensidad moderada. La dosis de la ficha local (1.500 mg de tartrato al día) es menor a esos rangos estudiados, así que no podemos trasladar esos resultados al producto. Fuente: https://pmc.ncbi.nlm.nih.gov/articles/PMC8704793/.',
      },
      {
        type: 'p',
        text: 'Una revisión sistemática más reciente de 18 estudios indicó que L-carnitina puede favorecer algunos resultados de resistencia, pero su fama de ayudante para “quemar grasa” no está respaldada por la evidencia a corto plazo. Fuente: https://doi.org/10.1123/ijsnem.2026-0077.',
      },
      { type: 'h2', text: 'Ficha y precio reales en Chile' },
      {
        type: 'table',
        head: ['Producto', 'Forma declarada', 'Dosis según ficha', 'Precio envase', 'Costo diario'],
        rows: [
          [
            CARNITINA.name,
            '500 mg de L-carnitina tartrato por cápsula; mg de base: No declarado',
            '3 cápsulas al día con abundante agua',
            formatPrice(CARNITINA.price),
            formatPrice(Math.round(CARNITINA.price / 30)) + ' / día (30 días declarados)',
          ],
        ],
      },
      {
        type: 'p',
        text: 'Precio en pesos chilenos calculado desde la ficha: 90 cápsulas ÷ 3 diarias = 30 días. Aviso de transparencia: NutriFit vende estos productos; mostramos nuestro catálogo y no un ranking independiente.',
      },
      { type: 'h2', text: 'Cómo usarla con expectativas realistas' },
      {
        type: 'ul',
        items: [
          'Sigue la dosis de la etiqueta y no esperes un efecto «quemagrasas»: la pérdida de peso depende del balance energético total.',
          'Si tu prioridad es rendimiento, compara primero creatina y proteína con gramos declarados; la carnitina no las reemplaza.',
          'La cápsula contiene gelatina: la ficha indica que no es apta para veganos.',
          'Revisa lote, vencimiento y boleta, y valida el registro sanitario en el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'NutriFit entrega en Metro de Santiago y a domicilio en la Región Metropolitana. Si tienes una condición médica o tomas medicamentos, consulta al profesional antes de suplementarte.',
      },
    ],
    faq: [
      {
        q: '¿Para qué sirve la L-carnitina?',
        a: 'Participa en el transporte de ácidos grasos a las mitocondrias. En estudios de alta intensidad se han observado efectos en algunas variables de rendimiento, pero no en ejercicio moderado y sin prueba de “quema grasa”. Fuente: https://pmc.ncbi.nlm.nih.gov/articles/PMC8704793/.',
      },
      {
        q: '¿Cuánto tomar según la ficha de FNL?',
        a: '3 cápsulas al día con abundante agua. Cada cápsula declara 500 mg de L-carnitina tartrato, para 1.500 mg de tartrato diarios. Los miligramos de L-carnitina base no están declarados.',
      },
      {
        q: '¿Cuánto cuesta al mes en Chile?',
        a: 'El envase de 90 cápsulas cuesta ' + formatPrice(CARNITINA.price) + '. A 3 cápsulas diarias declara 30 días, es decir ' + formatPrice(Math.round(CARNITINA.price / 30)) + ' al día.',
      },
      {
        q: '¿Sirve para adelgazar?',
        a: 'No lo prometemos. Las revisiones citadas no respaldan la fama de la L-carnitina como quemador de grasa a corto plazo: https://doi.org/10.1123/ijsnem.2026-0077.',
      },
      {
        q: '¿Dónde comprar L-carnitina en Santiago?',
        a: 'Pide boleta, revisa lote y vencimiento, y verifica el registro en el RNT del ISP: https://www.ispch.cl/rnt/. NutriFit entrega en estaciones de Metro de Santiago.',
      },
    ],
  },
  {
    slug: 'citrulina-vs-arginina-chile',
    title: 'Citrulina vs arginina: cuál elegir en Chile (dosis y precios reales)',
    excerpt:
      'Diferencia farmacológica, dosis declaradas, precios CLP y cuándo tiene sentido cada formato. Sin promesas de “pump” garantizado.',
    category: 'Comparativas',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'La L-citrulina es precursora de la L-arginina y, según una revisión de farmacología clínica, evita el metabolismo hepático de primer paso y tiene mayor biodisponibilidad. En el catálogo de NutriFit en Chile, Rain L-Citrulina declara 600 mg por cápsula y 3 al día (' +
      formatPrice(CITRULINA.price) +
      ', ≈' +
      formatPrice(Math.round(CITRULINA.price / 30)) +
      '/día), frente a FNL L-Arginina con 650 mg por cápsula y 1 al día (' +
      formatPrice(ARGININA.price) +
      ', ≈' +
      formatPrice(Math.round(ARGININA.price / 200)) +
      '/día). Comparamos etiqueta y precio, no calidad no verificable.',
    keywords: [
      'citrulina vs arginina chile',
      'citrulina o arginina cual elegir',
      'citrulina precio chile',
      'arginina 650 mg precio chile',
    ],
    products: [CITRULINA.slug, ARGININA.slug, NO_BOOSTER.slug],
    related: ['rain-vs-fnl', 'stack-suplementos', 'bcaa-vs-whey-chile'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta: si eliges entre citrulina y arginina por cómo se absorben, la revisión farmacológica describe a la L-citrulina como precursora de L-arginina con mayor biodisponibilidad porque evita el primer paso hepático y circula más tiempo. Eso no garantiza más “pump” ni resultados deportivos: los propios autores piden más estudios farmacocinéticos. Fuente: https://pmc.ncbi.nlm.nih.gov/articles/PMC7274894/.',
      },
      { type: 'h2', text: 'Dosis y precios declarados en Chile' },
      {
        type: 'table',
        head: ['Producto', 'Principio declarado', 'Dosis según ficha', 'Precio envase', 'Costo diario'],
        rows: [
          [
            CITRULINA.name,
            '600 mg de L-citrulina por cápsula; 1.800 mg/día con 3 cápsulas',
            '1 cápsula 3 veces al día; antes de entrenar, 30–60 min',
            formatPrice(CITRULINA.price),
            dailyCost(CITRULINA, 30),
          ],
          [
            ARGININA.name,
            '650 mg de L-arginina por porción',
            '1 cápsula al día con un vaso de agua',
            formatPrice(ARGININA.price),
            dailyCost(ARGININA, 200),
          ],
          [
            NO_BOOSTER.name,
            '400 mg L-arginina + 50 mg L-citrulina por porción de 2 cápsulas',
            '2 cápsulas al día, 30–45 min antes de entrenar',
            formatPrice(NO_BOOSTER.price),
            dailyCost(NO_BOOSTER, 30),
          ],
        ],
      },
      {
        type: 'p',
        text: 'Precios en pesos chilenos calculados solo con días declarados: 90 cápsulas ÷ 3, 200 cápsulas ÷ 1 y 60 cápsulas ÷ 2, respectivamente. Aviso de transparencia: NutriFit vende estos productos; comparamos catálogo propio, presentación, dosis y precio, no atribuimos calidad superior sin evidencia verificable.',
      },
      { type: 'h2', text: 'Cómo decidir según tu objetivo' },
      {
        type: 'ul',
        items: [
          'Si prefieres un solo aminoácido con dosis clara, la ficha de Rain L-Citrulina declara 600 mg por cápsula y permite repartir 3 cápsulas diarias.',
          'Si buscas un formato simple de 1 cápsula, FNL L-Arginina declara 650 mg por porción y 200 cápsulas por envase.',
          'Si quieres una mezcla, Rain Óxido Nítrico declara 400 mg de arginina y 50 mg de citrulina por porción: revisa si te conviene esa combinación antes de pagar por ella.',
          'Verifica sello, lote, vencimiento y boleta, y revisa el registro sanitario en el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'Tanto la citrulina como la arginina pueden combinarse con otros suplementos, pero no reemplazan proteína completa, creatina ni una alimentación suficiente. NutriFit despacha con boleta y entrega en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana.',
      },
    ],
    faq: [
      {
        q: '¿Cuál es la diferencia entre citrulina y arginina?',
        a: 'La L-citrulina es precursora de la L-arginina. Según la revisión farmacológica citada, evita el metabolismo hepático de primer paso, tiene mayor biodisponibilidad y una circulación más prolongada. Fuente: https://pmc.ncbi.nlm.nih.gov/articles/PMC7274894/.',
      },
      {
        q: '¿Cuánto cuesta cada una al día en Chile?',
        a: 'Rain L-Citrulina: ' + formatPrice(CITRULINA.price) + ' por 90 cápsulas a 3 diarias (' + dailyCost(CITRULINA, 30) + '). FNL L-Arginina: ' + formatPrice(ARGININA.price) + ' por 200 cápsulas a 1 diaria (' + dailyCost(ARGININA, 200) + ').',
      },
      {
        q: '¿La citrulina da más “pump” que la arginina?',
        a: 'No lo garantizamos. La diferencia demostrada en la fuente citada es farmacocinética, no una promesa de resultado visible en el entrenamiento.',
      },
      {
        q: '¿Puedo tomar la mezcla de óxido nítrico en vez de elegir una?',
        a: 'Puedes comparar la ficha: Rain Óxido Nítrico declara 400 mg de arginina y 50 mg de citrulina por porción de 2 cápsulas, con un costo de ' + dailyCost(NO_BOOSTER, 30) + '. Revisa si esa dosis se ajusta a lo que buscas.',
      },
      {
        q: '¿Dónde comprar citrulina o arginina originales en Santiago?',
        a: 'Verifica lote, vencimiento y boleta, y consulta el RNT del ISP: https://www.ispch.cl/rnt/. NutriFit ofrece entrega en Metro de Santiago.',
      },
    ],
  },
  {
    slug: 'ashwagandha-800mg-como-tomar-chile',
    title: 'Ashwagandha 800 mg en Chile: cómo tomarla y qué dice la evidencia',
    excerpt:
      'Dosis declarada, precio por día y la diferencia entre cortisol y estrés percibido. Sin promesas de relajación garantizada.',
    category: 'Guías',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, FNL Ashwagandha declara 800 mg de ashwagandha con vitamina B6 y B12, 2 cápsulas al día y 90 cápsulas (1,5 meses) por ' +
      formatPrice(ASHWAGANDHA.price) +
      ' (≈' +
      formatPrice(Math.round(ASHWAGANDHA.price / 45)) +
      '/día). Una revisión sistemática con metaanálisis encontró una baja significativa de cortisol, pero no mejoró el estrés percibido: por eso no prometemos «menos estrés». La ficha no precisa si los 800 mg son por cápsula o por porción diaria: No declarado.',
    keywords: [
      'ashwagandha chile',
      'ashwagandha 800 mg como tomar',
      'ashwagandha precio chile',
      'ashwagandha estres evidencia',
    ],
    products: [ASHWAGANDHA.slug, MELENA.slug],
    related: ['donde-comprar-suplementos-santiago', 'melena-de-leon-para-que-sirve-chile', 'como-saber-si-un-suplemento-es-original'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta en Chile es seguir la ficha: 2 cápsulas al día con abundante agua. El envase de 90 cápsulas declara 1,5 meses (45 días), por lo que el costo es ' +
          dailyCost(ASHWAGANDHA, 45) +
          ' con un precio de ' +
          formatPrice(ASHWAGANDHA.price) +
          '. La ficha declara «800 mg» de ashwagandha, 10 mg de vitamina B6 y 12 mcg de B12, pero no indica si esas cantidades son por cápsula o por porción diaria: «No declarado».',
      },
      { type: 'h2', text: 'Qué encontró la evidencia (y qué no)' },
      {
        type: 'p',
        text: 'Una revisión sistemática con metaanálisis de ensayos randomizados (7 estudios para cortisol y 6 para estrés percibido, 488 participantes) encontró una reducción significativa de cortisol (-1,16 µg/dL; IC 95% -1,64 a -0,69; p<0,001), pero ningún efecto significativo en la escala de estrés percibido (SMD -0,355; IC 95% -1,188 a 0,47; p=0,40). La heterogeneidad fue moderada (I²=50,9%), el riesgo de sesgo fue en general moderado y los autores piden más datos de seguridad a largo plazo y de dosis. Un marcador biológico no equivale a sentir menos estrés: no prometemos cambios en ánimo, sueño ni ansiedad. Fuentes: https://pubmed.ncbi.nlm.nih.gov/40746175/ y https://doi.org/10.1177/02601060251363647.',
      },
      { type: 'h2', text: 'Ficha y precio reales en Chile' },
      {
        type: 'table',
        head: ['Producto', 'Declaración de la ficha', 'Dosis según ficha', 'Precio envase', 'Costo diario'],
        rows: [
          [
            ASHWAGANDHA.name,
            '800 mg de ashwagandha; B6 10 mg y B12 12 mcg (por cápsula o porción: No declarado)',
            '2 cápsulas al día con abundante agua',
            formatPrice(ASHWAGANDHA.price),
            dailyCost(ASHWAGANDHA, 45),
          ],
        ],
      },
      {
        type: 'p',
        text: 'Precio en pesos chilenos calculado desde la ficha: 90 cápsulas ÷ 2 diarias = 45 días declarados. Aviso de transparencia: NutriFit vende estos productos; mostramos solo nuestro catálogo, no un ranking independiente. Si una ficha no declara un dato, en nuestras guías aparece «No declarado».',
      },
      { type: 'h2', text: 'Cómo usarla con criterio' },
      {
        type: 'ul',
        items: [
          'Respeta la posología del envase: 2 cápsulas diarias con abundante agua, sin duplicar dosis por sentir que “no funciona”.',
          'Si estás embarazada, en lactancia, tienes una condición hepática o tomas medicamentos, consulta al profesional antes de empezar: la evidencia no reemplaza la indicación clínica.',
          'No la sumes automáticamente a otros productos “adaptógenos” o para dormir: revisa las etiquetas para no repetir ingredientes.',
          'Compra con boleta, revisa lote y vencimiento, y valida el registro sanitario en el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'En NutriFit puedes revisar la ficha completa y recibir tu pedido en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana. Esta guía es información, no indicación médica.',
      },
    ],
    faq: [
      {
        q: '¿Cómo se toma la ashwagandha 800 mg?',
        a: 'Según la ficha de FNL: 2 cápsulas al día con abundante agua. La ficha declara 800 mg de ashwagandha, pero no especifica si es por cápsula o por porción diaria: «No declarado».',
      },
      {
        q: '¿Cuánto cuesta y cuánto dura el envase en Chile?',
        a: 'El envase de 90 cápsulas cuesta ' + formatPrice(ASHWAGANDHA.price) + ' en nuestro catálogo. A 2 cápsulas diarias declara 45 días (1,5 meses), es decir ' + dailyCost(ASHWAGANDHA, 45) + '.',
      },
      {
        q: '¿La ashwagandha reduce el estrés?',
        a: 'No lo prometemos como resultado. El metaanálisis encontró una baja de cortisol, pero no un efecto significativo en la escala de estrés percibido (p=0,40). Fuente: https://pubmed.ncbi.nlm.nih.gov/40746175/.',
      },
      {
        q: '¿Los 800 mg son por cápsula o por día?',
        a: 'La ficha no lo precisa, así que la respuesta honesta es «No declarado». No conviertas una cifra ambigua en una dosis exacta: revisa siempre el rotulo del producto que compras.',
      },
      {
        q: '¿Puedo tomarla si estoy con medicamentos?',
        a: 'Consulta primero al profesional que te los indicó. Un suplemento no reemplaza un tratamiento y puede no ser adecuado en embarazo, lactancia o ciertas condiciones.',
      },
      {
        q: '¿Dónde comprar ashwagandha original en Santiago?',
        a: 'Pide boleta, revisa lote y vencimiento, y verifica el registro en el RNT del ISP: https://www.ispch.cl/rnt/. NutriFit ofrece entrega en Metro de Santiago.',
      },
    ],
  },
  {
    slug: 'melena-de-leon-para-que-sirve-chile',
    title: 'Melena de León en Chile: para qué sirve, dosis y qué dice la evidencia',
    excerpt:
      'Qué declara la ficha local, cuánto cuesta al día y por qué una revisión sistemática no permite prometer memoria ni ánimo mejorados.',
    category: 'Guías',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, FNL Melena de León declara 1 cápsula al día y 90 cápsulas (3 meses) por ' +
      formatPrice(MELENA.price) +
      ' (≈' +
      formatPrice(Math.round(MELENA.price / 90)) +
      '/día); la ficha no declara miligramos por cápsula: No declarado. Una revisión sistemática de 26 estudios encontró señales cognitivas en ensayos pequeños, pero un estudio de cohorte con 10 g/día no mostró cambios: no prometemos mejor memoria. La cápsula contiene gelatina, así que no es apta para veganos.',
    keywords: [
      'melena de leon chile',
      'hericium erinaceus chile precio',
      'melena de leon para que sirve',
      'melena de leon dosis capsulas',
    ],
    products: [MELENA.slug, ASHWAGANDHA.slug],
    related: ['donde-comprar-suplementos-santiago', 'ashwagandha-800mg-como-tomar-chile', 'como-saber-si-un-suplemento-es-original'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta: la ficha chilena indica 1 cápsula al día con abundante agua o según indicación profesional, y declara 90 cápsulas para 3 meses. Con un precio de ' +
          formatPrice(MELENA.price) +
          ', el costo es ' +
          dailyCost(MELENA, 90) +
          '. La ficha nombra el hongo (Hericium erinaceus), pero no declara miligramos por cápsula ni estandarización de extracto: «No declarado».',
      },
      { type: 'h2', text: 'Qué mostró la revisión sistemática' },
      {
        type: 'p',
        text: 'Una revisión sistemática publicada en 2025 reunió 26 estudios (5 ensayos randomizados, 3 pilotos clínicos, 15 de laboratorio, 1 cohorte, 1 caso clínico y 1 análisis computacional). Un ensayo y un piloto mostraron un aumento ponderado de 1,17 puntos en MMSE, pero un estudio de cohorte con 10 g/día durante 4 semanas no encontró efectos significativos en flexibilidad metabólica ni cognición. También se reportaron molestias estomacales, diarrea, dolor de cabeza y una reacción alérgica grave en un caso clínico. Los autores concluyen que hay señales prometedoras, no resultados garantizados. Fuentes: https://pmc.ncbi.nlm.nih.gov/articles/PMC12434001/ y https://doi.org/10.3389/fnut.2025.1641246.',
      },
      {
        type: 'p',
        text: 'Esto no es un tratamiento para demencia, depresión ni ansiedad, y nada de lo anterior autoriza a prometer que «mejora la memoria». Ante síntomas cognitivos o de ánimo, la evaluación profesional prevalece sobre cualquier suplemento.',
      },
      { type: 'h2', text: 'Ficha y precio reales en Chile' },
      {
        type: 'table',
        head: ['Producto', 'Declaración de la ficha', 'Dosis según ficha', 'Precio envase', 'Costo diario'],
        rows: [
          [
            MELENA.name,
            'Hericium erinaceus; mg por cápsula y estandarización: No declarado',
            '1 cápsula al día con abundante agua o según indicación profesional',
            formatPrice(MELENA.price),
            dailyCost(MELENA, 90),
          ],
        ],
      },
      {
        type: 'p',
        text: 'Precio en pesos chilenos calculado desde la ficha: 90 cápsulas ÷ 1 diaria = 90 días declarados. Aviso de transparencia: NutriFit vende estos productos; comparamos solo catálogo propio, sin atribuir beneficios no verificables.',
      },
      { type: 'h2', text: 'Cómo elegir sin dejarse llevar por el marketing' },
      {
        type: 'ul',
        items: [
          'Pide la etiqueta: si no indica miligramos de extracto ni estandarización, no puedes comparar dosis entre marcas.',
          'La cápsula declara gelatina: este producto no es apto para veganos.',
          'Si tu prioridad es proteína o creatina para entrenar, la melena de león no reemplaza esos gramos declarados.',
          'Verifica sello, lote, vencimiento y boleta, y consulta el registro sanitario en el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'NutriFit despacha con boleta y ofrece entrega en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana. Esta guía es información, no indicación médica.',
      },
    ],
    faq: [
      {
        q: '¿Para qué sirve la melena de león?',
        a: 'Es un hongo comestible estudiado por sus posibles efectos cognitivos y de ánimo. La revisión sistemática encontró señales en estudios pequeños y resultados mixtos en otros: no prometemos memoria ni ánimo mejorados. Fuente: https://pmc.ncbi.nlm.nih.gov/articles/PMC12434001/.',
      },
      {
        q: '¿Cuánto se toma y cuánto cuesta al día en Chile?',
        a: 'La ficha de FNL indica 1 cápsula al día con abundante agua; 90 cápsulas declaran 3 meses y cuestan ' + formatPrice(MELENA.price) + ', es decir ' + dailyCost(MELENA, 90) + '.',
      },
      {
        q: '¿Cuántos miligramos de extracto tiene cada cápsula?',
        a: 'No declarado. La ficha nombra Hericium erinaceus, pero no informa miligramos por cápsula ni estandarización: no inventamos una cifra.',
      },
      {
        q: '¿Es vegana?',
        a: 'No. La ficha declara gelatina en la cápsula, así que no es apta para veganos.',
      },
      {
        q: '¿Tiene efectos secundarios?',
        a: 'La revisión citada menciona molestia estomacal, diarrea, dolor de cabeza y un caso de reacción alérgica. Si notas síntomas, suspende y consulta a un profesional.',
      },
      {
        q: '¿Dónde comprar melena de león original en Santiago?',
        a: 'Revisa lote, vencimiento y boleta, y valida el registro en el RNT del ISP: https://www.ispch.cl/rnt/. En NutriFit puedes recibir en Metro de Santiago.',
      },
    ],
  },
  {
    slug: 'zma-para-dormir-chile',
    title: 'ZMA para dormir en Chile: qué dice la evidencia y cuánto cuesta',
    excerpt:
      'Magnesio, zinc y B6 según la ficha local: precio por día, límites de la evidencia y por qué no prometemos dormir mejor.',
    category: 'Guías',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, FNL ZMA Bestial declara 2 cápsulas al día y 90 cápsulas (45 días) por ' +
      formatPrice(ZMA.price) +
      ' (≈' +
      formatPrice(Math.round(ZMA.price / 45)) +
      '/día), sin miligramos de magnesio, zinc ni B6: No declarado. Una revisión sistemática de 9 estudios y 7.582 personas encontró una asociación entre el estado de magnesio y la calidad del sueño, pero los ensayos controlados dieron resultados contradictorios: no prometemos dormir mejor.',
    keywords: [
      'zma chile',
      'zma para dormir evidencia',
      'magnesio para dormir chile',
      'zma precio chile capsulas',
    ],
    products: [ZMA.slug, MELENA.slug],
    related: ['donde-comprar-suplementos-santiago', 'melena-de-leon-para-que-sirve-chile', 'stack-suplementos'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta: la ficha chilena de FNL ZMA Bestial declara una porción habitual de 2 cápsulas al día con abundante agua y un envase de 90 cápsulas. Eso son 45 días declarados, con un costo de ' +
          dailyCost(ZMA, 45) +
          ' para un precio de ' +
          formatPrice(ZMA.price) +
          '. La ficha enumera óxido, carbonato y L-treonato de magnesio, zinc bisglicinato y vitamina B6, pero no declara miligramos de ninguno: «No declarado».',
      },
      { type: 'h2', text: 'Qué dice la evidencia sobre magnesio y sueño' },
      {
        type: 'p',
        text: 'Una revisión sistemática de 9 estudios (cross-sectional, cohortes y ensayos randomizados; 7.582 adultos) encontró que los estudios observacionales asocian el estado de magnesio con la calidad del sueño, pero los ensayos controlados mostraron resultados contradictorios e inciertos. Los autores concluyen que se necesitan ensayos mejor diseñados, con muestras mayores y seguimiento de más de 12 semanas. Fuentes: https://pubmed.ncbi.nlm.nih.gov/35184264/ y https://doi.org/10.1007/s12011-022-03162-1.',
      },
      {
        type: 'p',
        text: 'Ojo con la inferencia: que una revisión estudie magnesio no significa que valide una fórmula concreta de ZMA, una dosis no declarada ni un efecto para dormir en una persona determinada. Si tienes insomnio persistente, ronquidos o somnolencia diurna, consulta a un profesional antes de suplementarte.',
      },
      { type: 'h2', text: 'Ficha y precio reales en Chile' },
      {
        type: 'table',
        head: ['Producto', 'Declaración de la ficha', 'Dosis según ficha', 'Precio envase', 'Costo diario'],
        rows: [
          [
            ZMA.name,
            'Magnesio (óxido, carbonato y L-treonato), zinc bisglicinato y B6; mg: No declarado',
            '2 cápsulas al día con abundante agua',
            formatPrice(ZMA.price),
            dailyCost(ZMA, 45),
          ],
        ],
      },
      {
        type: 'p',
        text: 'Precio en pesos chilenos calculado desde la ficha: 90 cápsulas ÷ 2 diarias = 45 días declarados. Aviso de transparencia: NutriFit vende estos productos; mostramos solo nuestro catálogo, no un ranking independiente.',
      },
      { type: 'h2', text: 'Cómo usarla con expectativas realistas' },
      {
        type: 'ul',
        items: [
          'Sigue la dosis del envase: 2 cápsulas al día con abundante agua; más no significa dormir más rápido.',
          'Revisa cafeína, horarios y pantallas antes de atribuir el descanso a un suplemento: los hábitos tienen más evidencia que una cápsula.',
          'Si tomas medicamentos o tienes una condición renal, consulta al profesional: el magnesio no es inocuo en todas las personas.',
          'Compra con boleta, revisa lote y vencimiento, y valida el registro sanitario en el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'En NutriFit despachamos con boleta y ofrecemos entrega en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana. Esta guía es información, no indicación médica.',
      },
    ],
    faq: [
      {
        q: '¿El ZMA ayuda a dormir?',
        a: 'No lo prometemos. La revisión sistemática encontró asociación en estudios observacionales, pero los ensayos controlados fueron contradictorios. Fuente: https://pubmed.ncbi.nlm.nih.gov/35184264/.',
      },
      {
        q: '¿Cuánto se toma y cuánto cuesta al día en Chile?',
        a: 'La ficha de FNL indica 2 cápsulas al día con abundante agua. El envase de 90 cápsulas declara 45 días y cuesta ' + formatPrice(ZMA.price) + ', es decir ' + dailyCost(ZMA, 45) + '.',
      },
      {
        q: '¿Cuántos miligramos de magnesio y zinc tiene?',
        a: 'No declarado. La ficha nombra las formas (óxido, carbonato y L-treonato de magnesio; zinc bisglicinato), pero no informa cantidades; no inventamos una cifra.',
      },
      {
        q: '¿Puedo tomarlo todas las noches?',
        a: 'La ficha indica 2 cápsulas al día con agua. Si tienes una condición renal, tomas medicamentos o notas efectos adversos, consulta al profesional antes de continuar.',
      },
      {
        q: '¿Dónde comprar ZMA original en Santiago?',
        a: 'Pide boleta, revisa lote y vencimiento, y verifica el registro en el RNT del ISP: https://www.ispch.cl/rnt/. NutriFit ofrece entrega en Metro de Santiago.',
      },
    ],
  },
  {
    slug: 'vitamina-c-1000-mg-no-acida-chile',
    title: 'Vitamina C 1000 mg “no ácida” en Chile: cuánto tomar y qué evidencia hay',
    excerpt:
      'Ascorbato de sodio según la ficha, precio por día y lo que realmente encontró Cochrane sobre resfríos. Sin promesas de inmunidad.',
    category: 'Guías',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, FNL Vitamina C 1000mg declara ascorbato de sodio, 1 cápsula al día y 90 cápsulas (3 meses) por ' +
      formatPrice(VITAMINA_C.price) +
      ' (≈' +
      formatPrice(Math.round(VITAMINA_C.price / 90)) +
      '/día); el contenido de sodio no está declarado: No declarado. La revisión Cochrane con 29 comparaciones y 11.306 personas no encontró que la suplementación rutinaria prevenga resfríos en la población general: no prometemos inmunidad ni “evitar gripas”. Además, esa revisión estudió ácido ascórbico, no ascorbato de sodio.',
    keywords: [
      'vitamina c 1000 mg chile',
      'vitamina c no acida precio chile',
      'ascorbato de sodio vs acido ascorbico',
      'vitamina c resfrios evidencia',
    ],
    products: [VITAMINA_C.slug, VITAMINS_WOMAN.slug],
    related: ['donde-comprar-suplementos-santiago', 'como-saber-si-un-suplemento-es-original', 'mejores-marcas-suplementos-chile'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta: 1 cápsula al día con abundante agua, sin exponer el envase sobre 20 °C, según la ficha. Las 90 cápsulas declaran 3 meses (90 días) y cuestan ' +
          formatPrice(VITAMINA_C.price) +
          ', o ' +
          dailyCost(VITAMINA_C, 90) +
          '. La ficha declara 1.000 mg de vitamina C en forma de ascorbato de sodio, pero no informa cuánto sodio aporta esa sal: «No declarado».',
      },
      { type: 'h2', text: 'Qué dice la revisión Cochrane sobre resfríos' },
      {
        type: 'p',
        text: 'La revisión Cochrane de 2013 reunió 29 comparaciones y 11.306 participantes: en la población general, la suplementación regular no redujo la probabilidad de resfriarse (RR 0,97; IC 95% 0,94–1,00). Un subgrupo de 5 ensayos con 598 maratonistas, esquiadores y soldados en ejercicio subártico sí mostró menos resfríos (RR 0,48). El uso regular acortó la duración en adultos un 8% y en niños un 14%, pero los ensayos que empezaron la vitamina C después de aparecer los síntomas no mostraron un efecto consistente. Los autores concluyen que la suplementación rutinaria no está justificada en la población general. Fuentes: https://pubmed.ncbi.nlm.nih.gov/23440782/ y https://doi.org/10.1002/14651858.CD000980.pub4.',
      },
      {
        type: 'p',
        text: 'Dos precisiones importantes: esa revisión evaluó ácido ascórbico, no ascorbato de sodio, así que sus resultados no se trasladan automáticamente a esta ficha; y «no ácida» es una afirmación comercial del fabricante sobre tolerancia, no una comparación clínica verificable en este catálogo. No prometemos prevenir gripas ni reforzar defensas.',
      },
      { type: 'h2', text: 'Ficha y precio reales en Chile' },
      {
        type: 'table',
        head: ['Producto', 'Declaración de la ficha', 'Dosis según ficha', 'Precio envase', 'Costo diario'],
        rows: [
          [
            VITAMINA_C.name,
            '1.000 mg de vitamina C (ascorbato de sodio); sodio: No declarado',
            '1 cápsula al día con abundante agua; no exponer sobre 20 °C',
            formatPrice(VITAMINA_C.price),
            dailyCost(VITAMINA_C, 90),
          ],
        ],
      },
      {
        type: 'p',
        text: 'Precio en pesos chilenos calculado desde la ficha: 90 cápsulas ÷ 1 diaria = 90 días declarados. Aviso de transparencia: NutriFit vende estos productos; mostramos solo nuestro catálogo, no un ranking independiente.',
      },
      { type: 'h2', text: 'Cómo elegir con criterio' },
      {
        type: 'ul',
        items: [
          'Sigue la dosis del envase: 1 cápsula al día con agua. La revisión Cochrane no respalda dosis altas “por si acaso” en personas sin exposición extrema.',
          'Si tienes hipertensión o restricción de sodio, consulta al profesional: al ser ascorbato de sodio, la ficha no declara cuánto sodio aporta.',
          'Una dieta con frutas y verduras es la fuente habitual de vitamina C; un suplemento complementa, no reemplaza esa alimentación.',
          'Compra con boleta, revisa lote y vencimiento, y valida el registro sanitario en el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'En NutriFit despachamos con boleta y ofrecemos entrega en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana. Ante síntomas persistentes, consulta a un profesional de salud.',
      },
    ],
    faq: [
      {
        q: '¿La vitamina C previene resfríos?',
        a: 'No lo prometemos. Cochrane encontró RR 0,97 en la población general (sin beneficio claro), con un subgrupo de esfuerzo físico extremo que sí mostró menos resfríos. Fuente: https://pubmed.ncbi.nlm.nih.gov/23440782/.',
      },
      {
        q: '¿Cuánto se toma y cuánto cuesta al día en Chile?',
        a: 'La ficha de FNL indica 1 cápsula al día con abundante agua. El envase de 90 cápsulas declara 3 meses y cuesta ' + formatPrice(VITAMINA_C.price) + ', es decir ' + dailyCost(VITAMINA_C, 90) + '.',
      },
      {
        q: '¿Qué diferencia hay entre ascorbato de sodio y ácido ascórbico?',
        a: 'Son formas distintas de vitamina C. La Cochrane revisó ácido ascórbico, no ascorbato de sodio: no podemos extrapolar sus resultados a esta ficha. La etiqueta declara ascorbato de sodio y no informa el sodio aportado.',
      },
      {
        q: '¿Es mejor para el estómago por ser “no ácida”?',
        a: 'Esa es una afirmación de la ficha del fabricante sobre tolerancia; en este catálogo no hay una comparación clínica que permita afirmar que sea mejor para todas las personas.',
      },
      {
        q: '¿Cuánto sodio contiene?',
        a: 'No declarado. Si estás con restricción de sodio o tienes hipertensión, consulta al profesional antes de suplementarte.',
      },
      {
        q: '¿Dónde comprar vitamina C original en Santiago?',
        a: 'Revisa lote, vencimiento y boleta, y valida el registro en el RNT del ISP: https://www.ispch.cl/rnt/. En NutriFit puedes recibir en Metro de Santiago.',
      },
    ],
  },
  {
    slug: 'shilajit-500mg-como-tomar-chile',
    title: 'Shilajit 500 mg en Chile: cómo tomarlo y qué evidencia hay',
    excerpt:
      'Dosis declarada, precio por día y por qué un piloto sin grupo control no prueba que aumente la energía.',
    category: 'Guías',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, Rain Shilajit declara 500 mg de extracto por 2 cápsulas, ácido fúlvico estandarizado al 50% y 90 cápsulas para 1,5 meses (45 días) por ' +
      formatPrice(SHILAJIT.price) +
      ' (≈' +
      formatPrice(Math.round(SHILAJIT.price / 45)) +
      '/día); la ficha indica 2 cápsulas al día con agua, preferentemente durante una comida. Un piloto abierto de 25 hombres tomó 500 mg/día de una resina distinta durante 28 días y reportó mejoras dentro del grupo, sin placebo. No prometemos energía, testosterona ni recuperación garantizada.',
    keywords: [
      'shilajit chile',
      'shilajit 500 mg como tomar',
      'shilajit precio chile',
      'shilajit evidencia acido fulvico',
    ],
    products: [SHILAJIT.slug, ASHWAGANDHA.slug],
    related: ['ashwagandha-800mg-como-tomar-chile', 'donde-comprar-suplementos-santiago', 'melena-de-leon-para-que-sirve-chile'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta en Chile es seguir la ficha: 2 cápsulas al día con agua, preferentemente durante una comida. Cada 2 cápsulas declaran 500 mg de extracto de Shilajit y el envase de 90 cápsulas declara 1,5 meses (45 días). El precio es ' +
          formatPrice(SHILAJIT.price) +
          ', es decir ' +
          dailyCost(SHILAJIT, 45) +
          '. La ficha también declara cápsula vegetal y estandarización al 50% de ácido fúlvico.',
      },
      { type: 'h2', text: 'Qué mostró el piloto de 28 días (y qué no)' },
      {
        type: 'p',
        text: 'Un estudio piloto abierto, sin grupo placebo, siguió a 25 hombres sanos de 21 a 55 años que tomaron 500 mg/día de una resina de Shilajit (250 mg dos veces al día) durante 28 días. Reportó mejoras dentro del grupo en 1RM de prensa de piernas (+12,94%), resistencia muscular (+12,30%), escala de fatiga (−32,40%) y percepción del esfuerzo (−23,63%), sin eventos adversos graves en esa muestra pequeña. No hubo comparación con placebo, la resina estudiada no es idéntica a estas cápsulas y los propios autores piden ensayos randomizados mayores. Fuentes: https://pubmed.ncbi.nlm.nih.gov/41613504/ y https://doi.org/10.7759/cureus.102372.',
      },
      { type: 'h2', text: 'Estandarización y calidad: el punto que suele faltar' },
      {
        type: 'p',
        text: 'Una revisión sistemática publicada en 2026 resume usos tradicionales y datos preclínicos, pero concluye que la integración clínica requiere resolver la estandarización, reforzar el control de calidad para reducir riesgos de metales pesados y realizar ensayos humanos grandes. Esa revisión declara financiamiento de Purblack y conflictos de interés de autores vinculados a esa empresa; el piloto citado arriba tiene autores con afiliación industrial. Fuentes: https://pubmed.ncbi.nlm.nih.gov/43093386/ y https://doi.org/10.3390/ph19111802. Por eso no transformamos un resultado de laboratorio o un piloto sin control en una promesa de energía o testosterona.',
      },
      { type: 'h2', text: 'Ficha y precio reales en Chile' },
      {
        type: 'table',
        head: ['Producto', 'Declaración de la ficha', 'Dosis según ficha', 'Precio envase', 'Costo diario'],
        rows: [
          [
            SHILAJIT.name,
            '500 mg de extracto por 2 cápsulas; ácido fúlvico estandarizado al 50%; cápsula vegetal',
            '2 cápsulas al día con agua, preferentemente durante una comida',
            formatPrice(SHILAJIT.price),
            dailyCost(SHILAJIT, 45),
          ],
        ],
      },
      {
        type: 'p',
        text: 'Precio en pesos chilenos calculado desde la ficha: 90 cápsulas ÷ 2 diarias = 45 días declarados. Aviso de transparencia: NutriFit vende estos productos; mostramos solo nuestro catálogo, no un ranking independiente.',
      },
      { type: 'h2', text: 'Cómo comprar con criterio' },
      {
        type: 'ul',
        items: [
          'Pide etiqueta legible con miligramos por cápsula, estandarización y lote: una cifra sin contexto no permite comparar formatos distintos.',
          'No equipares la resina del piloto con este producto: la forma, el fabricante y el protocolo fueron diferentes.',
          'Si estás embarazada, en lactancia, tomas medicamentos o tienes una condición renal o hepática, consulta al profesional antes de suplementarte.',
          'Compra con boleta, revisa vencimiento y valida el registro sanitario en el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'En NutriFit puedes revisar la ficha y recibir tu pedido en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana. Esta guía es información, no indicación médica.',
      },
    ],
    faq: [
      {
        q: '¿Cómo se toma el shilajit 500 mg?',
        a: 'Según la ficha de Rain: 2 cápsulas al día con agua, preferentemente durante una comida. La ficha declara 500 mg de extracto por cada 2 cápsulas.',
      },
      {
        q: '¿Cuánto cuesta y cuánto dura en Chile?',
        a: 'El envase de 90 cápsulas cuesta ' + formatPrice(SHILAJIT.price) + ' en nuestro catálogo. A 2 cápsulas diarias declara 45 días (1,5 meses), es decir ' + dailyCost(SHILAJIT, 45) + '.',
      },
      {
        q: '¿El shilajit aumenta la energía o la testosterona?',
        a: 'No lo prometemos. El estudio citado fue un piloto abierto de 25 hombres sin placebo y sus autores piden ensayos randomizados. Fuente: https://pubmed.ncbi.nlm.nih.gov/41613504/.',
      },
      {
        q: '¿Los 500 mg son por cápsula o por día?',
        a: 'La ficha declara 500 mg de extracto por 2 cápsulas, que es justamente la dosis diaria indicada. No lo interpretes como 500 mg por cápsula.',
      },
      {
        q: '¿Por qué importa el ácido fúlvico?',
        a: 'La ficha declara estandarización al 50%. La revisión de 2026 advierte que la estandarización y el control de calidad son desafíos pendientes antes de hablar de resultados clínicos. Fuente: https://pubmed.ncbi.nlm.nih.gov/43093386/.',
      },
      {
        q: '¿Dónde comprar shilajit original en Santiago?',
        a: 'Pide boleta, revisa lote y vencimiento, y verifica el registro en el RNT del ISP: https://www.ispch.cl/rnt/. NutriFit ofrece entrega en Metro de Santiago.',
      },
    ],
  },
  {
    slug: 'fenogreco-para-que-sirve-chile',
    title: 'Fenogreco en Chile: para qué sirve, dosis y límites de la evidencia',
    excerpt:
      'Lo que miden los ensayos, lo que no declara la ficha y por qué no prometemos más leche ni equilibrio hormonal.',
    category: 'Guías',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, Fenogreco Natural Medix cuesta ' +
      formatPrice(FENOGRECO.price) +
      ' por 100 cápsulas, pero la ficha no declara cuántas cápsulas tomar al día ni miligramos de semilla: dosis y costo diario, No declarado. Un metaanálisis de 26 ensayos randomizados encontró cambios en glucemia y HbA1c con polvo de semilla, con heterogeneidad alta y HOMA-IR no significativo; en lactancia, Cochrane califica la evidencia de galactagogos naturales como muy incierta. No prometemos más leche ni regular hormonas.',
    keywords: [
      'fenogreco chile',
      'fenogreco para que sirve',
      'fenogreco dosis capsulas',
      'fenogreco lactancia evidencia',
    ],
    products: [FENOGRECO.slug, VITAMINS_WOMAN.slug],
    related: ['donde-comprar-suplementos-santiago', 'ashwagandha-800mg-como-tomar-chile', 'vitamina-c-1000-mg-no-acida-chile'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta: la ficha chilena indica tomar la dosis señalada en el envase, con un vaso de agua y junto a las comidas. No dice cuántas cápsulas son esa dosis ni cuántos gramos de semilla aporta, así que la respuesta honesta es «No declarado». El envase declara 100 cápsulas y cuesta ' +
          formatPrice(FENOGRECO.price) +
          '; sin dosis diaria declarada, el costo diario es ' +
          dailyCost(FENOGRECO, Number.NaN) +
          '.',
      },
      { type: 'h2', text: 'Qué estudió la evidencia y qué no' },
      {
        type: 'p',
        text: 'Un metaanálisis de 26 ensayos randomizados encontró reducciones de glucemia en ayunas (WMD −16,75 mg/dL; IC 95% −23,36 a −10,15), glucemia a 2 horas (WMD −22,28 mg/dL; IC −34,42 a −10,15; I²=95,1%), HbA1c (WMD −0,63; IC −0,76 a −0,51) e insulina (SMD −0,42; p=0,026). HOMA-IR no fue significativo (p=0,061) y los autores piden estudios de mayor calidad. Esos resultados corresponden a polvo de semilla en ensayos clínicos: la ficha local no declara gramos, por lo que no podemos equiparar su dosis con la estudiada. Fuentes: https://pubmed.ncbi.nlm.nih.gov/41509111/ y https://doi.org/10.22038/ajp.2025.26043.',
      },
      {
        type: 'p',
        text: 'En lactancia, la revisión Cochrane de 41 ensayos y 3.005 madres encontró evidencia de certeza baja a muy baja para galactagogos naturales. El volumen de leche no pudo meta-analizarse por heterogeneidad (I²=99%) y los autores concluyen que se desconoce el efecto real. Fuentes: https://pubmed.ncbi.nlm.nih.gov/32421208/ y https://doi.org/10.1002/14651858.CD011505.pub2. No prometemos aumentar la leche materna ni «regular hormonas»: la ficha usa esas palabras como respaldo tradicional, no como resultado clínico verificado en este catálogo.',
      },
      { type: 'h2', text: 'Ficha y precio reales en Chile' },
      {
        type: 'table',
        head: ['Producto', 'Declaración de la ficha', 'Dosis según ficha', 'Precio envase', 'Costo diario'],
        rows: [
          [
            FENOGRECO.name,
            '100 cápsulas; gramos de semilla y cantidad diaria: No declarado',
            'Dosis indicada en el envase, con agua y comidas (cantidad: No declarado)',
            formatPrice(FENOGRECO.price),
            dailyCost(FENOGRECO, Number.NaN),
          ],
        ],
      },
      {
        type: 'p',
        text: 'Precio en pesos chilenos tomado de la ficha local. No calculamos días ni costo diario porque la ficha no declara la dosis: inventarla sería presentar una estimación como dato. Aviso de transparencia: NutriFit vende estos productos; mostramos solo nuestro catálogo, no un ranking independiente.',
      },
      { type: 'h2', text: 'Cómo decidir sin dejarse llevar por la etiqueta' },
      {
        type: 'ul',
        items: [
          'Si te interesa el tema glucémico, pide siempre el rótulo con gramos por cápsula y no suspendas ni reemplaces un tratamiento médico.',
          'Si estás en lactancia, conversa con tu matrona o médico antes de usarlo: la evidencia disponible no permite prometer más leche.',
          'Desconfía de afirmaciones de «equilibrio hormonal» sin una dosis declarada: una etiqueta sin miligramos no es comparable con un ensayo clínico.',
          'Compra con boleta, revisa lote y vencimiento, y valida el registro sanitario en el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'NutriFit despacha con boleta y ofrece entrega en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana. Esta guía es información, no indicación médica.',
      },
    ],
    faq: [
      {
        q: '¿Para qué sirve el fenogreco?',
        a: 'La ficha lo presenta como apoyo tradicional femenino, digestivo y de energía. La evidencia citada estudió sobre todo parámetros glucémicos con polvo de semilla; no hay base en este catálogo para prometer equilibrio hormonal. Fuente: https://pubmed.ncbi.nlm.nih.gov/41509111/.',
      },
      {
        q: '¿Cuántas cápsulas se toman al día?',
        a: 'No declarado. La ficha dice seguir la dosis del envase con agua y comidas, pero no especifica una cantidad; no la inventamos.',
      },
      {
        q: '¿Cuánto cuesta al día en Chile?',
        a: 'No declarado. Sabemos que el envase de 100 cápsulas cuesta ' + formatPrice(FENOGRECO.price) + ', pero sin dosis diaria no podemos calcular un costo por día.',
      },
      {
        q: '¿Aumenta la producción de leche materna?',
        a: 'No lo prometemos. Cochrane encontró evidencia de certeza muy baja y alta heterogeneidad en galactagogos naturales. Consulta a tu matrona. Fuente: https://pubmed.ncbi.nlm.nih.gov/32421208/.',
      },
      {
        q: '¿Reemplaza medicamentos para la diabetes?',
        a: 'No. Los ensayos revisados estudian suplementación, no sustitución de tratamiento. Mantén tu indicación médica y tus controles.',
      },
      {
        q: '¿Dónde comprar fenogreco original en Santiago?',
        a: 'Revisa boleta, lote y vencimiento, y valida el registro en el RNT del ISP: https://www.ispch.cl/rnt/. En NutriFit puedes recibir en Metro de Santiago.',
      },
    ],
  },
  {
    slug: 'aceite-de-oregano-capsulas-chile',
    title: 'Aceite de orégano en cápsulas en Chile: qué dice la evidencia',
    excerpt:
      '2 softgels al día, precio por día y por qué la actividad antibacteriana de laboratorio no equivale a tratar una infección.',
    category: 'Guías',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, FNL Aceite de Orégano declara 2 softgels al día y 60 cápsulas (1 mes) por ' +
      formatPrice(OREGANO.price) +
      ' (≈' +
      formatPrice(Math.round(OREGANO.price / 30)) +
      '/día), sin miligramos de aceite ni porcentaje de carvacrol o timol: No declarado. Una revisión farmacéutica de 2025 describe actividades antimicrobianas y antioxidantes como potencial para nuevos agentes, no como prueba de que este suplemento prevenga infecciones o refuerce defensas. La cápsula contiene gelatina: no es vegana.',
    keywords: [
      'aceite de oregano chile',
      'aceite de oregano capsulas precio',
      'origanum vulgare evidencia',
      'aceite de oregano carvacrol',
    ],
    products: [OREGANO.slug, VITAMINA_C.slug],
    related: ['donde-comprar-suplementos-santiago', 'vitamina-c-1000-mg-no-acida-chile', 'como-saber-si-un-suplemento-es-original'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta: la ficha chilena indica ingerir 2 softgels al día con abundante agua o según indicación profesional. Declara 60 cápsulas para 1 mes (30 días) y cuesta ' +
          formatPrice(OREGANO.price) +
          ', o ' +
          dailyCost(OREGANO, 30) +
          '. El único ingrediente activo declarado es «aceite de orégano»: no hay miligramos por cápsula ni porcentaje de carvacrol o timol, así que esa composición es «No declarado».',
      },
      { type: 'h2', text: 'Laboratorio no es consulta médica' },
      {
        type: 'p',
        text: 'Una revisión de 2025 sobre Origanum vulgare y su aceite esencial describe compuestos como timol y carvacrol y resume actividades antioxidantes, antiinflamatorias y antimicrobianas reportadas en investigación. Los autores las presentan como potenciales estructuras para nuevos agentes antimicrobianos y antibiofilm: eso no es un ensayo clínico de softgels ingeridos. Fuentes: https://pubmed.ncbi.nlm.nih.gov/40006079/ y https://doi.org/10.3390/ph18020267.',
      },
      {
        type: 'p',
        text: 'La ficha de este producto afirma propiedades antibacterianas, antiinflamatorias, apoyo respiratorio, digestivo e inmunitario y alivio de dolores musculares. Son afirmaciones del fabricante. En este catálogo no hay evidencia clínica que permita decir que tomar 2 softgels previene infecciones, trata problemas respiratorios o «fortalece defensas». Ante síntomas, busca evaluación profesional.',
      },
      { type: 'h2', text: 'Ficha y precio reales en Chile' },
      {
        type: 'table',
        head: ['Producto', 'Declaración de la ficha', 'Dosis según ficha', 'Precio envase', 'Costo diario'],
        rows: [
          [
            OREGANO.name,
            'Aceite de orégano; mg por cápsula y % de carvacrol/timol: No declarado',
            '2 softgels al día con abundante agua o según indicación profesional',
            formatPrice(OREGANO.price),
            dailyCost(OREGANO, 30),
          ],
        ],
      },
      {
        type: 'p',
        text: 'Precio en pesos chilenos calculado desde la ficha: 60 cápsulas ÷ 2 diarias = 30 días declarados. Aviso de transparencia: NutriFit vende estos productos; mostramos solo nuestro catálogo, no un ranking independiente.',
      },
      { type: 'h2', text: 'Qué revisar antes de comprar' },
      {
        type: 'ul',
        items: [
          'Pide concentración y perfil de compuestos: sin miligramos ni porcentaje de carvacrol, dos frascos «de orégano» pueden no ser equivalentes.',
          'La cápsula declara gelatina: este producto no es apto para veganos.',
          'No lo uses en lugar de antibióticos, tratamientos respiratorios ni atención médica cuando haya síntomas.',
          'Si estás embarazada, en lactancia, tomas medicamentos o tienes alergias, consulta antes; verifica lote, vencimiento, boleta y el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'NutriFit despacha con boleta y ofrece entrega en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana. Esta guía es información, no indicación médica.',
      },
    ],
    faq: [
      {
        q: '¿Para qué sirve el aceite de orégano en cápsulas?',
        a: 'La ficha lo presenta como apoyo inmunitario, digestivo y respiratorio. La revisión citada describe actividades en investigación, no un beneficio clínico comprobado para este producto. No prometemos inmunidad. Fuente: https://pubmed.ncbi.nlm.nih.gov/40006079/.',
      },
      {
        q: '¿Cuánto se toma y cuánto cuesta al día en Chile?',
        a: 'La ficha indica 2 softgels al día con abundante agua. El envase de 60 cápsulas declara 1 mes (30 días) y cuesta ' + formatPrice(OREGANO.price) + ', es decir ' + dailyCost(OREGANO, 30) + '.',
      },
      {
        q: '¿Cuánto carvacrol o timol contiene?',
        a: 'No declarado. La ficha solo nombra «aceite de orégano» como ingrediente activo; no informa miligramos ni porcentaje de esos compuestos.',
      },
      {
        q: '¿Es un antibiótico natural?',
        a: 'No lo prometemos. La actividad antimicrobiana descrita en revisiones de laboratorio no autoriza a tratar infecciones con un suplemento oral.',
      },
      {
        q: '¿Es vegano?',
        a: 'No. La ficha declara gelatina entre los ingredientes de la cápsula.',
      },
      {
        q: '¿Dónde comprar aceite de orégano original en Santiago?',
        a: 'Pide boleta, revisa lote y vencimiento, y valida el registro en el RNT del ISP: https://www.ispch.cl/rnt/. En NutriFit puedes recibir en Metro de Santiago.',
      },
    ],
  },
  {
    slug: 'creatina-para-mujeres-cuanto-tomar-chile',
    title: 'Creatina para mujeres en Chile: cuánto tomar y qué dice la evidencia',
    excerpt:
      '5 g diarios según la ficha, costo real por día y efectos pequeños con certeza baja en mujeres entrenadas.',
    category: 'Guías',
    readTime: '6 min',
    date: '2026-11-27',
    updated: '2026-11-27',
    summary:
      'En Chile, FullEnergic Creatina declara 5 g (1 scoop) al día, 300 g para 60 porciones por ' +
      formatPrice(CREATINA.price) +
      ' (≈' +
      formatPrice(Math.round(CREATINA.price / 60)) +
      '/día), sin fase de carga obligatoria según la ficha. Un metaanálisis específico en mujeres encontró un efecto global pequeño (g=0,23; IC 95% 0,09–0,37) con certeza baja o muy baja: no prometemos cambios garantizados en fuerza, ánimo ni peso. La revisión sobre salud femenina advierte que faltan datos en perimenopausia y embarazo.',
    keywords: [
      'creatina para mujeres chile',
      'cuanta creatina tomar mujer',
      'creatina mujeres evidencia',
      'creatina precio chile 300g',
    ],
    products: [CREATINA.slug, WHEY_WOMAN.slug],
    related: ['creatina-guia-completa', 'whey-o-creatina-cual-elegir', 'stack-suplementos'],
    blocks: [
      {
        type: 'p',
        text: 'La respuesta corta: 1 scoop de 5 g al día, mezclado con 200–300 ml de agua o jugo, antes o después del entrenamiento. La ficha declara 300 g y unas 60 porciones de 5 g, por lo que el envase cuesta ' +
          formatPrice(CREATINA.price) +
          ' y dura cerca de 60 días: ' +
          dailyCost(CREATINA, 60) +
          '. La constancia diaria pesa más que el momento exacto de la toma.',
      },
      { type: 'h2', text: 'Qué encontraron los estudios específicos en mujeres' },
      {
        type: 'p',
        text: 'Una revisión sistemática y metaanálisis de 2026 reunió 34 estudios con 692 participantes mujeres o elegibles; 21 estudios con 424 participantes aportaron efectos comparables. El modelo global fue pequeño (Hedges g=0,23; IC robusto 95% 0,09–0,37), el de rendimiento g=0,30 (0,06–0,54) y el de composición corporal g=0,24 (0,06–0,43), pero este último mezcló desenlaces sin dirección uniforme. El modelo fisiológico fue incierto (g=0,10; IC −0,17 a 0,38). Los autores calificaron la certeza como baja o muy baja por heterogeneidad y limitaciones metodológicas. Fuentes: https://pubmed.ncbi.nlm.nih.gov/42761190/ y https://doi.org/10.3389/fnut.2026.1921827.',
      },
      { type: 'h2', text: 'Ciclo, embarazo y menopausia: prudencia' },
      {
        type: 'p',
        text: 'Una revisión de 2025 sobre salud femenina describe beneficios en fuerza, rendimiento y composición corporal especialmente acompañados de entrenamiento de resistencia; explora posibles efectos en ánimo y cognición y reconoce que los datos en embarazo y posmenopausia son emergentes y que faltan estudios en perimenopausia. Dos autores declaran ser asesores científicos de empresas del sector. No prometemos mejoras de ánimo, embarazo seguro ni resultados garantizados. Fuentes: https://pubmed.ncbi.nlm.nih.gov/40371844/ y https://doi.org/10.1080/15502783.2025.2502094.',
      },
      { type: 'h2', text: 'Ficha y precio reales en Chile' },
      {
        type: 'table',
        head: ['Producto', 'Declaración de la ficha', 'Dosis según ficha', 'Precio envase', 'Costo diario'],
        rows: [
          [
            CREATINA.name,
            '100% creatina monohidrato; 5 g por porción; 60 porciones declaradas',
            '1 porción (5 g = 1 scoop) al día con 200–300 ml de agua o jugo; antes o después de entrenar',
            formatPrice(CREATINA.price),
            dailyCost(CREATINA, 60),
          ],
        ],
      },
      {
        type: 'p',
        text: 'Precio en pesos chilenos calculado desde la ficha: 300 g ÷ 5 g = 60 porciones declaradas. Aviso de transparencia: NutriFit vende estos productos; mostramos solo nuestro catálogo, no un ranking independiente.',
      },
      { type: 'h2', text: 'Cómo usarla con expectativas realistas' },
      {
        type: 'ul',
        items: [
          'Mantén 5 g diarios, también los días de descanso: la ficha no exige fase de carga y la constancia es el punto declarado.',
          'Combínala con entrenamiento de resistencia y proteína suficiente: la creatina no reemplaza el trabajo ni una alimentación completa.',
          'Si estás embarazada, en lactancia, tienes una condición renal o hepática o tomas medicamentos, consulta al profesional antes de suplementarte.',
          'Compra con boleta, revisa lote y vencimiento, y valida el registro sanitario en el RNT del ISP: https://www.ispch.cl/rnt/.',
        ],
      },
      {
        type: 'p',
        text: 'En NutriFit despachamos con boleta y ofrecemos entrega en estaciones de Metro de Santiago o a domicilio en la Región Metropolitana. Esta guía es información, no indicación médica.',
      },
    ],
    faq: [
      {
        q: '¿Cuánta creatina deben tomar las mujeres?',
        a: 'La ficha de FullEnergic indica 1 scoop de 5 g al día. Los estudios en mujeres usaron protocolos variados; no hay base para afirmar una dosis universal distinta. Fuente: https://pubmed.ncbi.nlm.nih.gov/42761190/.',
      },
      {
        q: '¿Cuánto cuesta y cuánto dura en Chile?',
        a: 'El envase de 300 g declara 60 porciones de 5 g y cuesta ' + formatPrice(CREATINA.price) + ', es decir ' + dailyCost(CREATINA, 60) + '.',
      },
      {
        q: '¿Necesito fase de carga?',
        a: 'La ficha no la exige: indica 5 g diarios. La revisión en mujeres destaca que los protocolos varían y que la certeza de los efectos es baja.',
      },
      {
        q: '¿La creatina mejora el ánimo o ayuda en el embarazo?',
        a: 'No lo prometemos. La revisión de salud femenina describe evidencia emergente y limitada en esos ámbitos. Consulta a tu profesional. Fuente: https://pubmed.ncbi.nlm.nih.gov/40371844/.',
      },
      {
        q: '¿Es solo para hombres?',
        a: 'No. Existen estudios específicos en mujeres, aunque sus efectos son pequeños y la certeza es baja: no vendemos la creatina como producto exclusivamente masculino.',
      },
      {
        q: '¿Dónde comprar creatina original en Santiago?',
        a: 'Pide boleta, revisa lote y vencimiento, y verifica el registro en el RNT del ISP: https://www.ispch.cl/rnt/. NutriFit ofrece entrega en Metro de Santiago.',
      },
    ],
  },
];

/** Busca un artículo por slug. */
export function getPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
