'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { cx } from '@/lib/utils';

export default function ProductGallery({
  images,
  active,
  onChange,
  alt,
  discount,
}: {
  images: string[];
  active: string;
  onChange: (src: string) => void;
  alt: string;
  discount?: number;
}) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const gallery = images.length > 0 ? images : [active];

  // Autoplay solo si el usuario no lo pausó (WCAG 2.2.2).
  useEffect(() => {
    if (!open || !playing || gallery.length < 2) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % gallery.length),
      2600,
    );
    return () => window.clearInterval(id);
  }, [open, playing, gallery.length]);

  // Bloquea el scroll del fondo, enfoca el cierre y lo restaura al salir.
  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      restoreRef.current?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % gallery.length);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + gallery.length) % gallery.length);
      if (e.key === 'Tab') {
        const nodes = dialogRef.current?.querySelectorAll<HTMLElement>('button');
        if (!nodes || nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, gallery.length]);

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-sport-border bg-sport-surface">
        <Image
          src={active}
          alt={alt}
          fill
          priority
          loading="eager"
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-contain p-8"
        />
        {discount && (
          <span className="absolute left-4 top-4 rounded-full bg-sport-green px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-ink">
            -{discount}%
          </span>
        )}
        {gallery.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setIndex(Math.max(0, gallery.indexOf(active)));
              setPlaying(true);
              setOpen(true);
            }}
            className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-2 text-xs font-bold text-ink shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sport-green"
          >
            <Play size={13} className="fill-sport-greenText text-sport-greenText" />
            Ver en acción
          </button>
        )}
      </div>

      {gallery.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Fotos del producto">
          {gallery.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => onChange(src)}
              aria-label={`Ver foto ${i + 1} de ${gallery.length}`}
              aria-pressed={src === active}
              className={cx(
                'relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-sport-surface transition-all',
                src === active ? 'border-sport-green' : 'border-sport-border hover:border-sport-green/60',
              )}
            >
              <Image src={src} alt="" fill sizes="64px" className="object-contain p-1" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div
          ref={dialogRef}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Galería del producto"
          onClick={() => setOpen(false)}
        >
          {/* Los controles detienen la propagación para no cerrar el lightbox. */}
          <div className="contents" onClick={(e) => e.stopPropagation()}>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar galería"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X size={20} />
            </button>

            <div className="relative h-[70vh] w-full max-w-3xl">
              <Image
                key={gallery[index]}
                src={gallery[index]}
                alt={`${alt} — vista ${index + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-contain"
              />
            </div>

            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + gallery.length) % gallery.length)}
              aria-label="Foto anterior"
              className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 sm:left-6"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % gallery.length)}
              aria-label="Foto siguiente"
              className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 sm:right-6"
            >
              <ChevronRight size={22} />
            </button>

            <div className="absolute bottom-5 flex items-center gap-2">
              {gallery.length > 1 && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pausar presentación' : 'Reanudar presentación'}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
                >
                  {playing ? <Pause size={14} /> : <Play size={14} />}
                </button>
              )}
              <p className="rounded-full bg-black/50 px-3 py-1 text-xs font-bold text-white">
                {index + 1} / {gallery.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
