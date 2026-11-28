import { API_BASE } from '@/lib/api';
import type { UserReview } from '@/types';

/**
 * Reseñas reales para la página pública `/opiniones`.
 *
 * A diferencia de `src/lib/reviews.ts` (cliente, vía /erp), esto corre en el
 * servidor durante el build/ISR, así que necesita la URL absoluta de la API.
 * Si la API no responde, la página se construye igual con estado vacío: nunca
 * se inventan reseñas ni estrellas para rellenar.
 */
export type SiteReviews = {
  reviews: UserReview[];
  count: number;
  average: number | null;
};

const EMPTY: SiteReviews = { reviews: [], count: 0, average: null };

export async function getSiteReviews(limit = 12): Promise<SiteReviews> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    let res: Response;
    try {
      res = await fetch(`${API_BASE}/api/reviews?limit=${limit}`, {
        next: { revalidate: 3600 },
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }
    if (!res.ok) return EMPTY;
    const data = await res.json();
    const reviews: UserReview[] = (data?.reviews ?? []).map((r: any) => ({
      id: String(r.id),
      productSlug: String(r.productSlug ?? ''),
      name: String(r.name ?? ''),
      rating: Number(r.rating) || 0,
      text: String(r.text ?? ''),
      createdAt: new Date(r.createdAt).getTime(),
      verified: !!r.verified,
    }));
    return {
      reviews,
      count: Number(data?.count) || 0,
      average:
        data?.average === null || data?.average === undefined
          ? null
          : Number(data.average) || 0,
    };
  } catch {
    return EMPTY;
  }
}
