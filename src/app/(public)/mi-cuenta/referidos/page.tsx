'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import {
  fetchReferralSummary,
  referralLink,
  referralWhatsAppLink,
  type ReferralSummary,
} from '@/lib/customer-auth';

const STATUS_LABEL: Record<string, string> = {
  REGISTERED: 'Registrado',
  PENDING_PURCHASE: 'Compra pendiente',
  REWARD_ACCRUED: 'Recompensa acreditada',
  REVERSED: 'Reversada',
};

export default function ReferralsPage() {
  const { session } = useCustomerAuth();
  const [summary, setSummary] = useState<ReferralSummary | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const code = session?.user?.referralCode || '';
  const link = code ? referralLink(code) : '';

  useEffect(() => {
    void fetchReferralSummary()
      .then(setSummary)
      .catch(() => setError('No pudimos cargar tus referidos. Intenta nuevamente.'));
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('No se pudo copiar. Selecciona y copia el enlace manualmente.');
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-sport-border bg-sport-surface p-6 sm:p-8">
        <p className="section-label">REFERIDOS NUTRIFIT</p>
        <h1 className="section-title mt-2">Invita a un amigo</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-sport-textMuted">
          Invita a un amigo. Cuando complete su primera compra pagada y entregada, ambos reciben
          $1.000 de saldo NutriFit. La atribución se congela al crear la cuenta o el pedido y no se
          puede cambiar. No se permiten autorreferidos ni cuentas duplicadas.
        </p>
        <p className="mt-2 text-sm text-sport-textMuted">
          Conoce las{' '}
          <Link href="/programa" className="font-bold text-sport-greenText underline">
            condiciones completas del programa
          </Link>
          .
        </p>

        <div className="mt-6 rounded-2xl border border-sport-border bg-sport-card p-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-sport-textMuted">Tu código</p>
          <p className="mt-1 break-all font-display text-xl">{code}</p>
          <p className="mt-4 text-[11px] font-bold uppercase tracking-widest text-sport-textMuted">Tu enlace</p>
          <p className="mt-1 break-all text-sm">{link}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={copy} className="btn-accent inline-flex items-center gap-2">
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? '¡Copiado!' : 'Copiar enlace'}
            </button>
            <a
              href={code ? referralWhatsAppLink(code) : undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={!code}
              className="btn-outline inline-flex items-center gap-2"
            >
              <MessageCircle size={16} />
              Compartir por WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-sport-border bg-sport-surface p-6 sm:p-8">
        <h2 className="font-display text-xl uppercase tracking-wide">Resumen</h2>
        {summary ? (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-sport-border bg-sport-card p-4">
                <p className="text-[11px] font-bold uppercase tracking-widest text-sport-textMuted">Referidos</p>
                <p className="mt-1 font-display text-2xl">{summary.count}</p>
              </div>
              <div className="rounded-2xl border border-sport-border bg-sport-card p-4">
                <p className="text-[11px] font-bold uppercase tracking-widest text-sport-textMuted">Registrados</p>
                <p className="mt-1 font-display text-2xl">{summary.registered}</p>
              </div>
              <div className="rounded-2xl border border-sport-border bg-sport-card p-4">
                <p className="text-[11px] font-bold uppercase tracking-widest text-sport-textMuted">Compra pendiente</p>
                <p className="mt-1 font-display text-2xl">{summary.pendingPurchase}</p>
              </div>
              <div className="rounded-2xl border border-sport-border bg-sport-card p-4">
                <p className="text-[11px] font-bold uppercase tracking-widest text-sport-textMuted">Acreditadas</p>
                <p className="mt-1 font-display text-2xl">{summary.rewarded}</p>
              </div>
            </div>
            {summary.invitations.length === 0 ? (
              <p className="mt-5 text-sm text-sport-textMuted">Aún no tienes invitaciones registradas.</p>
            ) : (
              <ul className="mt-5 divide-y divide-sport-border">
                {summary.invitations.map((invitation, idx) => (
                  <li key={`${invitation.createdAt}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <span className="text-sm text-sport-textMuted">
                      {new Date(invitation.createdAt).toLocaleDateString('es-CL')}
                    </span>
                    <span className="rounded-full bg-sport-surface px-3 py-1 text-xs font-bold text-sport-greenText">
                      {STATUS_LABEL[invitation.status] || invitation.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-5 text-xs text-sport-textMuted">
              Solo mostramos el estado de cada invitación. No compartimos datos personales de tus referidos.
            </p>
          </>
        ) : (
          <p className="mt-4 text-sm text-sport-textMuted">Cargando resumen…</p>
        )}
        {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-500">{error}</p>}
      </section>
    </div>
  );
}
