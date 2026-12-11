'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import {
  changeCustomerPassword,
  fetchCustomerOrders,
  updateCustomerProfile,
  type CustomerOrder,
} from '@/lib/customer-auth';
import { formatPrice } from '@/lib/utils';

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pendiente de confirmación',
  CONFIRMED: 'Confirmado',
  PAID: 'Pagado',
  PREPARING: 'En preparación',
  IN_TRANSIT: 'En camino',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
  RETURNED: 'Devuelto',
};

const PAYMENT_LABEL: Record<string, string> = {
  PENDING: 'Pago pendiente',
  CONFIRMED: 'Pagado y confirmado',
  REFUNDED: 'Reembolsado',
};

export default function AccountProfilePage() {
  const { session, refresh } = useCustomerAuth();
  const [name, setName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session?.user?.name) setName(session.user.name);
  }, [session?.user?.name]);

  useEffect(() => {
    void fetchCustomerOrders()
      .then((res) => setOrders(res.orders))
      .catch(() => setOrders([]));
  }, []);

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await updateCustomerProfile(name.trim());
      await refresh();
      setMessage('Nombre actualizado correctamente.');
    } catch (err: any) {
      setError(err?.message || 'No se pudo actualizar tu nombre.');
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const res = await changeCustomerPassword(currentPassword, newPassword);
      setMessage(res.message || 'Contraseña actualizada.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      setError(err?.message || 'No se pudo actualizar la contraseña.');
    } finally {
      setBusy(false);
    }
  };

  if (!session) return null;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-sport-border bg-sport-surface p-6 sm:p-8">
        <p className="section-label">NUTRIFIT</p>
        <h1 className="section-title mt-2">Hola, {session.user.name}</h1>
        <p className="mt-2 text-sm text-sport-textMuted">{session.user.email}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-sport-border bg-sport-card p-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-sport-textMuted">Saldo disponible</p>
            <p className="mt-1 font-display text-2xl text-sport-greenText">{formatPrice(session.balance)}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Link href="/mi-cuenta/saldo" className="text-xs font-bold text-sport-greenText underline">Ver movimientos</Link>
              <Link href="/productos" className="text-xs font-bold text-sport-greenText underline">Usar en productos</Link>
            </div>
          </div>
          <div className="rounded-2xl border border-sport-border bg-sport-card p-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-sport-textMuted">Pedidos</p>
            <p className="mt-1 font-display text-2xl">{orders.length}</p>
            <p className="mt-2 text-xs text-sport-textMuted">Historial de tu cuenta</p>
          </div>
          <div className="rounded-2xl border border-sport-border bg-sport-card p-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-sport-textMuted">Tu código</p>
            <p className="mt-1 break-all font-display text-lg">{session.user.referralCode}</p>
            <Link href="/mi-cuenta/referidos" className="mt-2 inline-block text-xs font-bold text-sport-greenText underline">Invitar amigos</Link>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-sport-border bg-sport-surface p-6 sm:p-8">
        <h2 className="font-display text-xl uppercase tracking-wide">Mis pedidos</h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-sm text-sport-textMuted">Todavía no tienes pedidos asociados a tu cuenta.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="text-[11px] uppercase tracking-widest text-sport-textMuted">
                <tr>
                  <th className="pb-2">Pedido</th>
                  <th className="pb-2">Fecha</th>
                  <th className="pb-2">Estado</th>
                  <th className="pb-2">Pago</th>
                  <th className="pb-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sport-border">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 font-semibold">{order.orderNumber || order.id.slice(0, 10)}</td>
                    <td className="py-3 text-sport-textMuted">{new Date(order.createdAt).toLocaleDateString('es-CL')}</td>
                    <td className="py-3">{STATUS_LABEL[order.status] || order.status}</td>
                    <td className="py-3">{PAYMENT_LABEL[order.paymentStatus] || order.paymentStatus}</td>
                    <td className="py-3 text-right font-semibold">{formatPrice(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <form onSubmit={saveProfile} className="rounded-3xl border border-sport-border bg-sport-surface p-6 sm:p-8">
          <h2 className="font-display text-xl uppercase tracking-wide">Actualizar nombre</h2>
          <label htmlFor="profile-name" className="ds-label mt-4 block">Nombre completo</label>
          <input id="profile-name" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          <button type="submit" disabled={busy} className="btn-accent mt-4 w-full">Guardar nombre</button>
        </form>

        <form onSubmit={savePassword} className="rounded-3xl border border-sport-border bg-sport-surface p-6 sm:p-8">
          <h2 className="font-display text-xl uppercase tracking-wide">Cambiar contraseña</h2>
          <label htmlFor="current-password" className="ds-label mt-4 block">Contraseña actual</label>
          <input id="current-password" type="password" autoComplete="current-password" className="input" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
          <label htmlFor="new-password" className="ds-label mt-3 block">Contraseña nueva (mínimo 8 caracteres)</label>
          <input id="new-password" type="password" autoComplete="new-password" minLength={8} className="input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          <button type="submit" disabled={busy} className="btn-outline mt-4 w-full">Actualizar contraseña</button>
        </form>
      </div>

      {message && <p role="status" className="text-sm font-semibold text-sport-greenText">{message}</p>}
      {error && <p role="alert" className="text-sm font-semibold text-red-500">{error}</p>}
    </div>
  );
}
