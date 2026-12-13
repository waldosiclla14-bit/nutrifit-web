'use client';

import { useCallback, useEffect, useState } from 'react';
import { Gift, RefreshCw } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { toast } from '@/lib/feedback';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';

type RewardOrder = {
  id: string;
  orderNumber: string | null;
  status: string;
  paymentStatus: string;
  subtotal: number;
  total: number;
  balanceApplied: number;
  rewardSettledAt: string | null;
  createdAt: string;
  customerName: string;
  customerAccountId: string | null;
  rewardCredits: Array<{ type: string; amount: number; status: string }>;
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmado',
  PAID: 'Pagado',
  PREPARING: 'En preparación',
  IN_TRANSIT: 'En camino',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
  RETURNED: 'Devuelto',
};

const PAYMENT_LABEL: Record<string, string> = {
  PENDING: 'Por confirmar',
  CONFIRMED: 'Pagado',
  REFUNDED: 'Reembolsado',
};

export function Recompensas({ token }: { token: string | null }) {
  const authToken = token ?? undefined;
  const [orders, setOrders] = useState<RewardOrder[]>([]);
  const [onlyPending, setOnlyPending] = useState(true);
  const [loading, setLoading] = useState(true);
  const [settling, setSettling] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<RewardOrder[]>(
        `/rewards/orders?limit=100${onlyPending ? '&only=pending' : ''}`,
        { token: authToken },
      );
      setOrders(res || []);
    } catch (err: any) {
      toast.error(err?.message || 'No pudimos cargar los pedidos.');
    } finally {
      setLoading(false);
    }
  }, [onlyPending, authToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const settle = async (id: string) => {
    setSettling(id);
    try {
      const res = await apiFetch<{
        accrued: boolean;
        reason?: string;
        purchase?: { applied: boolean };
        referral?: { applied: boolean };
      }>(`/rewards/orders/${id}/settle`, { method: 'POST', token: authToken });
      if (res.accrued) {
        toast.success(
          `Bonos liquidados${res.purchase?.applied ? ' (compra)' : ''}${
            res.referral?.applied ? ' (referido)' : ''
          }.`,
        );
      } else {
        toast.error(res.reason || 'El pedido aún no cumple para liquidar bonos.');
      }
      await load();
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo liquidar el pedido.');
    } finally {
      setSettling(null);
    }
  };

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl uppercase tracking-wide">Saldo y referidos</h1>
          <p className="mt-1 text-sm text-gray-500">
            Liquidación manual de bonos: solo pedidos pagados y entregados. Abrir WhatsApp o crear
            el pedido no es un pago.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={onlyPending ? 'default' : 'outline'}
            onClick={() => setOnlyPending(true)}
          >
            Pendientes
          </Button>
          <Button
            type="button"
            variant={!onlyPending ? 'default' : 'outline'}
            onClick={() => setOnlyPending(false)}
          >
            Todos
          </Button>
          <Button type="button" variant="outline" onClick={() => void load()} aria-label="Recargar">
            <RefreshCw size={16} />
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
        {loading ? (
          <p className="p-6 text-sm text-gray-500">Cargando pedidos…</p>
        ) : orders.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">
            {onlyPending
              ? 'No hay pendientes de liquidar. Los bonos se acreditan al confirmar pago y entrega.'
              : 'No hay pedidos para mostrar.'}
          </p>
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-gray-50 text-[11px] uppercase tracking-widest text-gray-500">
              <tr>
                <th className="px-4 py-3">Pedido</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Pago</th>
                <th className="px-4 py-3">Saldo usado</th>
                <th className="px-4 py-3">Bonos</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3 font-semibold">
                    {order.orderNumber || order.id.slice(0, 10)}
                    <span className="block text-[11px] font-normal text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString('es-CL')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {order.customerName}
                    <span className="block text-[11px] text-gray-400">
                      {order.customerAccountId ? 'Cuenta NutriFit' : 'Invitado'}
                    </span>
                  </td>
                  <td className="px-4 py-3">{STATUS_LABEL[order.status] || order.status}</td>
                  <td className="px-4 py-3">{PAYMENT_LABEL[order.paymentStatus] || order.paymentStatus}</td>
                  <td className="px-4 py-3">{formatPrice(order.balanceApplied || 0)}</td>
                  <td className="px-4 py-3">
                    {order.rewardCredits.length === 0 ? (
                      <span className="text-gray-400">Sin liquidar</span>
                    ) : (
                      order.rewardCredits.map((credit, idx) => (
                        <span key={`${credit.type}-${idx}`} className="block text-xs">
                          {credit.type === 'PURCHASE' ? 'Compra' : 'Referido'}: {formatPrice(credit.amount)}{' '}
                          <span className={credit.status === 'REVERSED' ? 'text-red-500' : 'text-green-700'}>
                            ({credit.status})
                          </span>
                        </span>
                      ))
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      type="button"
                      size="sm"
                      disabled={
                        settling === order.id || !!order.rewardSettledAt || !order.customerAccountId
                      }
                      title={
                        order.customerAccountId
                          ? undefined
                          : 'Pedido de invitado: se liquidará cuando el cliente se registre y el pedido se vincule a su cuenta.'
                      }
                      onClick={() => void settle(order.id)}
                    >
                      <Gift size={14} className="mr-1" />
                      {settling === order.id
                        ? 'Liquidando…'
                        : order.rewardSettledAt
                          ? 'Liquidado'
                          : order.customerAccountId
                            ? 'Liquidar'
                            : 'Sin cuenta'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="text-xs text-gray-500">
        Las recompensas se reversan automáticamente con un movimiento compensatorio si la orden se
        cancela o reembolsa. El historial de movimientos nunca se elimina.
      </p>
    </div>
  );
}
