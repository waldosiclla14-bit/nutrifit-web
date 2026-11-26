'use client';

import { Check, Package } from 'lucide-react';
import type { PackTier } from '@/lib/packs';
import { cx, formatPrice } from '@/lib/utils';

export default function PackTiers({
  tiers,
  value,
  onChange,
}: {
  tiers: PackTier[];
  value: number;
  onChange: (qty: number) => void;
}) {
  if (tiers.length < 2) return null;
  const active = tiers.find((t) => t.qty === value) ?? tiers[0];

  return (
    <div className="mt-6">
      <p className="label flex items-center gap-1.5">
        <Package size={14} /> Tamaño del pack
      </p>
      <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Tamaño del pack">
        {tiers.map((tier) => (
          <button
            key={tier.qty}
            type="button"
            onClick={() => onChange(tier.qty)}
            aria-pressed={tier.qty === value}
            className={cx(
              'relative flex flex-col items-center rounded-2xl border px-2 py-2.5 text-center transition-all',
              tier.qty === value
                ? 'border-sport-green bg-sport-green/10 shadow-sm'
                : 'border-sport-border bg-sport-card hover:border-sport-green',
            )}
          >
            {tier.percent > 0 && (
              <span className="absolute -top-2 right-1 rounded-full bg-sport-orange px-1.5 py-0.5 text-[9px] font-extrabold text-ink">
                -{tier.percent}%
              </span>
            )}
            <span className="text-xs font-bold">{tier.label}</span>
            <span className="mt-0.5 text-xs font-extrabold text-sport-orangeText">
              {formatPrice(tier.total)}
            </span>
            {tier.saving > 0 && (
              <span className="mt-0.5 text-[10px] font-semibold text-sport-greenText">
                ahorras {formatPrice(tier.saving)}
              </span>
            )}
          </button>
        ))}
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-600">
        <Check size={12} className="text-sport-greenText" />
        {active.qty === 1
          ? 'Precio unitario. Elige un pack para ahorrar.'
          : `${active.qty} unidades a ${formatPrice(active.unitPrice)} c/u · ahorras ${formatPrice(active.saving)}`}
      </p>
    </div>
  );
}
