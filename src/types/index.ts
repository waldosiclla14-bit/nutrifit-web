export type DeliveryMethod = 'metro' | 'domicilio';

export type BlueSize = 'S' | 'M';

export type ProductVariant = {
  id?: string;
  name: string;
  image: string;
  stock: number;
  sku?: string;
  reservedStock?: number;
  publicStock?: number;
  publicPublished?: boolean;
  rating?: number;
  reviews?: number;
};

export type Product = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  category: string;
  categoryLabel: string;
  price: number;
  /** Precio de compra interno (no se muestra en la tienda pública). */
  costPrice?: number;
  oldPrice?: number;
  /**
   * `true` solo si el precio "antes" (`oldPrice`) es un precio realmente
   * practicado y el dueño lo confirmó. Mientras no esté en `true` no se
   * muestra tachado ni porcentaje de descuento (ver `siteConfig.offers`).
   */
  compareAtVerified?: boolean;
  desc: string;
  benefits: string[];
  stock: number;
  sku?: string;
  publicStock?: number;
  publicPublished?: boolean;
  rating: number;
  reviews: number;
  badge?: string;
  registroIsp?: string;
  image: string;
  /** Fotos adicionales de la ficha (galería). Si no existe se deriva de `variants`. */
  gallery?: string[];
  modoUso: string;
  nutrientes: Array<[string, string]>;
  ingredientes: string[];
  /** Preguntas frecuentes opcionales de la ficha (pregunta, respuesta). */
  faqs?: Array<[string, string]>;
  goal: string[];
  tags: string[];
  bestseller?: boolean;
  newArrival?: boolean;
  /** Peso del producto en kg, para calcular la talla de envío Blue Express. */
  weightKg?: number;
  /** Medidas del embalaje en cm (largo x ancho x alto), para el peso volumétrico. */
  packageDims?: { length: number; width: number; height: number };
  variants?: ProductVariant[];
};

export type Category = {
  key: string;
  label: string;
  image: string;
  blurb: string;
};

export type Combo = {
  id: string;
  name: string;
  desc: string;
  items: string[];
  image: string;
  price: number;
  oldPrice: number;
  tag: string;
};

export type Testimonial = {
  name: string;
  role: string;
  rating: number;
  text: string;
  avatar?: string;
  verified?: boolean;
};

export type Review = {
  name: string;
  rating: number;
  text: string;
};

export type UserReview = {
  id: string;
  productSlug: string;
  name: string;
  rating: number;
  text: string;
  createdAt: number;
  verified?: boolean;
  /** Fotos adjuntas por el cliente (guardadas en el dispositivo en la demo local). */
  photos?: string[];
};

export type CartItem = {
  key: string;
  productId: number;
  slug: string;
  name: string;
  price: number;
  oldPrice?: number;
  discount: number;
  image: string;
  quantity: number;
  variant?: string;       // ← añadido: para distinguish Vainilla/Frutilla/Chocolate etc.
  variantId?: number;     // ← añadido: ID real de la variante (UUID o numérico)
  isGift?: boolean;
};

export type BundleItem = { productId: number; quantity: number };

export type Bundle = {
  id: string;
  title: string;
  subtitle?: string;
  items: BundleItem[];
  pricing: 'sum' | 'fixed';
  fixedPrice?: number;
  image?: string;
  tag?: string;
};

export type Banner = {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
  cta?: string;
  active: boolean;
};

export type OrderItem = {
  productId: number;
  variantId?: number;     // ← añadido
  variantName?: string;   // ← añadido
  name: string;
  price: number;
  quantity: number;
  image: string;
};

export type OrderStatus = 'nuevo' | 'en-proceso' | 'completado';

export type Order = {
  id: string;
  name: string;
  phone: string;
  deliveryMethod?: DeliveryMethod;
  metroLine?: string;
  metroStation?: string;
  address?: string;
  comuna?: string;
  blueSize?: BlueSize;
  couponCode?: string;
  /** Saldo NutriFit aplicado a esta compra (CLP entero, no cubre envío). */
  balanceApplied?: number;
  /** Código de referido atribuido al pedido (solo para invitados). */
  referralCode?: string;
  items: OrderItem[];
  subtotal: number;
  discount?: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  createdAt: number;
};

export type Settings = {
  whatsapp: string;
  shipping: number;
  giftProductId?: number;
  giftThreshold?: number;
  giftLabel?: string;
  rewardThreshold?: number;
  rewardPercent?: number;
};

export type CustomerProfile = {
  name: string;
  phone: string;
  deliveryMethod?: DeliveryMethod;
  metroLine?: string;
  metroStation?: string;
  address?: string;
  comuna?: string;
  blueSize?: BlueSize;
};

export type BlogBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] };

export type BlogFaq = { q: string; a: string };

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  /** Última revisión del contenido (ISO). Se muestra y va en dateModified. */
  updated?: string;
  /**
   * Respuesta directa de 1–3 frases al inicio del artículo. Es lo que los
   * motores generativos (Google AI Overviews, ChatGPT, Perplexity) extraen
   * como cita, así que debe responder la pregunta del título sin rodeos.
   */
  summary?: string;
  /** Preguntas conversacionales que responde el artículo (bloque visible). */
  faq?: BlogFaq[];
  /** Slugs de productos recomendados (enlazados al final del artículo). */
  products?: string[];
  /** Slugs de otros artículos relacionados. */
  related?: string[];
  /** Términos que describen el contenido (`keywords` en Article JSON-LD). */
  keywords?: string[];
  image?: string;
  blocks: BlogBlock[];
};
