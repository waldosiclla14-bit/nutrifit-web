import {
  formatPhone,
  formatPrice,
  formatTime12,
  slugify,
  discountOf,
  getDiscount,
  verifiedOldPrice,
  lineDiscount,
  clamp,
  bundlePricing,
} from './utils';

describe('formatPrice', () => {
  it('formats CLP without decimals', () => {
    expect(formatPrice(16500)).toMatch(/16\.500/);
  });

  it('formats zero', () => {
    expect(formatPrice(0)).toMatch(/0/);
  });
});

describe('formatPhone', () => {
  it('normaliza móvil de 9 dígitos y con +56', () => {
    expect(formatPhone('912345678')).toBe('+56 9 1234 5678');
    expect(formatPhone('+56 9 1234 5678')).toBe('+56 9 1234 5678');
    expect(formatPhone('56912345678')).toBe('+56 9 1234 5678');
  });

  it('deja intactos valores especiales', () => {
    expect(formatPhone('000000')).toBe('000000');
    expect(formatPhone('Mostrador')).toBe('Mostrador');
    expect(formatPhone('')).toBe('');
  });
});

describe('formatTime12', () => {
  it('converts afternoon hours', () => {
    expect(formatTime12('14:30')).toBe('2:30 PM');
  });

  it('handles midnight and noon', () => {
    expect(formatTime12('00:15')).toBe('12:15 AM');
    expect(formatTime12('12:00')).toBe('12:00 PM');
  });

  it('pads minutes', () => {
    expect(formatTime12('09:05')).toBe('9:05 AM');
  });

  it('returns input when unparseable', () => {
    expect(formatTime12('cualquiera')).toBe('cualquiera');
  });
});

describe('slugify', () => {
  it('lowercases and strips accents', () => {
    expect(slugify('Proteína Whey 1kg')).toBe('proteina-whey-1kg');
  });

  it('collapses separators', () => {
    expect(slugify('  FullEnergic   100%  ')).toBe('fullenergic-100');
  });
});

describe('discountOf', () => {
  it('computes percent off', () => {
    expect(discountOf(16000, 20000)).toBe(20);
  });

  it('returns undefined when no real discount', () => {
    expect(discountOf(20000, 20000)).toBeUndefined();
    expect(discountOf(20000)).toBeUndefined();
    expect(discountOf(22000, 20000)).toBeUndefined();
  });
});

describe('getDiscount', () => {
  // `siteConfig.offers.requireVerifiedCompareAt` está en `true`: un precio
  // "antes" sin verificar no debe producir tachado ni porcentaje (F-12).
  it('oculta el descuento si el precio anterior no está verificado', () => {
    expect(getDiscount({ price: 16000, oldPrice: 18000 })).toBeUndefined();
    expect(getDiscount({ price: 16000, oldPrice: 18000, compareAtVerified: false })).toBeUndefined();
  });

  it('muestra el descuento cuando el precio anterior está verificado', () => {
    expect(getDiscount({ price: 16000, oldPrice: 20000, compareAtVerified: true })).toBe(20);
  });

  it('no inventa descuento si el precio anterior es menor o igual', () => {
    expect(getDiscount({ price: 20000, oldPrice: 20000, compareAtVerified: true })).toBeUndefined();
    expect(getDiscount({ price: 22000, oldPrice: 20000, compareAtVerified: true })).toBeUndefined();
  });

  it('verifiedOldPrice y lineDiscount respetan la verificación', () => {
    const sinVerificar = { price: 16000, oldPrice: 18000 };
    expect(verifiedOldPrice(sinVerificar)).toBeUndefined();
    expect(lineDiscount(sinVerificar)).toBe(0);

    const verificado = { price: 16000, oldPrice: 18000, compareAtVerified: true };
    expect(verifiedOldPrice(verificado)).toBe(18000);
    expect(lineDiscount(verificado)).toBe(2000);
  });
});

describe('clamp', () => {
  it('clamps both ends', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(99, 0, 10)).toBe(10);
  });
});

describe('bundlePricing', () => {
  const resolve = (id: number) => ({ 1: { price: 16000 }, 2: { price: 9000 } }[id]);

  it('sums lines for sum pricing', () => {
    const r = bundlePricing(
      { items: [{ productId: 1, quantity: 1 }, { productId: 2, quantity: 2 }], pricing: 'sum' },
      resolve,
    );
    expect(r.sum).toBe(34000);
    expect(r.price).toBe(34000);
    expect(r.saving).toBe(0);
  });

  it('applies fixed price with saving and percent', () => {
    const r = bundlePricing(
      { items: [{ productId: 1, quantity: 1 }, { productId: 2, quantity: 2 }], pricing: 'fixed', fixedPrice: 30000 },
      resolve,
    );
    expect(r.price).toBe(30000);
    expect(r.saving).toBe(4000);
    expect(r.percent).toBe(Math.round((4000 / 34000) * 100));
  });

  it('ignores unknown products', () => {
    const r = bundlePricing({ items: [{ productId: 999, quantity: 1 }], pricing: 'sum' }, resolve);
    expect(r.sum).toBe(0);
    expect(r.percent).toBe(0);
  });
});
