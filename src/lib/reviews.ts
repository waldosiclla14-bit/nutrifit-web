import type { UserReview } from '@/types';

// Mismo-origen vía el rewrite `/erp` → `${API_BASE}/api` (next.config.mjs).
// Antes se llamaba directo a Render y el navegador bloqueaba GET y POST por
// CORS en local, así que la ficha nunca mostraba reseñas ni permitía enviar.
const REVIEWS_URL = '/erp/reviews';

export async function getProductReviews(productSlug: string): Promise<UserReview[]> {
  try {
    const res = await fetch(`${REVIEWS_URL}/product/${productSlug}`);
    if (!res.ok) return [];
    const data = await res.json();
    return (data || []).map((r: any) => ({
      id: r.id,
      productSlug: r.productSlug,
      name: r.name,
      rating: r.rating,
      text: r.text,
      createdAt: new Date(r.createdAt).getTime(),
      verified: r.verified,
    }));
  } catch {
    return [];
  }
}

export async function saveReview(
  productSlug: string,
  name: string,
  rating: number,
  text: string,
  verified?: boolean,
): Promise<UserReview> {
  let res: Response;
  try {
    res = await fetch(REVIEWS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productSlug, name: name.trim(), rating, text: text.trim(), verified: !!verified }),
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor');
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Error al guardar la reseña');
  }
  const r = await res.json();
  return {
    id: r.id,
    productSlug: r.productSlug,
    name: r.name,
    rating: r.rating,
    text: r.text,
    createdAt: new Date(r.createdAt).getTime(),
    verified: r.verified,
  };
}
