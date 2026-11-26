'use client';

import { useEffect, useState } from 'react';
import { BellRing, CalendarClock, MessageCircle, RotateCcw } from 'lucide-react';
import type { Product } from '@/types';
import { getSettings } from '@/lib/store';
import { openWhatsApp } from '@/lib/whatsapp';
import { formatPrice } from '@/lib/utils';

type Reminder = { weeks: number; createdAt: number };

const WEEKS = [2, 4, 6, 8];
const storageKey = (slug: string) => `nutrifit:reorder:${slug}`;

function nextDate(reminder: Reminder) {
  return new Date(reminder.createdAt + reminder.weeks * 7 * 24 * 60 * 60 * 1000);
}

export default function ReorderReminder({ product }: { product: Product }) {
  const [weeks, setWeeks] = useState(4);
  const [reminder, setReminder] = useState<Reminder | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(product.slug));
      if (raw) setReminder(JSON.parse(raw) as Reminder);
    } catch {
      // almacenamiento no disponible
    }
  }, [product.slug]);

  const save = () => {
    const value = { weeks, createdAt: Date.now() };
    try {
      window.localStorage.setItem(storageKey(product.slug), JSON.stringify(value));
    } catch {
      // almacenamiento no disponible
    }
    setReminder(value);
  };

  const clear = () => {
    try {
      window.localStorage.removeItem(storageKey(product.slug));
    } catch {
      // almacenamiento no disponible
    }
    setReminder(null);
  };

  const reorder = () =>
    openWhatsApp(
      getSettings().whatsapp,
      `Hola! Quiero repetir mi pedido de ${product.name} (${formatPrice(product.price)}). ¿Lo tienen disponible?`,
      { copy: true },
    );

  return (
    <section className="mt-10 rounded-3xl border border-sport-border bg-sport-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="section-label flex items-center gap-1.5">
            <BellRing size={13} /> Compra inteligente
          </p>
          <h2 className="mt-1 font-display text-lg uppercase tracking-wide">
            ¿Lo usas todos los días?
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-gray-600">
            Programa un recordatorio para repetir antes de que se te acabe. Te lo mostramos
            cuando vuelvas y lo coordinamos por WhatsApp. Sin cobros automáticos.
          </p>
        </div>
        <button type="button" onClick={reorder} className="btn-outline !px-4 !py-2.5 !text-xs">
          <MessageCircle size={14} /> Pedir de nuevo
        </button>
      </div>

      {reminder ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sport-green/40 bg-sport-green/10 p-4">
          <p className="flex items-center gap-2 text-xs font-bold text-sport-greenText">
            <CalendarClock size={16} />
            Recordatorio activo cada {reminder.weeks} semanas · próximo{' '}
            {nextDate(reminder).toLocaleDateString('es-CL', {
              day: '2-digit',
              month: 'long',
            })}
          </p>
          <button
            type="button"
            onClick={clear}
            className="text-xs font-bold text-gray-600 underline underline-offset-2 hover:text-gray-900"
          >
            Desactivar
          </button>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="label !mb-0">Cada</span>
            <div className="flex gap-1.5" role="group" aria-label="Frecuencia del recordatorio">
              {WEEKS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWeeks(w)}
                  aria-pressed={w === weeks}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                    w === weeks
                      ? 'border-sport-green bg-sport-green text-ink'
                      : 'border-sport-border bg-white hover:border-sport-green'
                  }`}
                >
                  {w} sem
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={save}
            className="flex items-center gap-1.5 rounded-full border border-sport-green px-4 py-2 text-xs font-bold text-sport-greenText hover:bg-sport-green/10"
          >
            <RotateCcw size={13} /> Activar recordatorio
          </button>
        </div>
      )}
    </section>
  );
}
