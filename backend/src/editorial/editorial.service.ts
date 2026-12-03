import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  ContentStatus,
  EditorialRole,
  Prisma,
} from '@prisma/client';

@Injectable()
export class EditorialService {
  constructor(private prisma: PrismaService) {}

  async requestReview(data: {
    entityType: string;
    entityId: string;
    version: number;
    reviewerId: string;
    reviewerRole: EditorialRole;
  }) {
    // Validar que el revisor no sea el autor (regla: editor no aprueba lo propio)
    const entity = await this.getEntity(data.entityType, data.entityId);
    const authorId =
      data.entityType === 'article' ? (entity as any).authorId : undefined;
    if (authorId && authorId === data.reviewerId) {
      throw new ForbiddenException(
        'Un revisor no puede revisar su propio contenido',
      );
    }

    return this.prisma.contentReview.create({
      data: {
        entityType: data.entityType,
        entityId: data.entityId,
        version: data.version,
        reviewerId: data.reviewerId,
        reviewerRole: data.reviewerRole,
        decision: 'changes_requested', // estado inicial pendiente
      },
    });
  }

  async submitReviewDecision(data: {
    reviewId: string;
    decision: 'approved' | 'changes_requested' | 'rejected';
    notes?: string;
    targetStatus?: ContentStatus;
    reviewerId: string;
  }) {
    const review = await this.prisma.contentReview.findUnique({
      where: { id: data.reviewId },
    });
    if (!review) throw new NotFoundException('Revisión no encontrada');

    // Actualizar la revisión
    const updated = await this.prisma.contentReview.update({
      where: { id: data.reviewId },
      data: {
        decision: data.decision,
        notes: data.notes,
      },
    });

    // Si se aprobó, avanzar el estado del contenido en una transacción
    if (data.decision === 'approved' && data.targetStatus) {
      await this.prisma.$transaction(async (prisma) => {
        await prisma.contentVersion.updateMany({
          where: {
            entityType: review.entityType,
            entityId: review.entityId,
            version: review.version,
          },
          data: { status: data.targetStatus },
        });
        await this.updateEntityStatus(
          prisma,
          review.entityType,
          review.entityId,
          data.targetStatus,
        );
      });
    }

    return updated;
  }

  async getReviewHistory(entityType: string, entityId: string) {
    return this.prisma.contentReview.findMany({
      where: { entityType, entityId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getVersions(entityType: string, entityId: string) {
    return this.prisma.contentVersion.findMany({
      where: { entityType, entityId },
      orderBy: [{ version: 'desc' }],
    });
  }

  async restoreVersion(
    entityType: string,
    entityId: string,
    version: number,
    userId: string,
  ) {
    const versionRecord = await this.prisma.contentVersion.findFirst({
      where: { entityType, entityId, version },
    });
    if (!versionRecord) throw new NotFoundException('Versión no encontrada');

    // Restaurar el snapshot a la entidad
    switch (entityType) {
      case 'ingredient':
        await this.prisma.ingredient.update({
          where: { id: entityId },
          data: versionRecord.snapshot as any,
        });
        break;
      case 'article':
        await this.prisma.knowledgeArticle.update({
          where: { id: entityId },
          data: versionRecord.snapshot as any,
        });
        break;
      case 'recipe':
        await this.prisma.recipe.update({
          where: { id: entityId },
          data: versionRecord.snapshot as any,
        });
        break;
      default:
        throw new BadRequestException('Tipo de entidad no soportado');
    }

    // Crear nueva versión de la restauración
    await this.prisma.contentVersion.create({
      data: {
        entityType,
        entityId,
        version: await this.nextVersion(entityType, entityId),
        status: versionRecord.status,
        snapshot: versionRecord.snapshot,
        createdBy: userId,
        changeNote: `Restauración de versión ${version}`,
      },
    });

    return { restored: true, version };
  }

  private async getEntity(entityType: string, entityId: string) {
    switch (entityType) {
      case 'ingredient':
        return this.prisma.ingredient.findUnique({ where: { id: entityId } });
      case 'article':
        return this.prisma.knowledgeArticle.findUnique({ where: { id: entityId } });
      case 'recipe':
        return this.prisma.recipe.findUnique({ where: { id: entityId } });
      default:
        throw new BadRequestException('Tipo de entidad no soportado');
    }
  }

  private async updateEntityStatus(
    prisma: Prisma.TransactionClient,
    entityType: string,
    entityId: string,
    status: ContentStatus,
  ) {
    switch (entityType) {
      case 'ingredient':
        return prisma.ingredient.update({
          where: { id: entityId },
          data: { status, updatedAt: new Date() },
        });
      case 'article':
        return prisma.knowledgeArticle.update({
          where: { id: entityId },
          data: { status, updatedAt: new Date() },
        });
      case 'recipe':
        return prisma.recipe.update({
          where: { id: entityId },
          data: { status, updatedAt: new Date() },
        });
      default:
        throw new BadRequestException('Tipo de entidad no soportado');
    }
  }

  private async nextVersion(entityType: string, entityId: string): Promise<number> {
    const last = await this.prisma.contentVersion.findFirst({
      where: { entityType, entityId },
      orderBy: { version: 'desc' },
    });
    return (last?.version ?? 0) + 1;
  }
}
