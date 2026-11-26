'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Image from 'next/image';
import { Camera, Star, X } from 'lucide-react';
import type { UserReview } from '@/types';
import { getProductReviews, saveReview } from '@/lib/reviews';
import { formatDate } from '@/lib/utils';
import Stars from '@/components/ui/Stars';

// Las fotos se guardan aparte en el dispositivo: el backend de reseñas aún no
// tiene campo de multimedia. Así el bloque es funcional en local sin migración.
const photosKey = (slug: string) => `nutrifit:review-photos:${slug}`;
type PhotoMap = Record<string, string[]>;

function loadPhotos(slug: string): PhotoMap {
  try {
    const raw = window.localStorage.getItem(photosKey(slug));
    return raw ? (JSON.parse(raw) as PhotoMap) : {};
  } catch {
    return {};
  }
}

async function shrinkPhoto(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer la foto'));
    reader.readAsDataURL(file);
  });
  const img = new window.Image();
  img.src = dataUrl;
  await img.decode();
  const scale = Math.min(1, 640 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.75);
}

export default function ProductReviews({
  productSlug,
  initialRating,
  reviewCount,
}: {
  productSlug: string;
  initialRating: number;
  reviewCount: number;
}) {
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [photos, setPhotos] = useState<PhotoMap>({});
  const [newPhoto, setNewPhoto] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getProductReviews(productSlug).then((r) => {
      if (active) {
        const stored = loadPhotos(productSlug);
        setPhotos(stored);
        setReviews(r.map((review) => ({ ...review, photos: stored[review.id] })));
        setLoaded(true);
      }
    });
    return () => { active = false; };
  }, [productSlug]);

  // Promedio ponderado: las reseñas del backend se suman al rating histórico
  // del producto; antes se promediaban solas y contradecían el 4.9 de arriba.
  const totalCount = reviewCount + reviews.length;
  const average =
    totalCount > 0
      ? (initialRating * reviewCount +
          reviews.reduce((acc, r) => acc + r.rating, 0)) /
        totalCount
      : initialRating;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) {
      setError('Completa tu nombre y tu reseña.');
      return;
    }
    if (text.trim().length < 5) {
      setError('Escribe al menos 5 caracteres.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      // El cliente no puede marcar su propia reseña como verificada: eso lo
      // decide la tienda al comprobar el pedido.
      const review = await saveReview(productSlug, name, rating, text.trim(), false);
      const updated = newPhoto ? { ...review, photos: [newPhoto] } : review;
      if (newPhoto) {
        const next = { ...loadPhotos(productSlug), [review.id]: [newPhoto] };
        setPhotos(next);
        try {
          window.localStorage.setItem(photosKey(productSlug), JSON.stringify(next));
        } catch {
          // almacenamiento sin espacio: la foto sigue visible en esta sesión
        }
      }
      setReviews((prev) => [updated, ...prev]);
      setDone(true);
      setName('');
      setRating(5);
      setText('');
      setNewPhoto(null);
    } catch (err: any) {
      setError(err?.message || 'Error al guardar la reseña.');
    } finally {
      setSubmitting(false);
    }
  };

  const pickPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      setNewPhoto(await shrinkPhoto(file));
    } catch {
      setError('No se pudo adjuntar la foto. Intenta con otra imagen.');
    }
  };

  return (
    <section className="mt-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-xl uppercase tracking-wide">Reseñas de clientes</h2>
        <div className="flex items-center gap-2 text-sm">
          <Stars rating={average} size={16} />
          <span className="font-bold">{average.toFixed(1)}</span>
          <span className="text-gray-500">({totalCount} reseñas)</span>
        </div>
      </div>

      {reviews.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <article key={r.id} className="rounded-3xl border border-sport-border bg-sport-card p-5">
              <div className="flex items-center justify-between">
                <Stars rating={r.rating} size={14} />
                <span className="text-[11px] text-gray-500">{formatDate(r.createdAt)}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed">&ldquo;{r.text}&rdquo;</p>
              {r.photos && r.photos.length > 0 && (
                <div className="mt-3 flex gap-2">
                  {r.photos.map((src, i) => (
                    <div
                      key={`${r.id}-${i}`}
                      className="relative h-16 w-16 overflow-hidden rounded-xl border border-sport-border bg-sport-surface"
                    >
                      <Image
                        src={src}
                        alt={`Foto de la reseña de ${r.name}`}
                        fill
                        unoptimized
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-3 text-xs font-bold uppercase tracking-wide text-gray-500">
                — {r.name}
              </p>
              {r.verified && (
                <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  ✓ Compra verificada
                </p>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="mb-5 rounded-2xl border border-sport-border bg-sport-surface px-5 py-4 text-sm text-gray-500">
          Aún no hay reseñas de clientes para este producto. ¡Sé el primero en opinar!
        </p>
      )}

      <div className="mt-6 rounded-3xl border border-sport-border bg-sport-surface p-6">
        <h3 className="font-display text-lg uppercase tracking-wide">Cuéntanos tu experiencia</h3>
        {done && (
          <p className="mt-2 rounded-xl border border-sport-green/30 bg-sport-green/10 px-4 py-2.5 text-sm font-semibold text-sport-orangeText">
            ¡Gracias por tu reseña! Ya quedó publicada.
          </p>
        )}
        <form onSubmit={submit} className="mt-4 space-y-3">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} de 5 estrellas`}
                className="p-0.5"
              >
                <Star
                  size={22}
                  className={
                    n <= rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'fill-soft2 text-soft2'
                  }
                />
              </button>
            ))}
          </div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tu nombre"
            aria-label="Tu nombre"
            className="input"
          />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="¿Cómo te fue con este producto?"
            aria-label="Tu reseña"
            rows={3}
            className="input resize-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            {newPhoto ? (
              <div className="relative h-16 w-16 overflow-hidden rounded-xl border border-sport-border">
                <Image
                  src={newPhoto}
                  alt="Foto que adjuntarás a tu reseña"
                  fill
                  unoptimized
                  sizes="64px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => setNewPhoto(null)}
                  aria-label="Quitar foto"
                  className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center rounded-bl-lg bg-white/90 text-gray-800"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center gap-2 rounded-full border border-sport-border px-4 py-2 text-xs font-bold text-gray-600 hover:border-sport-green">
                <Camera size={14} /> Adjuntar foto (opcional)
                <input
                  type="file"
                  accept="image/*"
                  onChange={pickPhoto}
                  className="sr-only"
                  aria-label="Adjuntar foto a la reseña"
                />
              </label>
            )}
          </div>
          {error && <p className="text-xs font-semibold text-red-500">{error}</p>}
          <p className="text-xs leading-relaxed text-gray-600">
            Las reseñas se publican como opiniones de clientes. El sello «compra verificada» solo
            lo asigna la tienda cuando puede comprobar el pedido.
          </p>
          <button type="submit" disabled={submitting} className="btn-accent">
            <Star size={16} /> {submitting ? 'Publicando…' : 'Publicar reseña'}
          </button>
        </form>
      </div>
    </section>
  );
}
