'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, Plus, Sparkles } from 'lucide-react';
import type { Product } from '@/types';
import { PRODUCTS } from '@/data/seed';
import { useCart } from '@/context/CartContext';
import { roundPrice } from '@/lib/packs';
import { cx, formatPrice } from '@/lib/utils';
import Stars from '@/components/ui/Stars';

/** Complementos sugeridos: mismos objetivos y categorías distintas entre sí. */
function suggestionsFor(product: Product): Product[] {
  const ranked = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category !== product.category && p.stock > 0,
  )
    .map((p) => ({
      product: p,
      score:
        p.goal.filter((g) => product.goal.includes(g)).length * 3 +
        (p.bestseller ? 2 : 0) +
        p.rating / 5,
    }))
    .sort((a, b) => b.score - a.score);

  const seenCategories = new Set<string>();
  const picked: Product[] = [];
  for (const entry of ranked) {
    if (seenCategories.has(entry.product.category)) continue;
    seenCategories.add(entry.product.category);
    picked.push(entry.product);
    if (picked.length === 3) break;
  }
  return picked;
}

export default function RoutineBuilder({
  product,
  variantName,
}: {
  product: Product;
  variantName?: string;
}) {
  const { addItem, openCart } = useCart();
  const suggestions = useMemo(() => suggestionsFor(product), [product]);
  const [selected, setSelected] = useState<number[]>([]);
  const [bundleDeal, setBundleDeal] = useState(true);

  if (suggestions.length === 0) return null;

  const toggle = (id: number) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const chosen = suggestions.filter((p) => selected.includes(p.id));
  const applyDeal = bundleDeal && chosen.length >= 2;
  const priceFor = (p: Product) =>
    applyDeal ? roundPrice(p.price * 0.9) : p.price;
  const rawTotal = chosen.reduce((acc, p) => acc + p.price, 0);
  const total = chosen.reduce((acc, p) => acc + priceFor(p), 0);
  const saving = rawTotal - total;

  const addAll = () => {
    chosen.forEach((p) => {
      const unitPrice = priceFor(p);
      addItem({
        productId: p.id,
        slug: p.slug,
        name: p.name,
        price: unitPrice,
        oldPrice: p.oldPrice,
        discount: Math.max(0, (p.oldPrice ?? p.price) - unitPrice),
        image: p.image,
        quantity: 1,
      });
    });
    openCart();
  };

  return (
    <section className="mt-14">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="section-label">Arma tu rutina</p>
          <h2 className="font-display text-xl uppercase tracking-wide">
            Completa tu <span className="text-sport-orangeText">rutina</span>
          </h2>
        </div>
        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-sport-green/50 bg-sport-green/10 px-3 py-1.5 text-xs font-bold text-sport-greenText">
          <input
            type="checkbox"
            checked={bundleDeal}
            onChange={(e) => setBundleDeal(e.target.checked)}
            className="h-3.5 w-3.5 accent-sport-green"
          />
          -10% al llevar 2 o más
        </label>
      </div>

      <div className="rounded-3xl border border-sport-border bg-sport-surface p-5 sm:p-6">
        {/* Producto principal ya en la ficha */}
        <div className="flex items-center gap-3 rounded-2xl border border-sport-green/40 bg-sport-card p-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sport-surface">
            <Image src={product.image} alt={product.name} fill sizes="56px" className="object-contain p-1" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold">{product.name}</p>
            <p className="mt-0.5 text-xs text-gray-500">En esta ficha {variantName ? `· ${variantName}` : ''}</p>
          </div>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sport-green text-ink">
            <Check size={14} strokeWidth={3} />
          </span>
        </div>

        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {suggestions.map((p) => {
            const isSelected = selected.includes(p.id);
            return (
              <label
                key={p.id}
                className={cx(
                  'flex cursor-pointer items-center gap-3 rounded-2xl border bg-sport-card p-3 transition-all',
                  isSelected ? 'border-sport-green shadow-sm' : 'border-sport-border hover:border-sport-green',
                )}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggle(p.id)}
                  className="h-4 w-4 shrink-0 accent-sport-green"
                  aria-label={`Agregar ${p.name} a mi rutina`}
                />
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-sport-surface">
                  <Image src={p.image} alt={p.name} fill sizes="48px" className="object-contain p-1" />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/productos/${p.slug}`}
                    onClick={(e) => e.stopPropagation()}
                    className="block truncate text-xs font-bold hover:text-sport-orangeText"
                  >
                    {p.name}
                  </Link>
                  <div className="mt-0.5 flex items-center gap-1">
                    <Stars rating={p.rating} size={10} />
                  </div>
                  <p className="mt-0.5 text-xs font-bold text-sport-orangeText">{formatPrice(p.price)}</p>
                </div>
              </label>
            );
          })}
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-sport-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500">
              {chosen.length === 0
                ? 'Marca los productos que quieres sumar'
                : `${chosen.length} producto${chosen.length > 1 ? 's' : ''} adicional${chosen.length > 1 ? 'es' : ''}`}
            </p>
            <p className="font-display text-xl tracking-wide">
              {formatPrice(total)}
              {saving > 0 && (
                <span className="ml-2 text-xs font-bold text-sport-greenText">
                  ahorras {formatPrice(saving)}
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={addAll}
            disabled={chosen.length === 0}
            className="btn-primary w-full !px-5 !py-3 sm:w-auto"
          >
            <Plus size={16} /> Agregar {chosen.length || ''} a mi rutina
          </button>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-gray-500">
          <Sparkles size={12} className="text-sport-orangeText" />
          Sugerencias según tus objetivos. Puedes elegir solo los que necesites.
        </p>
      </div>
    </section>
  );
}
