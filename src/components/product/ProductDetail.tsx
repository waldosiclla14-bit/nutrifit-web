'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Heart, MessageCircle, ShoppingBag, ShieldCheck, Truck } from 'lucide-react';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { formatPrice, getDiscount, cx, verifiedOldPrice, lineDiscount } from '@/lib/utils';
import { siteConfig } from '@/lib/site-config';
import RatingSummary from '@/components/ui/RatingSummary';
import ProductCard from '@/components/product/ProductCard';
import ProductGallery from '@/components/product/ProductGallery';
import PackTiers from '@/components/product/PackTiers';
import RoutineBuilder from '@/components/product/RoutineBuilder';
import ProductStickyBar from '@/components/product/ProductStickyBar';
import ReorderReminder from '@/components/product/ReorderReminder';
import ProductReviews from '@/components/product/ProductReviews';
import StockUrgency from '@/components/product/StockUrgency';
import BundleOffers from '@/components/product/BundleOffers';
import { packTiers, NO_PACK_TIERS_IDS, PACK_FIXED_TOTALS } from '@/lib/packs';
import { getProductFaqs } from '@/lib/product-faqs';

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-4 font-display text-xl uppercase tracking-wide">{children}</h2>
  );
}

export default function ProductDetail({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const { addItem, openCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [packQty, setPackQty] = useState(1);
  const [flavor, setFlavor] = useState(product.variants?.[0]?.name ?? '');
  const discount = getDiscount(product);
  const fav = isFavorite(product.id);
  const isAccessory = product.category === 'accesorios';
  const faqs = useMemo(() => getProductFaqs(product), [product]);
  const selected = product.variants?.find((v) => v.name === flavor) ?? null;
  const img = selected?.image ?? product.image;
  const stock = selected?.stock ?? product.stock;
  const rating = selected?.rating ?? product.rating;
  const reviews = selected?.reviews ?? product.reviews;
  const cartName = selected ? `${product.name} (${selected.name})` : product.name;
  const [activeImage, setActiveImage] = useState(img);
  useEffect(() => setActiveImage(img), [img]);

  const showPackTiers = product.category !== 'accesorios' && !NO_PACK_TIERS_IDS.has(product.id);
  const tiers = useMemo(
    () =>
      showPackTiers
        ? packTiers(product.price, Math.min(3, stock), PACK_FIXED_TOTALS[product.id])
        : [
            {
              qty: 1,
              percent: 0,
              label: '1 unidad',
              shortLabel: '1x',
              unitPrice: product.price,
              total: product.price,
              saving: 0,
            },
          ],
    [product.id, product.price, stock, showPackTiers],
  );
  const tier = tiers.find((t) => t.qty === packQty) ?? tiers[0] ?? {
    qty: 1,
    unitPrice: product.price,
    total: product.price,
    saving: 0,
  };
  const gallery = useMemo(
    () =>
      product.gallery?.length
        ? Array.from(new Set(product.gallery))
        : Array.from(new Set([product.image, ...(product.variants ?? []).map((v) => v.image)])),
    [product.gallery, product.image, product.variants],
  );

  const addToCart = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      name: cartName,
      price: tier.unitPrice,
      oldPrice: verifiedOldPrice(product),
      discount: lineDiscount(product) + (product.price - tier.unitPrice),
      image: img,
      quantity: tier.qty,
      variant: selected?.name,
    });
    openCart();
  };

  const orderViaWhatsApp = () => {
    // Envía al carrito para capturar nombre, teléfono y estación de Metro antes
    // de generar el pedido por WhatsApp (evita que el vendedor pregunte todo).
    addToCart();
  };

  const infoCards = useMemo(
    () => [
      { icon: Truck, text: 'Entrega en metro o a domicilio' },
      { icon: ShieldCheck, text: 'Producto 100% original, sello de garantía' },
      { icon: Check, text: siteConfig.warranty.text },
    ],
    [],
  );

  return (
    <div className="container-px pb-28 pt-10 lg:pb-10">
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
        <Link href="/" className="transition-colors hover:text-sport-orangeText">
          Inicio
        </Link>
        <ChevronRight size={12} />
        <Link href="/productos" className="transition-colors hover:text-sport-orangeText">
          Catálogo
        </Link>
        <ChevronRight size={12} />
        <Link
          href={`/productos/categoria/${product.category}`}
          className="transition-colors hover:text-sport-orangeText"
        >
          {product.categoryLabel}
        </Link>
        <ChevronRight size={12} />
        <span aria-current="page" className="font-semibold text-gray-900">
          {product.name}
        </span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <ProductGallery
            images={gallery}
            active={activeImage}
            onChange={setActiveImage}
            alt={cartName}
            discount={discount}
          />
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {infoCards.map((card) => (
              <li key={card.text} className="flex items-center gap-2.5 rounded-2xl bg-sport-surface px-4 py-3 text-xs font-semibold">
                <card.icon size={16} className="shrink-0 text-sport-orangeText" />
                {card.text}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-sport-orange px-2.5 py-1 text-[11px] font-bold uppercase tracking-widest text-ink">
              {product.brand}
            </span>
            {product.bestseller && (
              <span className="rounded-full bg-sport-surface px-2.5 py-1 text-[11px] font-bold uppercase tracking-widest">
                Más vendido
              </span>
            )}
          </div>
          <h1 className="mt-3 font-display text-3xl uppercase leading-tight tracking-wide sm:text-4xl">
            {product.name}
          </h1>
          <div className="mt-3">
            <RatingSummary rating={rating} count={reviews} />
          </div>

          <div className="mt-5 flex flex-wrap items-end gap-3">
            <span className="font-display text-4xl leading-none tracking-wide">
              {formatPrice(tier.total)}
            </span>
            {tier.qty > 1 && (
              <span className="pb-1 text-xs text-gray-500">
                {tier.label} · {formatPrice(tier.unitPrice)} c/u
              </span>
            )}
            {discount && product.oldPrice && (
              <span className="pb-1 text-base text-gray-500 line-through">
                {formatPrice(product.oldPrice * tier.qty)}
              </span>
            )}
            {(discount || tier.saving > 0) && (
              <span className="mb-1 rounded-full bg-sport-green px-2 py-0.5 text-xs font-extrabold text-ink">
                Ahorras{' '}
                {formatPrice(
                  (discount && product.oldPrice
                    ? (product.oldPrice - product.price) * tier.qty
                    : 0) + tier.saving,
                )}
              </span>
            )}
          </div>
          <p className="mt-5 text-sm leading-relaxed text-gray-700">{product.desc}</p>
          {product.registroIsp && (
            <p className="mt-2 text-xs font-semibold text-gray-500">
              Reg. ISP N° {product.registroIsp}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            {product.benefits.map((b) => (
              <span key={b} className="chip bg-sport-surface">
                ✓ {b}
              </span>
            ))}
          </div>

          {product.variants && product.variants.length > 0 && (
            <div className="mt-6">
              <p className="label">Sabor</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.name}
                    type="button"
                    onClick={() => setFlavor(v.name)}
                    aria-pressed={v.name === flavor}
                    className={cx(
                      'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition-all',
                      v.name === flavor
                        ? 'border-accent bg-sport-green text-ink shadow-sm'
                        : 'border-sport-border bg-sport-card text-gray-900 hover:border-accent',
                    )}
                  >
                    <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-md bg-white">
                      <Image src={v.image} alt="" fill sizes="28px" className="object-contain p-0.5" />
                    </span>
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showPackTiers && (
            <PackTiers tiers={tiers} value={tier.qty} onChange={setPackQty} />
          )}

          <div className="mt-4 flex items-center gap-4">
            {siteConfig.stock.showCounts && (
              <p className="text-xs text-gray-500">
                Stock disponible: <strong className="text-gray-900">{stock} uds.</strong>
              </p>
            )}
            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              aria-label={fav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              className={`ml-auto flex h-12 w-12 items-center justify-center rounded-full border border-sport-border transition-colors ${
                fav ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
              }`}
            >
              <Heart size={18} className={fav ? 'fill-red-500' : ''} />
            </button>
          </div>

          {stock <= 10 && (
            <div className="mt-4 max-w-xs">
              <StockUrgency stock={stock} variant="bar" />
            </div>
          )}

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={addToCart} className="btn-primary">
              <ShoppingBag size={16} /> Agregar al carrito
            </button>
            <button type="button" onClick={orderViaWhatsApp} className="btn-accent">
              <MessageCircle size={16} /> Comprar por WhatsApp
            </button>
          </div>
          <BundleOffers productId={product.id} />
          <p className="mt-3 text-center text-xs text-gray-500 sm:text-left">
            Entrega coordinada por WhatsApp: retiro en estaciones de Metro o envío a domicilio en
            Santiago. Aceptamos efectivo y transferencia (pago contra entrega).
          </p>
        </div>
      </div>

      <div className="mt-14 grid gap-8 lg:grid-cols-3">
        <div className="rounded-3xl border border-sport-border p-6 lg:col-span-2">
          <SectionTitle>Detalles del producto</SectionTitle>
          <div className="max-w-[65ch] space-y-6 text-sm leading-relaxed text-gray-700">
            <div>
              <h3 className="mb-1.5 font-bold text-gray-900">{isAccessory ? 'Cuidado y uso' : 'Modo de uso'}</h3>
              <p>{product.modoUso}</p>
            </div>
            <div>
              <h3 className="mb-1.5 font-bold text-gray-900">{isAccessory ? 'Detalles' : 'Ingredientes'}</h3>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {product.ingredientes.map((ing) => (
                  <li key={ing} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sport-orange" />
                    {ing}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-sport-border p-6">
          <SectionTitle>{isAccessory ? 'Especificaciones' : 'Nutrientes'}</SectionTitle>
          <ul className="divide-y divide-line">
            {product.nutrientes.map(([label, value]) => (
              <li key={label} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-gray-500">{label}</span>
                <span className="font-bold">{value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {faqs.length > 0 && (
        <section className="mt-14 rounded-3xl border border-sport-border p-6" aria-labelledby="product-faq-title">
          <h2 id="product-faq-title" className="font-display text-xl uppercase tracking-wide">
            Preguntas frecuentes
          </h2>
          <div className="mt-4 divide-y divide-line">
            {faqs.map(([question, answer]) => (
              <details key={question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-gray-900 [&::-webkit-details-marker]:hidden">
                  {question}
                  <ChevronDown
                    size={18}
                    className="shrink-0 text-sport-orangeText transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="mt-2 max-w-[65ch] leading-relaxed text-gray-700">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <ReorderReminder product={product} />

      <RoutineBuilder product={product} variantName={selected?.name} />

      <ProductReviews
        productSlug={product.slug}
        initialRating={product.rating}
        reviewCount={product.reviews}
      />

      {related.length > 0 && (
        <div className="mt-14">
          <SectionTitle>Productos relacionados</SectionTitle>
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      <ProductStickyBar
        name={cartName}
        image={img}
        price={tier.total}
        label={tier.qty > 1 ? `${tier.label} · ahorras ${formatPrice(tier.saving)}` : 'Precio unitario'}
        onAdd={addToCart}
      />
    </div>
  );
}
