/**
 * Escalones de cantidad para la ficha de producto (1 / 2 / 3 unidades).
 *
 * Todos los precios de NutriFit son CLP enteros y se muestran redondeados a
 * miles: el total del pack se baja al múltiplo de $1.000 más cercano que sea
 * divisible por la cantidad, así el precio unitario también queda redondo y
 * `unitPrice * qty === total` (sin centavos ni residuos de 1 peso).
 */
export type PackTier = {
  qty: number;
  percent: number;
  label: string;
  shortLabel: string;
  unitPrice: number;
  total: number;
  saving: number;
};

const TIER_CONFIG = [
  { qty: 1, percent: 0, label: '1 unidad', shortLabel: '1x' },
  { qty: 2, percent: 8, label: 'Pack de 2', shortLabel: '2x' },
  { qty: 3, percent: 15, label: 'Pack de 3', shortLabel: '3x' },
];

export const PRICE_STEP = 1000;

/**
 * Totales fijos acordados para productos específicos (por id). Si un producto
 * aparece acá, sus packs se muestran exactamente con esos montos y se ignora
 * el cálculo por porcentaje.
 */
export const PACK_FIXED_TOTALS: Record<number, Record<number, number>> = {
  // FullEnergic 100% Whey Protein 1kg: 1x $16.000 · 2x $30.000 · 3x $42.000
  4: { 1: 16000, 2: 30000, 3: 42000 },
  // Drenaje linfático Maya Verra 30ml: 1x $12.000 · 2x $22.000 · 3x $30.000
  38: { 1: 12000, 2: 22000, 3: 30000 },
};

/**
 * Productos que por ahora se venden solo por unidad: no muestran el selector
 * "Tamaño del pack" ni descuentos por cantidad. Son los 12 productos
 * importados recién ingresados al catálogo (ids 41–52).
 */
export const NO_PACK_TIERS_IDS: ReadonlySet<number> = new Set([
  41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52,
]);

/** Redondea hacia abajo al múltiplo de `$1.000` más cercano. */
export function roundPrice(value: number, step = PRICE_STEP) {
  return Math.floor(value / step) * step;
}

export function packTiers(
  unitPrice: number,
  maxQty = 3,
  fixedTotals?: Record<number, number>,
): PackTier[] {
  return TIER_CONFIG.filter((t) => t.qty <= Math.max(1, maxQty)).map((t) => {
    const regularTotal = unitPrice * t.qty;
    const fixedTotal = fixedTotals?.[t.qty];

    if (fixedTotal != null) {
      const saving = Math.max(0, regularTotal - fixedTotal);
      return {
        ...t,
        percent: regularTotal > 0 ? Math.round((saving / regularTotal) * 100) : 0,
        unitPrice: fixedTotal / t.qty,
        total: fixedTotal,
        saving,
      };
    }

    if (t.qty === 1 || t.percent === 0) {
      return {
        ...t,
        percent: 0,
        unitPrice,
        total: regularTotal,
        saving: 0,
      };
    }

    const target = regularTotal * (1 - t.percent / 100);
    const total = Math.max(t.qty * PRICE_STEP, roundPrice(target, t.qty * PRICE_STEP));
    const tierUnitPrice = total / t.qty;
    const saving = regularTotal - total;

    return {
      ...t,
      percent: regularTotal > 0 ? Math.round((saving / regularTotal) * 100) : 0,
      unitPrice: tierUnitPrice,
      total,
      saving,
    };
  });
}
