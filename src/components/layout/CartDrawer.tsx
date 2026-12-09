'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  Gift,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { fetchCustomerBalance, validateReferralCode } from '@/lib/customer-auth';
import { useSettings } from '@/lib/store-hooks';
import { PRODUCTS } from '@/data/seed';
import { METRO_LINES } from '@/data/metro';
import { formatPrice, uid, verifiedOldPrice, lineDiscount } from '@/lib/utils';
import { buildWhatsAppMessage, openWhatsApp } from '@/lib/whatsapp';
import { getSettings, getCustomerProfile, saveCustomerProfile, takePendingCoupon, saveOrder } from '@/lib/store';
import { submitStoreOrder } from '@/lib/api';
import { siteConfig } from '@/lib/site-config';
import TrustBadges from '@/components/ui/TrustBadges';
import type { Order, OrderItem } from '@/types';

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotal,
    rewardDiscount,
    couponDiscount,
    couponCode,
    couponPhone,
    couponPercent,
    activeDiscount,
    shipping,
    total,
    itemCount,
    clearCart,
    addItem,
    applyCoupon,
    clearCoupon,
  } = useCart();
  const settings = useSettings();
  const { session } = useCustomerAuth();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [metroLine, setMetroLine] = useState('');
  const [metroStation, setMetroStation] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState(false);
  const [offerAdded, setOfferAdded] = useState<number | null>(null);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [syncStatus, setSyncStatus] = useState<'ok' | 'syncing' | 'offline'>('ok');
  const [waFailed, setWaFailed] = useState(false);
  const [availableBalance, setAvailableBalance] = useState(0);
  const [balanceInput, setBalanceInput] = useState('');
  const [referralInput, setReferralInput] = useState('');
  const [referralName, setReferralName] = useState('');
  const [referralError, setReferralError] = useState('');
  const [checkingReferral, setCheckingReferral] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Diálogo modal: foco al abrir, retorno al cerrar y Escape.
  const panelRef = useRef<HTMLElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const focusables = panel?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusables?.[0]?.focus() ?? panel?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (placed) finishOrder();
        else closeCart();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const list = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null);
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      openerRef.current?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, placed]);

  useEffect(() => {
    if (!metroLine) return;
    setMetroStation((prev) => (prev && METRO_LINES.some((l) => l.line === metroLine && l.stations.includes(prev)) ? prev : ''));
  }, [metroLine]);

  // Precarga los datos del cliente en compras recurrentes (una sola vez).
  useEffect(() => {
    const profile = getCustomerProfile();
    if (profile) {
      setName((v) => v || profile.name);
      setPhone((v) => v || profile.phone);
      if (profile.metroLine) setMetroLine((v) => v || profile.metroLine!);
      if (profile.metroStation) setMetroStation((v) => v || profile.metroStation!);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cuenta NutriFit: precarga datos y saldo real del servidor al abrir el carrito.
  useEffect(() => {
    if (!session?.user?.emailVerified) return;
    setName((v) => v || session.user.name);
    void fetchCustomerBalance()
      .then((res) => setAvailableBalance(res.balance))
      .catch(() => setAvailableBalance(session.balance ?? 0));
  }, [session?.user?.id, session?.user?.emailVerified, session?.user?.name, session?.balance, isOpen]);

  // Consume un cupón pendiente (p. ej. del modal de primera compra) al abrir
  // el carrito. Si ya hay teléfono, se aplica automáticamente.
  const pendingHandled = useRef(false);
  useEffect(() => {
    if (!isOpen || pendingHandled.current) return;
    pendingHandled.current = true;
    const code = takePendingCoupon();
    if (!code) return;
    setCouponInput(code);
    if (phone.trim() && items.length > 0) {
      applyCoupon(code, phone)
        .then(() => setCouponInput(''))
        .catch((err: unknown) => setCouponError((err as Error)?.message || 'Cupón inválido.'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const giftEnabled = (settings.giftThreshold ?? 0) > 0 && !!settings.giftProductId;
  const giftProgress =
    subtotal === 0 || !giftEnabled
      ? 0
      : Math.min(100, (subtotal / (settings.giftThreshold ?? 1)) * 100);
  const giftRemaining = Math.max(0, (settings.giftThreshold ?? 0) - subtotal);
  const hasGift = items.some((i) => i.isGift);
  const giftProduct = hasGift
    ? PRODUCTS.find((p) => p.id === settings.giftProductId)
    : undefined;

  const rewardEnabled = (settings.rewardThreshold ?? 0) > 0;
  const rewardProgress =
    subtotal === 0 || !rewardEnabled
      ? 0
      : Math.min(100, (subtotal / (settings.rewardThreshold ?? 1)) * 100);
  const rewardRemaining = Math.max(0, (settings.rewardThreshold ?? 0) - subtotal);

  const selectedLine = METRO_LINES.find((l) => l.line === metroLine);

  const isCustomer = !!session?.user?.emailVerified;
  const maxBalance = Math.max(
    0,
    Math.min(availableBalance, Math.max(0, subtotal - activeDiscount)),
  );
  const requestedBalance = Number.parseInt(balanceInput, 10);
  const balanceToUse = isCustomer && Number.isSafeInteger(requestedBalance)
    ? Math.max(0, Math.min(requestedBalance, maxBalance))
    : 0;
  const checkoutTotal = Math.max(0, total - balanceToUse);
  const referralCodeToSend = isCustomer
    ? (session?.user?.referredByCode ?? undefined)
    : (referralName ? referralInput.trim().toUpperCase() : undefined);

  const checkReferral = async () => {
    setReferralError('');
    setReferralName('');
    const code = referralInput.trim().toUpperCase();
    if (!code) return;
    setCheckingReferral(true);
    try {
      const res = await validateReferralCode(code);
      setReferralName(res.referrerName);
    } catch (err: any) {
      setReferralError(err?.message || 'Ese código de referido no es válido.');
    } finally {
      setCheckingReferral(false);
    }
  };

  useEffect(() => {
    if (!couponCode || !couponPhone) return;
    const currentPhone = phone.replace(/\D/g, '');
    if (currentPhone && currentPhone !== couponPhone) {
      clearCoupon();
      setCouponInput('');
      setCouponError('El cupón está ligado a otro teléfono. Vuelve a aplicarlo.');
    }
  }, [phone, couponCode, couponPhone, clearCoupon]);

  const cartIds = useMemo(() => new Set(items.map((i) => i.productId)), [items]);
  const firstPaid = items.find((i) => !i.isGift);
  const firstCategory = firstPaid
    ? PRODUCTS.find((p) => p.id === firstPaid.productId)?.category
    : undefined;
  const suggested = useMemo(() => {
    const available = PRODUCTS.filter((p) => p.stock > 0 && !cartIds.has(p.id));
    const inCategory = available.filter((p) =>
      firstCategory ? p.category === firstCategory : true,
    );
    const otherCategory = available.filter((p) =>
      firstCategory ? p.category !== firstCategory : false,
    );
    return [...inCategory, ...otherCategory].slice(0, 2);
  }, [cartIds, firstCategory]);

  const toOrderItems = (): OrderItem[] =>
    items.map((i) => ({
      productId: i.productId,
      variantId: i.variantId,
      variantName: i.variant,
      name: i.name,
      price: i.price,
      quantity: i.quantity,
      image: i.image,
    }));

  const checkout = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Completa tu nombre y teléfono.');
      return;
    }
    if (couponCode && couponPhone && phone.replace(/\D/g, '') !== couponPhone) {
      setError('El cupón está ligado a otro teléfono.');
      return;
    }
    if (!metroLine || !metroStation) {
      setError('Elige tu línea y estación de metro.');
      return;
    }
    if (!isCustomer && referralInput.trim() && !referralName) {
      setReferralError('Valida el código de referido antes de continuar.');
      return;
    }

    const order: Order = {
      id: uid('NF'),
      name: name.trim(),
      phone: phone.trim(),
      metroLine,
      metroStation: metroStation.trim(),
      couponCode: couponCode || undefined,
      balanceApplied: balanceToUse || undefined,
      referralCode: referralCodeToSend,
      items: toOrderItems(),
      subtotal,
      discount: activeDiscount || undefined,
      shipping,
      total: checkoutTotal,
      status: 'nuevo',
      createdAt: Date.now(),
    };

    setError('');
    setSyncStatus('syncing');

    // Sincronizamos antes de abrir WhatsApp para que el saldo se descuente y el
    // referido quede atribuido. Si falla la red, el pedido va por WhatsApp igual.
    try {
      await submitStoreOrder(order);
      setSyncStatus('ok');
    } catch (err: any) {
      console.error('[store sync]', err?.prismaCode ? { prismaCode: err.prismaCode, meta: err.meta, message: err.message } : err);
      setSyncStatus('offline');
      // Sin servidor no podemos descontar ni garantizar el saldo: enviar el
      // pedido por WhatsApp con el saldo aplicado sería un precio engañoso.
      if (balanceToUse > 0) {
        setError('No pudimos aplicar tu saldo NutriFit. Intenta nuevamente antes de enviar el pedido.');
        return;
      }
    }

    saveOrder(order);
    saveCustomerProfile({
      name: order.name,
      phone: order.phone,
      deliveryMethod: 'metro',
      metroLine: order.metroLine,
      metroStation: order.metroStation,
    });
    // Copia el pedido al portapapeles de respaldo: si WhatsApp no precarga el
    // texto, el cliente lo pega y el pedido no se pierde.
    setWaFailed(
      openWhatsApp(
        getSettings().whatsapp,
        buildWhatsAppMessage({ ...order, orderNumber: order.id }),
        { copy: true },
      ) === 'invalid_phone',
    );
    setLastOrder(order);
    setPlaced(true);
    if (balanceToUse > 0) setBalanceInput('');
  };

  const handleApplyCoupon = async () => {
    setCouponError('');
    if (!couponInput.trim()) {
      setCouponError('Ingresa un código.');
      return;
    }
    if (!phone.trim()) {
      setCouponError('Ingresa tu teléfono antes de aplicar el cupón.');
      return;
    }
    setCouponLoading(true);
    try {
      await applyCoupon(couponInput, phone);
      setCouponInput('');
    } catch (err: any) {
      setCouponError(err?.message || 'Cupón inválido.');
    } finally {
      setCouponLoading(false);
    }
  };

  const finishOrder = () => {
    clearCart();
    setPlaced(false);
    setOfferAdded(null);
    setLastOrder(null);
    closeCart();
  };

  const addToOrder = (p: (typeof PRODUCTS)[number]) => {
    if (!lastOrder) return;
    const itemsNext: OrderItem[] = [...lastOrder.items];
    const existing = itemsNext.find((i) => i.productId === p.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      itemsNext.push({ productId: p.id, name: p.name, price: p.price, quantity: 1, image: p.image });
    }
    const subtotalNext = lastOrder.subtotal + p.price;
    // El envío del pedido original se mantiene: si era a domicilio, se cobra
    // la tarifa Blue Express de la talla elegida, no la de Metro.
    const shippingNext = settings.shipping;
    const message = buildWhatsAppMessage({
      ...lastOrder,
      items: itemsNext,
      subtotal: subtotalNext,
      shipping: shippingNext,
      total: Math.max(0, subtotalNext - (lastOrder.discount ?? 0) + shippingNext),
    });
    openWhatsApp(getSettings().whatsapp, message, { copy: true });
    setOfferAdded(p.id);
  };

  const offerProducts = lastOrder
    ? PRODUCTS.filter(
        (p) =>
          p.stock > 0 && !lastOrder.items.some((i) => i.productId === p.id),
      )
        .sort((a, b) => {
          const aSame = a.category === firstCategory ? 0 : 1;
          const bSame = b.category === firstCategory ? 0 : 1;
          return aSame - bSame || a.price - b.price;
        })
        .slice(0, 2)
    : [];

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={placed ? finishOrder : closeCart}
        aria-hidden="true"
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        aria-hidden={!isOpen}
        inert={!isOpen}
        tabIndex={-1}
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-sport-card shadow-2xl outline-none transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'pointer-events-none invisible translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-sport-border px-5 py-4">
          <h3 id="cart-drawer-title" className="font-display text-xl uppercase tracking-wide">
            {placed ? 'Pedido enviado' : 'Tu Carrito'}
            {!placed && itemCount > 0 && (
              <span className="ml-1 text-sm font-normal text-sport-textMuted">({itemCount})</span>
            )}
          </h3>
          <button
            type="button"
            onClick={placed ? finishOrder : closeCart}
            aria-label="Cerrar"
            className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-sport-surface"
          >
            <X size={18} />
          </button>
        </div>

        {placed ? (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-y-auto px-6 py-8 text-center">
            <div className="pop-in flex h-16 w-16 items-center justify-center rounded-full bg-sport-green text-ink">
              <CheckCircle2 size={32} />
            </div>
            <p className="font-display text-2xl uppercase tracking-wide">¡Pedido casi listo!</p>
            <p className="text-sm leading-relaxed text-sport-textMuted">
              Abrimos WhatsApp con tu pedido listo para enviar. Solo presiona enviar y te
              confirmamos el punto de entrega en tu estación de metro.
            </p>
            <p className="text-xs leading-relaxed text-sport-textMuted">
              ¿WhatsApp se abrió sin el mensaje? Pega con Ctrl/Cmd+V: tu pedido quedó en el
              portapapeles.
            </p>
            {waFailed && (
              <p className="text-xs font-semibold text-red-300">
                No pudimos abrir WhatsApp (número del local inválido). Copiá el mensaje de
                WhatsApp a mano o avísanos por Instagram para coordinar tu pedido.
              </p>
            )}
            <p
              className={`text-xs font-semibold ${
                syncStatus === 'ok' ? 'text-sport-orange' : 'text-sport-textMuted'
              }`}
            >
              {syncStatus === 'ok'
                ? '✓ Pedido registrado en el sistema del local'
                : syncStatus === 'syncing'
                  ? 'Registrando tu pedido en el sistema del local…'
                  : 'No pudimos sincronizar con el local; tu pedido va por WhatsApp igualmente.'}
            </p>

            {offerProducts.length > 0 && (
              <div className="mt-2 w-full rounded-3xl border border-sport-green/60 bg-sport-green/10 p-5 text-left">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-sport-orangeText">
                  <Plus size={13} /> ¿Agregas un complemento?
                </p>
                <p className="mt-2 text-sm font-semibold text-sport-text">
                  Añádelo a tu pedido y lo despachamos con el mismo envío
                </p>
                <div className="mt-4 grid gap-3">
                  {offerProducts.map((p) => {
                    const added = offerAdded === p.id;
                    return (
                      <div
                        key={p.id}
                        className="flex items-center gap-3 rounded-2xl border border-sport-border bg-sport-card p-3"
                      >
                        <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-sport-surface">
                          <Image
                            src={p.image}
                            alt={p.name}
                            fill
                            sizes="56px"
                            className="object-contain p-1"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{p.name}</p>
                          <p className="text-xs text-sport-textMuted">{formatPrice(p.price)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToOrder(p)}
                          disabled={added}
                          className="btn-accent !px-4 !py-2 text-xs"
                        >
                          {added ? 'Añadido' : 'Añadir'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <Link href="/productos" onClick={finishOrder} className="btn-primary">
                Seguir comprando
              </Link>
              <button type="button" onClick={finishOrder} className="btn-outline">
                Volver al inicio
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <ShoppingBagEmpty />
            <p className="font-semibold">Tu carrito está vacío</p>
            <p className="text-sm text-sport-textMuted">Agrega tus suplementos favoritos y finaliza tu pedido por WhatsApp.</p>
            <Link href="/productos" onClick={closeCart} className="btn-primary mt-2">
              Ver catálogo
            </Link>
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto">
            {(giftEnabled || (!couponCode && rewardEnabled)) && (
            <div className="border-b border-sport-border px-5 py-3">

              {giftEnabled && (
                <div className="mt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-sport-surface">
                    <div
                      className="h-full rounded-full bg-sport-orange transition-[width] duration-500 ease-out motion-reduce:transition-none"
                      style={{ width: `${giftProgress}%` }}
                    />
                  </div>
                  {hasGift && giftProduct ? (
                    <div className="mt-2 flex items-center gap-2 rounded-xl bg-sport-green/20 px-3 py-2">
                      <Gift size={14} className="shrink-0 text-sport-orangeText" />
                      <p className="text-xs font-semibold text-sport-text">
                        ¡Recibes un regalo! {giftProduct.name}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-sport-textMuted">
                      Te faltan{' '}
                      <span className="font-semibold text-sport-text">{formatPrice(giftRemaining)}</span>{' '}
                      para {settings.giftLabel ?? 'recibir un regalo'}
                    </p>
                  )}
                </div>
              )}

              {!couponCode && rewardEnabled && (
                <div className="mt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-sport-surface">
                    <div
                      className="h-full rounded-full bg-sport-green transition-[width] duration-500 ease-out motion-reduce:transition-none"
                      style={{ width: `${rewardProgress}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-sport-textMuted">
                    {rewardDiscount > 0 ? (
                      <span className="font-semibold text-sport-orangeText">
                        ¡Tienes {settings.rewardPercent}% de descuento aplicado!
                      </span>
                    ) : (
                      <>
                        Te faltan{' '}
                        <span className="font-semibold text-sport-text">
                          {formatPrice(rewardRemaining)}
                        </span>{' '}
                        para un {settings.rewardPercent}% de descuento
                      </>
                    )}
                  </p>
                </div>
              )}

              <p className="mt-3 text-[11px] font-semibold text-sport-textMuted">
                <span className="text-sport-orangeText">Retiro en Metro de Santiago</span> · Líneas 1, 2,
                3, 4, 4A, 5 y 6 · o{' '}
                <span className="text-sport-orangeText">envío a domicilio</span> en Santiago
              </p>
            </div>
            )}

            <div className="px-5 py-4">
              <ul className="space-y-4">
                {items.map((item) => (
                  <li key={item.key} className="fade-up flex gap-3.5">
                    <Link href={`/productos/${item.slug}`} onClick={closeCart} className="shrink-0">
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={72}
                        height={72}
                        className="h-[72px] w-[72px] rounded-xl border border-sport-border object-cover"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <p className="line-clamp-2 text-sm font-semibold leading-snug">{item.name}</p>
                      {item.isGift && (
                        <span className="mt-1 w-fit rounded-full bg-sport-green/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sport-orangeText">
                          Regalo
                        </span>
                      )}
                      <div className="mt-1 flex items-center justify-between">
                        {item.isGift ? (
                          <span className="text-xs font-semibold text-sport-orangeText">Gratis</span>
                        ) : (
                          <div className="flex items-center rounded-full border border-sport-border">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              aria-label="Disminuir cantidad"
                              className="flex h-7 w-7 items-center justify-center rounded-l-full transition-colors hover:bg-sport-surface"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="w-7 text-center text-xs font-bold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              aria-label="Aumentar cantidad"
                              className="flex h-7 w-7 items-center justify-center rounded-r-full transition-colors hover:bg-sport-surface"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                        )}
                        {!item.isGift && (
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label="Eliminar producto"
                            className="flex h-8 w-8 items-center justify-center rounded-full text-sport-textMuted transition-colors hover:bg-red-900/30 hover:text-red-500"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        {item.discount > 0 && !item.isGift && (
                          <span className="text-xs text-sport-textMuted line-through">
                            {formatPrice((item.price + item.discount) * item.quantity)}
                          </span>
                        )}
                        <span className="text-sm font-bold text-sport-orange">
                          {item.isGift ? 'Gratis' : formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {suggested.length > 0 && (
                <div className="mt-6 border-t border-sport-border pt-5">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-sport-textMuted">
                    Completa tu pedido
                  </p>
                  <div className="flex flex-col gap-3">
                    {suggested.map((p) => (
                      <div key={p.id} className="flex items-center gap-3">
                        <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-sport-surface">
                          <Image
                            src={p.image}
                            alt={p.name}
                            fill
                            sizes="56px"
                            className="object-contain p-1"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/productos/${p.slug}`}
                            onClick={closeCart}
                            className="block truncate text-sm font-semibold hover:text-sport-orangeText"
                          >
                            {p.name}
                          </Link>
                          <p className="text-xs text-sport-textMuted">{formatPrice(p.price)}</p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Agregar ${p.name}`}
                          onClick={() =>
                            addItem({
                              productId: p.id,
                              slug: p.slug,
                              name: p.name,
                              price: p.price,
                              oldPrice: verifiedOldPrice(p),
                              discount: lineDiscount(p),
                              image: p.image,
                              quantity: 1,
                            })
                          }
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sport-orange text-paper transition-colors hover:bg-sport-green hover:text-ink"
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-sport-border px-5 py-4">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-sport-textMuted">Subtotal</span>
                  <span className="font-semibold">{formatPrice(subtotal)}</span>
                </div>
                {couponCode ? (
                  <div className="flex justify-between">
                    <span className="text-sport-orangeText">Cupón ({couponPercent}%)</span>
                    <span className="font-semibold text-sport-orangeText">
                      -{formatPrice(couponDiscount)}
                    </span>
                  </div>
                ) : rewardDiscount > 0 ? (
                  <div className="flex justify-between">
                    <span className="text-sport-orangeText">Descuento meta ({settings.rewardPercent}%)</span>
                    <span className="font-semibold text-sport-orangeText">
                      -{formatPrice(rewardDiscount)}
                    </span>
                  </div>
                ) : null}
                {couponCode && (
                  <p className="text-[11px] font-semibold text-sport-textMuted">
                    El cupón reemplaza cualquier otro descuento automático.
                  </p>
                )}
                <div className="flex justify-between">
                  <span className="text-sport-textMuted">Entrega en metro</span>
                  <span className="font-semibold">
                    {shipping === 0 ? 'GRATIS' : formatPrice(shipping)}
                  </span>
                </div>
              </div>

              <TrustBadges className="mt-4" />

              <form id="checkout-form" onSubmit={checkout} className="mt-4 space-y-2.5">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nombre completo"
                  aria-label="Nombre completo"
                  className="input"
                />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Teléfono (ej: 9 8765 4321)"
                  aria-label="Teléfono"
                  className="input"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={metroLine}
                    onChange={(e) => setMetroLine(e.target.value)}
                    aria-label="Línea de Metro"
                    className="input"
                  >
                    <option value="">Línea...</option>
                    {METRO_LINES.map((l) => (
                      <option key={l.line} value={l.line}>
                        Línea {l.line}
                      </option>
                    ))}
                  </select>
                  <select
                    value={metroStation}
                    onChange={(e) => setMetroStation(e.target.value)}
                    aria-label="Estación de metro"
                    className="input"
                  >
                    <option value="">Estación...</option>
                    {selectedLine?.stations.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="rounded-2xl border border-sport-border bg-sport-surface/50 p-3">
                  <div className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        setCouponError('');
                      }}
                      placeholder="Código de cupón"
                      aria-label="Código de cupón"
                      className="input uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading}
                      className="btn-outline shrink-0 !px-4 !py-3 text-xs"
                    >
                      {couponLoading ? 'Validando…' : 'Aplicar'}
                    </button>
                  </div>
                  {couponError && <p role="alert" className="mt-2 text-[11px] font-semibold text-red-500">{couponError}</p>}
                  {couponCode && (
                    <div className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-sport-green/15 px-3 py-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wide text-sport-text">Cupón aplicado</p>
                        <p className="text-[11px] text-sport-textMuted">
                          {couponCode} · {couponPercent}% OFF
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          clearCoupon();
                          setCouponInput('');
                          setCouponError('');
                        }}
                        className="text-[11px] font-bold text-sport-orangeText"
                      >
                        Quitar
                      </button>
                    </div>
                  )}
                </div>

                {isCustomer ? (
                  <div className="rounded-2xl border border-sport-green/40 bg-sport-green/10 p-3">
                    <label htmlFor="balance-use" className="text-[11px] font-bold uppercase tracking-wide text-sport-greenText">
                      Usar saldo NutriFit
                    </label>
                    <p id="balance-help" className="mt-1 text-[11px] text-sport-textMuted">
                      Disponible: {formatPrice(availableBalance)} · Máximo aplicable en esta compra: {formatPrice(maxBalance)}.
                      El saldo no cubre el envío.
                    </p>
                    <input
                      id="balance-use"
                      aria-describedby="balance-help"
                      type="number"
                      min={0}
                      max={maxBalance}
                      step={1}
                      inputMode="numeric"
                      value={balanceInput}
                      onChange={(e) => setBalanceInput(e.target.value)}
                      placeholder="0"
                      className="input mt-2"
                    />
                    {balanceToUse > 0 && (
                      <p role="status" className="mt-2 text-[11px] font-bold text-sport-greenText">
                        Aplicando {formatPrice(balanceToUse)} de saldo a este pedido.
                      </p>
                    )}
                    {session?.user?.referredByCode && (
                      <p className="mt-2 text-[11px] text-sport-textMuted">
                        Referido registrado: {session.user.referredByCode} (no se puede cambiar).
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-sport-border bg-sport-surface/50 p-3">
                    <label htmlFor="referral-input" className="text-[11px] font-bold uppercase tracking-wide text-sport-text">
                      ¿Tienes un código de referido?
                    </label>
                    <div className="mt-2 flex gap-2">
                      <input
                        id="referral-input"
                        value={referralInput}
                        onChange={(e) => {
                          setReferralInput(e.target.value.toUpperCase());
                          setReferralName('');
                          setReferralError('');
                        }}
                        placeholder="NF-XXXXXXXXXXXXXXXX"
                        aria-describedby="referral-help"
                        className="input uppercase"
                      />
                      <button
                        type="button"
                        onClick={checkReferral}
                        disabled={checkingReferral || !referralInput.trim()}
                        className="btn-outline shrink-0 !px-4 !py-3 text-xs"
                      >
                        {checkingReferral ? 'Validando…' : 'Validar'}
                      </button>
                    </div>
                    {referralName && (
                      <p role="status" className="mt-2 text-[11px] font-bold text-sport-greenText">
                        Código válido: te refiere {referralName}.
                      </p>
                    )}
                    {referralError && <p role="alert" className="mt-2 text-[11px] font-semibold text-red-500">{referralError}</p>}
                    <p id="referral-help" className="mt-2 text-[11px] leading-relaxed text-sport-textMuted">
                      El referido se congela al crear tu cuenta o este pedido.{' '}
                      <Link href="/programa" className="font-bold text-sport-greenText underline">
                        Condiciones del programa
                      </Link>
                      .
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pt-1 text-[11px] font-semibold text-sport-textMuted">
                  <span className="flex items-center gap-1">
                    <ShieldCheck size={13} className="text-sport-orangeText" /> {siteConfig.warranty.short}
                  </span>
                  <span className="flex items-center gap-1">
                    <BadgeCheck size={13} className="text-sport-orangeText" /> Productos originales
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle size={13} className="text-sport-orangeText" /> Confirmación por WhatsApp
                  </span>
                </div>
              </form>
            </div>
            </div>

            <div className="shrink-0 border-t border-sport-border bg-sport-card px-5 py-4">
              {error && <p className="mb-2 text-xs font-semibold text-red-500">{error}</p>}
              {balanceToUse > 0 && (
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-sport-greenText">Saldo NutriFit aplicado</span>
                  <span className="font-semibold text-sport-greenText">-{formatPrice(balanceToUse)}</span>
                </div>
              )}
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-sport-textMuted">Total a pagar</span>
                <span className="font-display text-xl">{formatPrice(checkoutTotal)}</span>
              </div>
              <button type="submit" form="checkout-form" disabled={syncStatus === 'syncing'} className="btn-accent w-full">
                {syncStatus === 'syncing' ? 'Registrando pedido…' : 'Finalizar compra por WhatsApp'}
              </button>
              <p className="mt-2 text-center text-[11px] leading-relaxed text-sport-textMuted">
                Abrirás WhatsApp con tu pedido listo para confirmar. Coordinamos la entrega en tu
                estación de metro. Abrir WhatsApp o crear el pedido no es un pago: el pago se
                confirma contra entrega. Ganas $1.000 de saldo por compra pagada y entregada;{' '}
                <Link href="/programa" className="font-bold text-sport-greenText underline">
                  ver condiciones
                </Link>
                .
              </p>
              <p className="mt-1 text-center text-[11px] font-semibold text-sport-textMuted">
                Aceptamos efectivo y transferencia (pago contra entrega).
              </p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

function ShoppingBagEmpty() {
  return (
    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sport-surface">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-sport-textMuted" role="img" aria-label="Carrito vacío">
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </svg>
    </div>
  );
}
