import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type CreateReviewBody = {
  productSlug: string;
  name: string;
  rating: number;
  text: string;
  verified?: boolean;
};

function stripHtml(input: string): string {
  return input.replace(/<[^>]*>/g, '').replace(/[<>"'&]/g, '').trim();
}

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async findByProductSlug(productSlug: string) {
    if (!productSlug) throw new BadRequestException('productSlug es obligatorio');

    return this.prisma.review.findMany({
      where: { productSlug },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Reseñas recientes de todo el catálogo + promedio real.
   * Se usa en la página pública /opiniones. El promedio sale de la DB, nunca
   * del rating hardcodeado del seed: así el schema.org no inventa estrellas.
   */
  async findRecent(limit = 12) {
    const safeLimit = Math.min(Math.max(Math.trunc(Number(limit)) || 12, 1), 50);
    const [reviews, aggregate] = await Promise.all([
      this.prisma.review.findMany({
        orderBy: { createdAt: 'desc' },
        take: safeLimit,
      }),
      this.prisma.review.aggregate({
        _avg: { rating: true },
        _count: { rating: true },
      }),
    ]);

    return {
      reviews,
      count: aggregate._count.rating,
      average: aggregate._avg.rating === null ? null : Math.round(aggregate._avg.rating * 10) / 10,
    };
  }

  async create(body: CreateReviewBody) {
    const productSlug = body.productSlug?.trim();
    if (!productSlug) throw new BadRequestException('productSlug es obligatorio');

    const name = stripHtml(body.name || '');
    if (!name || name.length < 2) throw new BadRequestException('Nombre inválido');

    const text = stripHtml(body.text || '');
    if (!text || text.length < 5) throw new BadRequestException('La reseña debe tener al menos 5 caracteres');

    const rating = Math.round(Number(body.rating) || 0);
    if (rating < 1 || rating > 5) throw new BadRequestException('El rating debe ser entre 1 y 5');

    return this.prisma.review.create({
      data: {
        productSlug: stripHtml(productSlug),
        name,
        rating,
        text,
        // Never trust client-provided verified flag (fake "verified purchase" badges)
        verified: false,
      },
    });
  }
}
