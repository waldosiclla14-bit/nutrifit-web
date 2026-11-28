'use client';

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MessageCircle, Pencil, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatPrice, formatPhone, formatTime12 } from '@/lib/utils';
import { toast, useConfirm } from '@/lib/feedback';
import { handleAuthError } from '@/lib/admin/helpers';
import { STATUS_LABEL, PAYMENT_LABEL } from '@/lib/admin/constants';
import { normalizeChilePhone, openWhatsApp, buildCancelOrderMessage, buildDeliveryOrderMessage } from '@/lib/whatsapp';
import { waLink } from '@/lib/admin/format';
import type { AdminOrder } from '@/types/admin';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { OrderStatusBadge } from './OrderStatusBadge';
import { PaymentModal } from './PaymentModal';
import { EditOrderModal } from './EditOrderModal';

const PAGE_LIMIT = 50;

type RowAction = { key: string; node: ReactNode; primary?: boolean };

/** Acciones por fila: 1–2 primarias visibles y el resto en un menú ⋯. */
function ActionsMenu({ actions }: { actions: RowAction[] }) {
  const [open, setOpen] = useState(false);
  const primary = actions.filter((a) => a.primary).slice(0, 2);
  const secondary = actions.filter((a) => !a.primary);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {primary.map((a) => (
        <Fragment key={a.key}>{a.node}</Fragment>
      ))}
      {secondary.length > 0 && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Más acciones"
            aria-expanded={open}
            className="ds-btn-secondary h-9 w-9 p-0 text-base font-black leading-none"
          >
            ⋯
          </button>
          {open && (
            <>
              <button
                type="button"
                className="fixed inset-0 z-10 cursor-default"
                aria-label="Cerrar menú de acciones"
                onClick={() => setOpen(false)}
              />
              <div className="absolute right-0 top-full z-20 mt-1 w-48 rounded-xl border border-line bg-paper p-1 shadow-xl [&_a]:w-full [&_a]:justify-start [&_a]:min-h-0 [&_button]:w-full [&_button]:justify-start [&_button]:min-h-0">
                {secondary.map((a) => (
                  <div key={a.key} onClick={() => setOpen(false)}>
                    {a.node}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function Ordenes({ token, initialStatus, onInitConsumed }: { token: string; initialStatus?: string; onInitConsumed?: () => void }) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus ?? '');
  const [showAllFilters, setShowAllFilters] = useState(false);
  // Búsqueda server-side (debounced): encuentra pedidos aunque no estén en la
  // página ya cargada.
  const [serverQuery, setServerQuery] = useState('');

  // Al llegar desde el banner de agendados, aterrizar ya filtrado (una sola vez)
  useEffect(() => {
    if (initialStatus) {
      setStatusFilter(initialStatus);
      onInitConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialStatus]);
  const [paymentOrder, setPaymentOrder] = useState<AdminOrder | null>(null);
  const [editOrder, setEditOrder] = useState<AdminOrder | null>(null);
  const confirm = useConfirm();
  const pageRef = useRef(1);

  const logout = useCallback(() => {
    window.location.href = '/login?next=/admin';
  }, []);

  const loadPage = useCallback(
    async (p: number, append: boolean) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      try {
        const params = new URLSearchParams({ page: String(p), limit: String(PAGE_LIMIT) });
        if (serverQuery) params.set('search', serverQuery);
        const res = await apiFetch<any>(`/orders?${params}`, { token });
        const data: AdminOrder[] = res?.data || res || [];
        setOrders((prev) => (append ? [...prev, ...data] : data));
        setTotal(typeof res?.total === 'number' ? res.total : data.length);
        pageRef.current = p;
        setPage(p);
      } catch (err: any) {
        if (handleAuthError(err, logout)) return;
        toast.error(err?.message || 'Error al cargar órdenes.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [token, logout, serverQuery],
  );

  const reloadAll = useCallback(async () => {
    try {
      // Con búsqueda activa basta recargar la primera página de resultados.
      const pages = serverQuery ? 1 : pageRef.current;
      const results = await Promise.all(
        Array.from({ length: pages }, (_, i) => {
          const params = new URLSearchParams({
            page: String(i + 1),
            limit: String(PAGE_LIMIT),
          });
          if (serverQuery) params.set('search', serverQuery);
          return apiFetch<any>(`/orders?${params}`, { token });
        }),
      );
      const all: AdminOrder[] = [];
      let t = 0;
      for (const res of results) {
        all.push(...(res?.data || res || []));
        if (typeof res?.total === 'number') t = res.total;
      }
      setOrders(all);
      setTotal(t);
      // Con búsqueda activa el resultado se reduce a una página.
      if (serverQuery) pageRef.current = 1;
    } catch (err: any) {
      if (handleAuthError(err, logout)) return;
      toast.error(err?.message || 'Error al cargar órdenes.');
    }
  }, [token, logout, serverQuery]);

  // Debounce del buscador: 350 ms para no disparar una request por tecla.
  useEffect(() => {
    const id = window.setTimeout(() => setServerQuery(query.trim()), 350);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    loadPage(1, false);
  }, [loadPage]);

  const act = useCallback(
    async (fn: () => Promise<any>, id: string, successMsg?: string) => {
      setBusyId(id);
      try {
        await fn();
        if (successMsg) toast.success(successMsg);
        await reloadAll();
      } catch (err: any) {
        toast.error(err?.message || 'Error en la operación.');
      } finally {
        setBusyId(null);
      }
    },
    [reloadAll],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter((o) => {
        if (statusFilter && o.status !== statusFilter) return false;
        if (!q) return true;
        const hay = `${o.orderNumber} ${o.customer?.name || ''} ${o.customer?.phone || ''} ${o.metroStation || ''}`.toLowerCase();
        return hay.includes(q);
      })
      // Los que requieren acción (Nuevo y Agendado) siempre arriba, luego cronológico
      .sort((a, b) => {
        const ap = a.status === 'PENDING' || a.status === 'AGENDADO' ? 0 : 1;
        const bp = b.status === 'PENDING' || b.status === 'AGENDADO' ? 0 : 1;
        if (ap !== bp) return ap - bp;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [orders, query, statusFilter]);

  // Orden operativo: Nuevo y Preparando primero, Entregado y Cancelado al final
  const statusOptions = ['PENDING', 'AGENDADO', 'PREPARING', 'CONFIRMED', 'PAID', 'READY', 'RETURNED', 'DELIVERED', 'CANCELLED'].filter(
    (s) => STATUS_LABEL[s],
  );

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const o of orders) counts[o.status] = (counts[o.status] || 0) + 1;
    return counts;
  }, [orders]);

  // Aviso WhatsApp según estado: anulada/devuelta → mensaje de devolución;
  // confirmada desde agendado (METRO) → mensaje "es hoy". Trae el detalle
  // (teléfono + ítems) porque el listado no los incluye.
  const notifyWhatsApp = async (o: AdminOrder, kind: 'cancelled' | 'scheduled') => {
    try {
      const full: any = await apiFetch(`/orders/${o.id}`, { token });
      const phone = normalizeChilePhone(
        full.customer?.phone || full.customerPhone || o.customer?.phone || o.customerPhone,
      );
      if (!phone) {
        toast.error('Sin teléfono válido para avisar.');
        return;
      }
      const name = full.customer?.name || full.customerName || 'Cliente';
      const items = (full.items || []).map((i: any) => ({
        name: i.productName,
        variant: i.variantName,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      }));
      let msg: string;
      if (kind === 'cancelled') {
        msg = buildCancelOrderMessage({
          orderNumber: full.orderNumber,
          name,
          items,
          total: full.total,
          paymentLabel: PAYMENT_LABEL[full.paymentMethod || ''] || 'Pago',
        });
      } else {
        msg = buildDeliveryOrderMessage({
          name,
          phone,
          orderNumber: full.orderNumber,
          items: items.map((i: any) => ({ ...i, total: i.quantity * (i.unitPrice || 0) })),
          subtotal: full.subtotal,
          discount: full.discount,
          shippingCost: full.shippingCost,
          total: full.total,
          paymentLabel: PAYMENT_LABEL[full.paymentMethod || ''] || 'Pago',
          paymentReceived: full.paymentStatus === 'CONFIRMED',
          metroLine: full.metroLine || '',
          metroStation: full.metroStation || '',
          deliveryDay: full.deliveryDay || '',
          deliveryTime: full.deliveryTime || '',
          scheduled: true,
        });
      }
      // openWhatsApp copia el texto de respaldo y usa window.open dentro del
      // gesto (window.open tras await era bloqueado por el navegador).
      openWhatsApp(phone, msg, { copy: true });
    } catch (err: any) {
      toast.error(err?.message || 'Error al preparar el aviso.');
    }
  };

  const renderActions = (o: AdminOrder): RowAction[] => {
    const out: RowAction[] = [];
    if (o.status === 'AGENDADO') {
      out.push({ key: 'confirm', primary: true, node: (
        <button
          disabled={busyId === o.id}
          onClick={() => act(() => apiFetch(`/orders/${o.id}/status`, { method: 'PATCH', token, body: { status: 'CONFIRMED' } }), o.id, 'Agendado confirmado: ya cuenta en ventas.')}
          className="ds-btn-primary px-3 py-1.5 text-[11px] min-h-[44px]"
        >
          Confirmar venta
        </button>
      ) });
    }
    if (o.status === 'PENDING') {
      out.push({ key: 'confirm', primary: true, node: (
        <button
          disabled={busyId === o.id}
          onClick={() => act(() => apiFetch(`/orders/${o.id}/status`, { method: 'PATCH', token, body: { status: 'CONFIRMED' } }), o.id, 'Orden confirmada.')}
          className="ds-btn-primary px-3 py-1.5 text-[11px] min-h-[44px]"
        >
          Confirmar
        </button>
      ) });
    }
    if (o.status === 'CONFIRMED') {
      out.push({ key: 'pay', primary: true, node: (
        <button
          disabled={busyId === o.id}
          onClick={() => setPaymentOrder(o)}
          className="ds-btn-accent px-3 py-1.5 text-[11px] min-h-[44px]"
        >
          Marcar pagado
        </button>
      ) });
    }
    if (o.status === 'PAID') {
      out.push({ key: 'delivered', primary: true, node: (
        <button
          disabled={busyId === o.id}
          onClick={() => act(() => apiFetch(`/orders/${o.id}/status`, { method: 'PATCH', token, body: { status: 'DELIVERED' } }), o.id, 'Orden marcada como entregada.')}
          className="ds-btn-success px-3 py-1.5 text-[11px] min-h-[44px]"
        >
          Entregado
        </button>
      ) });
    }
    if (['PAID', 'DELIVERED'].includes(o.status)) {
      out.push({ key: 'return', node: (
        <button
          disabled={busyId === o.id}
          onClick={async () => {
            const ok = await confirm({
              title: 'Devolver orden',
              message: `¿Devolver ${o.orderNumber} por ${formatPrice(o.total)}? Revierte stock, pago y caja.`,
              cancelLabel: 'No',
              confirmLabel: 'Sí, devolver',
              danger: true,
            });
            if (!ok) return;
            setBusyId(o.id);
            try {
              const res: any = await apiFetch(`/orders/${o.id}/return`, { method: 'PATCH', token, body: {} });
              await reloadAll();
              toast.success(
                res?.cashReversed === false
                  ? 'Devolución lista. OJO: la caja estaba cerrada, registra el egreso manual.'
                  : 'Devolución registrada.',
              );
            } catch (err: any) {
              toast.error(err?.message || 'Error al devolver.');
            } finally {
              setBusyId(null);
            }
          }}
          className="rounded-full border border-amber-300 px-3 py-1.5 text-[11px] font-bold text-amber-700 transition hover:bg-amber-50 disabled:opacity-50 min-h-[44px]"
        >
          Devolver
        </button>
      ) });
    }
    if (['CANCELLED', 'RETURNED'].includes(o.status)) {
      out.push({ key: 'notify', node: (
        <button
          disabled={busyId === o.id}
          onClick={() => notifyWhatsApp(o, 'cancelled')}
          className="ds-btn-secondary px-3 py-1.5 text-[11px] min-h-[44px]"
          title="Avisar anulación por WhatsApp"
        >
          <MessageCircle size={12} /> Avisar
        </button>
      ) });
    }
    if (o.status === 'CONFIRMED' && (o as any).scheduledAt && o.deliveryType === 'METRO') {
      out.push({ key: 'notify-today', node: (
        <button
          disabled={busyId === o.id}
          onClick={() => notifyWhatsApp(o, 'scheduled')}
          className="ds-btn-secondary px-3 py-1.5 text-[11px] min-h-[44px]"
          title="Avisar que la entrega es hoy"
        >
          <MessageCircle size={12} /> Avisar es hoy
        </button>
      ) });
    }
    if (!['CANCELLED', 'DELIVERED', 'RETURNED'].includes(o.status)) {
      out.push({ key: 'cancel', node: (
        <button
          disabled={busyId === o.id}
          onClick={async () => {
            const ok = await confirm({
              title: 'Cancelar orden',
              message: `¿Cancelar la orden ${o.orderNumber}?`,
              cancelLabel: 'No',
              confirmLabel: 'Sí, cancelar',
              danger: true,
            });
            if (!ok) return;
            act(() => apiFetch(`/orders/${o.id}/status`, { method: 'PATCH', token, body: { status: 'CANCELLED' } }), o.id, 'Orden cancelada.');
          }}
          className="ds-btn-danger px-3 py-1.5 text-[11px] min-h-[44px]"
        >
          Cancelar
        </button>
      ) });
    }
    if (!['PAID', 'DELIVERED'].includes(o.status)) {
      out.push({ key: 'delete', node: (
        <button
          disabled={busyId === o.id}
          onClick={async () => {
            const ok = await confirm({
              title: 'Eliminar orden',
              message: `¿Eliminar permanentemente la orden ${o.orderNumber}? Esta acción no se puede deshacer.`,
              cancelLabel: 'No',
              confirmLabel: 'Sí, eliminar',
              danger: true,
            });
            if (!ok) return;
            act(() => apiFetch(`/orders/${o.id}`, { method: 'DELETE', token }), o.id, 'Orden eliminada.');
          }}
          className="ds-btn-danger px-3 py-1.5 text-[11px] min-h-[44px]"
        >
          <Trash2 size={12} /> Eliminar
        </button>
      ) });
    }
    if (!['CANCELLED', 'RETURNED', 'DELIVERED'].includes(o.status)) {
      out.push({ key: 'edit', node: (
        <button
          disabled={busyId === o.id}
          onClick={() => setEditOrder(o)}
          className="inline-flex items-center gap-1 ds-btn-secondary px-3 py-1.5 text-[11px] min-h-[44px]"
          title="Editar productos, entrega y pago de la orden"
        >
          <Pencil size={12} /> Editar
        </button>
      ) });
    }
    if (o.customer?.phone) {
      out.push({ key: 'wa', primary: true, node: (
        <a
          href={waLink(o)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[11px] font-bold text-ink transition hover:bg-soft min-h-[44px]"
        >
          <MessageCircle size={12} /> WhatsApp
        </a>
      ) });
    }
    return out;
  };

  if (loading && orders.length === 0) {
    return (
      <div className="space-y-3">
        <div className="skeleton h-10 w-full rounded-xl" />
        <div className="skeleton h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nº de pedido, cliente, teléfono o estación…"
          className="input max-w-md flex-1"
        />
        <button
          onClick={() => {
            const header = 'Pedido,Cliente,Fecha,Método,Estado,Subtotal,Descuento,Envío,Total';
            const rows = filtered.map(o => [
              o.orderNumber,
              o.customerName || o.customer?.name || '',
              new Date(o.createdAt).toLocaleString('es-CL'),
              o.paymentMethod || '',
              STATUS_LABEL[o.status] || o.status,
              o.subtotal,
              o.discount,
              o.shippingCost,
              o.total,
            ].map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
            const blob = new Blob([String.fromCharCode(0xFEFF) + `${header}\n${rows}`], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ordenes-${statusFilter || 'todas'}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="ds-btn-secondary px-3 py-2 text-[13px]"
        >
          CSV
        </button>
      </div>
      <p className="mt-2 text-[11px] font-bold text-muted">
        {filtered.length} de {total} pedidos · {orders.length} cargados
      </p>
      <div className="scrollbar-hide mt-2 flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          onClick={() => setStatusFilter('')}
          className={`ds-chip shrink-0 ${statusFilter === '' ? 'ds-chip-active' : ''}`}
        >
          Todos · {orders.length}
        </button>
        {statusOptions
          .filter((s) => showAllFilters || statusFilter === s || (statusCounts[s] || 0) > 0)
          .map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
              className={`ds-chip shrink-0 ${statusFilter === s ? 'ds-chip-active' : ''}`}
            >
              {STATUS_LABEL[s]} · {statusCounts[s] || 0}
            </button>
          ))}
        {statusOptions.some((s) => !statusCounts[s]) && (
          <button
            onClick={() => setShowAllFilters((v) => !v)}
            className="ds-chip shrink-0 border border-dashed border-line"
          >
            {showAllFilters ? 'Menos filtros' : 'Más filtros'}
          </button>
        )}
      </div>
      <div className="mt-4 hidden max-h-[70vh] overflow-auto rounded-xl border border-line bg-card lg:block">
        <Table className="ds-sticky-head">
          <TableHeader>
            <TableRow className="text-[11px] uppercase tracking-widest text-muted-foreground">
              <TableHead>Pedido</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Entrega</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Pago</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((o) => (
              <TableRow key={o.id}>
                <TableCell>
                  <p className="font-bold text-foreground truncate">{o.orderNumber}</p>
                  <p className="text-[11px] text-muted-foreground">{new Date(o.createdAt).toLocaleString('es-CL')}</p>
                  {(o as any).scheduledAt && (
                    <p className="text-[11px] font-semibold text-indigo-600">Agendado: {new Date((o as any).scheduledAt).toLocaleDateString('es-CL')}</p>
                  )}
                </TableCell>
                <TableCell>
                  <p className="font-semibold truncate">{o.customer?.name || '—'}</p>
                  <p className="text-[11px] text-muted-foreground">{formatPhone(o.customer?.phone)}</p>
                </TableCell>
                <TableCell className="text-xs whitespace-nowrap">
                  {o.deliveryType === 'METRO' ? (
                    <>
                      <p className="font-semibold">L{o.metroLine || '?'} · {o.metroStation || '—'}</p>
                      {(o.deliveryDay || o.deliveryTime) && (
                        <p className="text-muted-foreground">
                          {o.deliveryDay
                            ? `${o.deliveryDay.slice(8, 10)}/${o.deliveryDay.slice(5, 7)}`
                            : ''}
                          {o.deliveryTime ? ` · ${formatTime12(o.deliveryTime)}` : ''}
                        </p>
                      )}
                    </>
                  ) : o.deliveryType === 'ENVIO_DOMICILIO' ? (
                    <>
                      <p>Domicilio (Blue Express)</p>
                      <p className="text-muted-foreground break-words">
                        {o.deliveryDetails || '—'}
                      </p>
                    </>
                  ) : (
                    <span className="text-muted-foreground">Retiro tienda</span>
                  )}
                </TableCell>
                <TableCell className="font-bold tabular-nums">{formatPrice(o.total)}</TableCell>
                <TableCell className="text-xs">
                  <p>{PAYMENT_LABEL[o.paymentMethod || ''] || '—'}</p>
                  <p className="text-muted-foreground">{o.paymentStatus === 'CONFIRMED' ? 'Pagado' : 'Pendiente'}</p>
                </TableCell>
                <TableCell>
                  <OrderStatusBadge status={o.status} />
                </TableCell>
                <TableCell>
                  <ActionsMenu actions={renderActions(o)} />
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                  Sin órdenes.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Cards móvil */}
      <div className="mt-4 space-y-3 lg:hidden">
        {filtered.map((o) => (
          <div key={o.id} className={`ds-card p-4 ${o.status === 'PENDING' ? 'ds-card-action-warning' : ''}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-bold text-foreground">{o.orderNumber}</p>
                <p className="text-[11px] text-muted-foreground">{new Date(o.createdAt).toLocaleString('es-CL')}</p>
              </div>
              <OrderStatusBadge status={o.status} />
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-sm">
              <p className="truncate font-semibold">{o.customer?.name || '—'}</p>
              <p className="shrink-0 font-bold tabular-nums">{formatPrice(o.total)}</p>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatPhone(o.customer?.phone)}
              {o.deliveryType === 'METRO'
                ? ` · Metro ${o.metroLine || ''} ${o.metroStation || ''}`
                : o.deliveryType === 'ENVIO_DOMICILIO'
                  ? ` · Domicilio${o.deliveryDetails ? ` · ${o.deliveryDetails}` : ''}`
                  : ' · Retiro tienda'}
              {o.deliveryDay ? ` · ${o.deliveryDay}` : ''}{o.deliveryTime ? ` ${formatTime12(o.deliveryTime)}` : ''}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {PAYMENT_LABEL[o.paymentMethod || ''] || 'Pago'} · {o.paymentStatus === 'CONFIRMED' ? 'Pagado' : 'Pendiente'}
              {(o as any).scheduledAt ? ` · Agendado para el ${new Date((o as any).scheduledAt).toLocaleDateString('es-CL')}` : ''}
            </p>
            <div className="mt-3">
              <ActionsMenu actions={renderActions(o)} />
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="rounded-xl border border-line bg-card px-4 py-10 text-center text-muted-foreground">
            Sin órdenes.
          </p>
        )}
      </div>

      {orders.length < total && (
        <div className="mt-3">
          <Button
            variant="outline"
            className="w-full"
            disabled={loadingMore}
            onClick={() => loadPage(pageRef.current + 1, true)}
          >
            {loadingMore ? 'Cargando…' : `Cargar más (${total - orders.length} restantes)`}
          </Button>
        </div>
      )}

      {paymentOrder && (
        <PaymentModal
          order={paymentOrder}
          token={token}
          busy={busyId === paymentOrder.id}
          onClose={() => setPaymentOrder(null)}
          onSave={async (method) => {
            const confirmed = paymentOrder.paymentStatus !== 'CONFIRMED';
            setBusyId(paymentOrder.id);
            try {
              await apiFetch(`/orders/${paymentOrder.id}/${confirmed ? 'payment' : 'payment-method'}`, {
                method: 'PATCH',
                token,
                body: { paymentMethod: method },
              });
              toast.success(confirmed ? 'Pago confirmado.' : 'Método de pago actualizado.');
              await reloadAll();
              setPaymentOrder(null);
            } catch (err: any) {
              toast.error(err?.message || 'Error al guardar el pago. Intenta de nuevo.');
            } finally {
              setBusyId(null);
            }
          }}
        />
      )}
      {editOrder && (
        <EditOrderModal
          order={editOrder}
          token={token}
          busy={busyId === editOrder.id}
          onClose={() => setEditOrder(null)}
          onSaved={async () => {
            setEditOrder(null);
            await reloadAll();
          }}
        />
      )}
    </div>
  );
}
