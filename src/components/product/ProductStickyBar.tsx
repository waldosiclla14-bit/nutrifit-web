'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ShoppingBag } from 'lucide-react';
import { cx, formatPrice } from '@/lib/utils';

export default function ProductStickyBar({
  name,
  image,
  price,
  label,
  onAdd,
}: {
  name: string;
  image: string;
  price: number;
  label: string;
  onAdd: () => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={cx(
        'fixed bottom-0 left-0 right-0 z-40 border-t border-sport-border bg-white/95 px-4 backdrop-blur-xl transition-transform duration-300 motion-reduce:transition-none lg:hidden',
        visible ? 'translate-y-0' : 'pointer-events-none translate-y-full',
      )}
      style={{ paddingBottom: 'calc(0.65rem + env(safe-area-inset-bottom))', paddingTop: '0.65rem' }}
    >
      <div className="flex items-center gap-3">
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-sport-surface">
          <Image src={image} alt="" fill sizes="44px" className="object-contain p-1" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-gray-900">{name}</p>
          <p className="text-[11px] text-gray-500">{label}</p>
          <p className="font-display text-lg leading-none tracking-wide text-sport-orangeText">
            {formatPrice(price)}
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-sport-green px-5 text-xs font-extrabold text-ink shadow-sportGlow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sport-green"
        >
          <ShoppingBag size={16} /> Agregar
        </button>
      </div>
    </div>
  );
}
