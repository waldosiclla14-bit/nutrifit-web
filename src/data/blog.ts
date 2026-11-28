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
];

/** Busca un artículo por slug. */
export function getPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
