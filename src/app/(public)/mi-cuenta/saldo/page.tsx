'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { fetchBalanceMovements, type BalanceMovement } from '@/lib/customer-auth';
import { formatPrice } from '@/lib/utils';

const TYPE_LABEL: Record<string, string> = {
  ORDER_SPEND: 'Uso en pedido',
  ORDER_RELEASE: 'Devolución de pedido',
  PURCHASE_REWARD: 'Bono por compra',
  REFERRAL_REWARD: 'Bono por referido',
  REVERSAL: 'Reversa',
  ADMIN_ADJUSTMENT: 'Ajuste administrativo',
};

export default function BalancePage() {
  const { session } = useCustomerAuth();
  const [movements, setMovements] = useState<BalanceMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    void fetchBalanceMovements()
      .then((res) => setMovements(res.movements))
      .catch(() => setError('No pudimos cargar tus movimientos. Intenta nuevamente.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-sport-border bg-sport-surface p-6 sm:p-8">
        <p className="section-label">SALDO NUTRIFIT</p>
        <h1 className="section-title mt-2">Tu saldo</h1>
        <p className={`mt-4 font-display text-4xl ${(session?.balance ?? 0) < 0 ? 'text-red-500' : 'text-sport-greenText'}`}>
          {formatPrice(session?.balance ?? 0)}
        </p>
        {(session?.balance ?? 0) < 0 && (
          <p role="status" className="mt-2 text-sm font-semibold text-red-500">
            Saldo en descubierto por una reversa. No podrás aplicar saldo hasta regularizarlo.
          </p>
        )}
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-sport-textMuted">
          Este saldo es un crédito solo para compras futuras en NutriFit. No es dinero en efectivo:
          no se puede retirar, transferir por banco, enviar a otra cuenta ni canjear por dinero.
          Puedes aplicar el monto que elijas hasta el saldo disponible en el checkout.
        </p>
        <p className="mt-3 text-sm text-sport-textMuted">
          Revisa las{' '}
          <Link href="/programa" className="font-bold text-sport-greenText underline">
            condiciones completas del programa
          </Link>
          .
        </p>
      </section>

      <section className="rounded-3xl border border-sport-border bg-sport-surface p-6 sm:p-8">
        <h2 className="font-display text-xl uppercase tracking-wide">Historial de movimientos</h2>
        {loading ? (
          <p className="mt-4 text-sm text-sport-textMuted">Cargando movimientos…</p>
        ) : error ? (
          <p role="alert" className="mt-4 text-sm font-semibold text-red-500">{error}</p>
        ) : movements.length === 0 ? (
          <p className="mt-4 text-sm text-sport-textMuted">
            Todavía no tienes movimientos. Ganarás saldo cuando una compra sea pagada y entregada.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-sport-border">
            {movements.map((movement) => (
              <li key={movement.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-semibold">{TYPE_LABEL[movement.type] || movement.type}</p>
                  <p className="text-xs text-sport-textMuted">
                    {new Date(movement.createdAt).toLocaleString('es-CL')}
                    {movement.reason ? ` · ${movement.reason}` : ''}
                  </p>
                </div>
                <p className={`font-semibold ${movement.amount >= 0 ? 'text-sport-greenText' : 'text-sport-orangeText'}`}>
                  {movement.amount >= 0 ? '+' : '-'}{formatPrice(Math.abs(movement.amount))}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
