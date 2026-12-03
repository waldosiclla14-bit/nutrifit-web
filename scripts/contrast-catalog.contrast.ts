/**
 * Contraste entre el catálogo público (código) y el catálogo real (ERP).
 *
 * PROBLEMA QUE RESUELVE
 * La tienda no lee precios ni stock de la base de datos: los toma de
 * `src/data/seed.ts`, que se compila en el build. El ERP (POS, compras, admin)
 * sí los cambia. Nada garantiza que ambos coincidan, así que la web puede
 * publicar un precio o un stock que ya no es real.
 *
 * Este script compara ambas fuentes y NO modifica nada. Su función es avisar.
 *
 * USO
 *   npm run contrast:catalog
 *
 * Variables:
 *   CONTRAST_API_BASE  URL del backend (por defecto, producción en Render)
 *   CONTRAST_STRICT=1  devuelve exit 1 si hay diferencias críticas (para CI)
 *   CONTRAST_OUT       ruta del JSON de salida (por defecto docs/contraste-catalogo.json)
 *
 * Se ejecuta con Jest porque ahí ya funciona el alias `@/` del proyecto y no
 * hay que añadir dependencias ni duplicar configuración de TypeScript.
 *
 * LIMITACIÓN CONOCIDA
 * `GET /api/products` solo devuelve productos `isActive: true`. Un producto
 * desactivado en el ERP aparecerá como "no existe en ERP", que es el aviso
 * correcto (la web no debería mostrarlo) aunque la causa sea otra.
 */
import fs from 'node:fs';
import path from 'node:path';
import { PRODUCTS, PRODUCT_SKUS } from '@/data/seed';

jest.setTimeout(180_000);

const API_BASE = (
  process.env.CONTRAST_API_BASE || 'https://nutrifit-api-635n.onrender.com'
).replace(/\/$/, '');
const OUT_FILE = process.env.CONTRAST_OUT || 'docs/contraste-catalogo.json';
const STRICT = process.env.CONTRAST_STRICT === '1';

type Finding = {
  severity: 'critica' | 'alta' | 'media';
  code: string;
  product: string;
  web: string | number | null;
  erp: string | number | null;
  note: string;
};

type DbVariant = {
  id: string;
  sku: string;
  variantName: string;
  price: number | null;
  publicStock?: number;
  publicPublished?: boolean;
  isActive?: boolean;
};

type DbProduct = {
  id: string;
  sku: string;
  name: string;
  slug: string;
  basePrice: number;
  isActive: boolean;
  variants?: DbVariant[];
};

/** Sin tildes, sin signos, en minúsculas: para comparar nombres escritos distinto. */
function norm(value: unknown): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

async function fetchAllProducts(): Promise<DbProduct[]> {
  const all: DbProduct[] = [];
  for (let page = 1; page <= 20; page++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 120_000);
    let res: Response;
    try {
      res = await fetch(`${API_BASE}/api/products?limit=100&page=${page}`, {
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) throw new Error(`GET /api/products?page=${page} → HTTP ${res.status}`);
    const body = (await res.json()) as { data?: DbProduct[]; total?: number };
    const batch = body.data ?? [];
    all.push(...batch);
    if (batch.length === 0) break;
    if (typeof body.total === 'number' && all.length >= body.total) break;
  }
  return all;
}

/** SKU declarado en el seed para ese producto (campo directo o tabla id→SKU). */
function seedSku(product: (typeof PRODUCTS)[number]): string {
  return (product.sku || PRODUCT_SKUS[product.id] || '').trim();
}

/** Palabras sin valor para emparejar nombres ("de", "con", unidades, marca genérica). */
const STOP = new Set([
  'de', 'del', 'la', 'el', 'los', 'las', 'con', 'sin', 'y', 'para', 'por',
  'caps', 'capsulas', 'capsula', 'tabletas', 'softgel', 'frasco', 'kg', 'g',
  'mg', 'ml', 'x', 'unidad', 'unidades',
]);

function tokens(value: string): string[] {
  return norm(value)
    .split(' ')
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map((t) => (t.endsWith('s') ? t.slice(0, -1) : t));
}

/**
 * Similitud entre dos nombres, 0..1. Combina Jaccard con contención porque el
 * ERP suele abreviar ("Proteina Whey 1kg" vs "FullEnergic 100% Whey Protein 1kg").
 * Es solo una SUGERENCIA: el emparejamiento definitivo lo confirma una persona.
 */
function similarity(a: string, b: string): number {
  const ta = new Set(tokens(a));
  const tb = new Set(tokens(b));
  if (ta.size === 0 || tb.size === 0) return 0;
  let shared = 0;
  for (const t of ta) if (tb.has(t)) shared++;
  const jaccard = shared / (ta.size + tb.size - shared);
  const containment = shared / Math.min(ta.size, tb.size);
  return Math.round(Math.max(jaccard, containment * 0.95) * 100) / 100;
}

describe('contraste catálogo web ↔ ERP', () => {
  it('compara precios, SKU, variantes y stock publicable', async () => {
    const db = await fetchAllProducts();
    const bySku = new Map<string, DbProduct>();
    for (const p of db) bySku.set(norm(p.sku), p);

    const findings: Finding[] = [];
    const matchedDbIds = new Set<string>();
    const unmatchedWeb: { name: string; sku: string; slug: string }[] = [];

    for (const product of PRODUCTS) {
      const sku = seedSku(product);
      const label = `${product.name} (${sku || 'sin SKU'})`;

      if (!sku) {
        findings.push({
          severity: 'media',
          code: 'SKU_AUSENTE_EN_WEB',
          product: product.name,
          web: null,
          erp: null,
          note: 'La ficha no declara SKU: no hay forma de enlazarla con el ERP.',
        });
        continue;
      }

      const match = bySku.get(norm(sku));
      if (!match) {
        // No se declara crítica aquí: si TODOS los SKU fallan, el problema no
        // son 36 fichas sueltas sino la falta de una clave común entre ambos
        // sistemas. Eso se resume más abajo, con evidencia.
        unmatchedWeb.push({ name: product.name, sku, slug: product.slug });
        continue;
      }
      matchedDbIds.add(match.id);

      // ── Precio ────────────────────────────────────────────────────────────
      if (match.basePrice !== product.price) {
        const delta = product.price - match.basePrice;
        findings.push({
          severity: 'critica',
          code: 'PRECIO_DISTINTO',
          product: label,
          web: product.price,
          erp: match.basePrice,
          note:
            delta > 0
              ? `La web cobra $${delta.toLocaleString('es-CL')} MÁS que el ERP.`
              : `La web cobra $${Math.abs(delta).toLocaleString('es-CL')} MENOS que el ERP.`,
        });
      }

      const variantPrices = (match.variants ?? [])
        .filter((v) => v.isActive !== false)
        .map((v) => v.price)
        .filter((p): p is number => typeof p === 'number');
      if (variantPrices.length > 0) {
        const min = Math.min(...variantPrices);
        const max = Math.max(...variantPrices);
        if (min !== max && (product.price < min || product.price > max)) {
          findings.push({
            severity: 'alta',
            code: 'PRECIO_FUERA_DE_RANGO',
            product: label,
            web: product.price,
            erp: `${min}–${max}`,
            note: 'El precio web queda fuera del rango de precios de las variantes del ERP.',
          });
        }
      }

      // ── Nombre y slug ─────────────────────────────────────────────────────
      if (norm(match.name) !== norm(product.name)) {
        findings.push({
          severity: 'media',
          code: 'NOMBRE_DISTINTO',
          product: label,
          web: product.name,
          erp: match.name,
          note: 'Nombres distintos: revisar si son el mismo producto y unificar.',
        });
      }
      if (match.slug !== product.slug) {
        findings.push({
          severity: 'media',
          code: 'SLUG_DISTINTO',
          product: label,
          web: product.slug,
          erp: match.slug,
          note: 'La URL indexada no coincide con el slug del ERP.',
        });
      }

      // ── Variantes ─────────────────────────────────────────────────────────
      const dbVariants = (match.variants ?? []).filter((v) => v.isActive !== false);
      const seedVariants = product.variants ?? [];
      if (seedVariants.length > 0 && dbVariants.length > 0) {
        const dbNames = new Set(dbVariants.map((v) => norm(v.variantName)));
        for (const v of seedVariants) {
          if (!dbNames.has(norm(v.name))) {
            findings.push({
              severity: 'alta',
              code: 'VARIANTE_NO_EXISTE_EN_ERP',
              product: label,
              web: v.name,
              erp: dbVariants.map((x) => x.variantName).join(', '),
              note: 'La web ofrece una variante que el ERP no tiene: podría venderse sin stock real.',
            });
          }
        }
        if (seedVariants.length !== dbVariants.length) {
          findings.push({
            severity: 'media',
            code: 'NUMERO_DE_VARIANTES',
            product: label,
            web: seedVariants.length,
            erp: dbVariants.length,
            note: 'Distinta cantidad de variantes entre web y ERP.',
          });
        }
      }

      // ── Stock ─────────────────────────────────────────────────────────────
      // Solo se compara si el ERP publica stock; si no, la web no tiene de dónde
      // sacarlo y el dato del seed es una estimación, no un stock real.
      const published = dbVariants.filter((v) => v.publicPublished);
      if (published.length > 0) {
        const dbStock = published.reduce((sum, v) => sum + (v.publicStock ?? 0), 0);
        const webStock = product.stock;
        if (webStock > 0 && dbStock === 0) {
          findings.push({
            severity: 'critica',
            code: 'STOCK_FANTASMA',
            product: label,
            web: webStock,
            erp: 0,
            note: 'La web muestra stock disponible y el ERP publicado es 0.',
          });
        } else if (dbStock !== webStock) {
          findings.push({
            severity: 'alta',
            code: 'STOCK_DISTINTO',
            product: label,
            web: webStock,
            erp: dbStock,
            note: 'El stock mostrado no coincide con el stock público del ERP.',
          });
        }
      }

      // ── Ficha incompleta en ERP ───────────────────────────────────────────
      if (!match.basePrice || match.basePrice <= 0) {
        findings.push({
          severity: 'alta',
          code: 'PRECIO_ERP_INVALIDO',
          product: label,
          web: product.price,
          erp: match.basePrice,
          note: 'El ERP tiene precio 0 o nulo para un producto que la web vende.',
        });
      }
    }

    // ── Clave de identidad entre web y ERP ──────────────────────────────────
    const skuOverlap = PRODUCTS.length - unmatchedWeb.length;
    if (unmatchedWeb.length > 0) {
      findings.unshift({
        severity: skuOverlap === 0 ? 'critica' : 'alta',
        code: skuOverlap === 0 ? 'SIN_CLAVE_COMUN' : 'SKU_SIN_PAR',
        product: `${unmatchedWeb.length} de ${PRODUCTS.length} fichas web`,
        web: `${skuOverlap} SKU coinciden`,
        erp: null,
        note:
          skuOverlap === 0
            ? 'Ningún SKU de la web existe en el ERP: son dos esquemas de SKU distintos. Sin clave común no se puede sincronizar precio ni stock, y un pedido web no puede referenciar un producto real.'
            : 'Hay fichas web cuyo SKU no existe en el ERP: no se pueden sincronizar.',
      });
    }

    /**
     * Sugerencias de emparejamiento por nombre. NO son un mapeo: son una
     * ayuda para que una persona confirme la equivalencia ficha ↔ producto.
     */
    const sugerencias = unmatchedWeb.map((webProduct) => {
      const candidates = db
        .map((p) => ({ sku: p.sku, name: p.name, score: similarity(webProduct.name, p.name) }))
        .filter((c) => c.score >= 0.4)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
      return { web: webProduct, candidatos: candidates };
    });

    // ── Productos del ERP que no están en la web ────────────────────────────
    const dbSinWeb = db.filter((p) => !matchedDbIds.has(p.id));

    // ── Resumen ────────────────────────────────────────────────────────────
    const count = (code: string) => findings.filter((f) => f.code === code).length;
    const criticas = findings.filter((f) => f.severity === 'critica');
    const altas = findings.filter((f) => f.severity === 'alta');

    const report = {
      generado: new Date().toISOString(),
      api: API_BASE,
      web: { productos: PRODUCTS.length, conSku: PRODUCTS.filter((p) => seedSku(p)).length },
      erp: { productosActivos: db.length },
      identidad: {
        skuEnComun: skuOverlap,
        skuSoloWeb: unmatchedWeb.length,
        coincidencia: `${skuOverlap}/${PRODUCTS.length}`,
      },
      resumen: {
        criticas: criticas.length,
        altas: altas.length,
        media: findings.filter((f) => f.severity === 'media').length,
        productosErpFueraDeWeb: dbSinWeb.length,
        fichasWebSinParEnErp: unmatchedWeb.length,
      },
      porCodigo: Object.fromEntries(
        [...new Set(findings.map((f) => f.code))].map((code) => [code, count(code)]),
      ),
      hallazgos: findings,
      sugerenciasDeMapeo: sugerencias,
      erpSinWeb: dbSinWeb.map((p) => ({ sku: p.sku, name: p.name, slug: p.slug })),
    };

    fs.writeFileSync(path.resolve(OUT_FILE), JSON.stringify(report, null, 2), 'utf8');

    // Salida legible: las críticas primero, con tope para no inundar la consola.
    const fmt = (n: string | number | null) =>
      typeof n === 'number' ? `$${n.toLocaleString('es-CL')}` : String(n ?? '—');

    console.log(`\nWeb: ${PRODUCTS.length} productos · ERP: ${db.length} activos`);
    console.log(
      `Críticas: ${criticas.length} · Altas: ${altas.length} · Medias: ${report.resumen.media}` +
        ` · Solo en ERP: ${dbSinWeb.length} · Fichas web con SKU en ERP: ${skuOverlap}/${PRODUCTS.length}\n`,
    );

    for (const f of findings.slice(0, 40)) {
      console.log(`[${f.severity.toUpperCase()}] ${f.code} — ${f.product}`);
      console.log(`   web: ${fmt(f.web)} | erp: ${fmt(f.erp)}`);
      console.log(`   ${f.note}`);
    }
    if (findings.length > 40) console.log(`… y ${findings.length - 40} hallazgos más en ${OUT_FILE}`);

    const conSugerencia = sugerencias.filter((s) => s.candidatos.length > 0);
    if (conSugerencia.length > 0) {
      console.log(
        `\nSugerencias de emparejamiento (requieren confirmación humana; primeros 12):`,
      );
      for (const s of conSugerencia.slice(0, 12)) {
        const top = s.candidatos[0];
        console.log(`   ${s.web.sku}`);
        console.log(`     → ${top.sku} (${top.name}) · similitud ${top.score}`);
      }
      console.log(`   Total con candidato: ${conSugerencia.length}/${sugerencias.length}`);
    }

    if (dbSinWeb.length > 0) {
      console.log(`\nProductos activos en el ERP que la web no muestra (primeros 10):`);
      for (const p of dbSinWeb.slice(0, 10)) console.log(`   ${p.sku} · ${p.name}`);
      if (dbSinWeb.length > 10) console.log(`   … y ${dbSinWeb.length - 10} más`);
    }

    console.log(`\nInforme completo: ${OUT_FILE}\n`);

    expect(Array.isArray(findings)).toBe(true);
    if (STRICT) expect(criticas).toHaveLength(0);
  });
});
