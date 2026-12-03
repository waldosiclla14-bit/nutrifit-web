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
import { AiUsageService } from '../ai/ai-usage.service';

export type ContentEntity = 'ingredient' | 'article' | 'recipe' | 'source';

@Injectable()
export class ContentService {
  constructor(
    private prisma: PrismaService,
    private aiUsage: AiUsageService,
  ) {}

  async findIngredients(filters: {
    status?: ContentStatus;
    search?: string;
    take?: number;
    skip?: number;
  }) {
    return this.prisma.ingredient.findMany({
      where: {
        status: filters.status,
        OR: filters.search
          ? [
              { commonName: { contains: filters.search, mode: 'insensitive' } },
              { scientificName: { contains: filters.search, mode: 'insensitive' } },
            ]
          : undefined,
      },
      take: filters.take ?? 20,
      skip: filters.skip ?? 0,
      orderBy: { updatedAt: 'desc' },
      include: {
        sources: { include: { source: true } },
        products: true,
      },
    });
  }

  async findIngredientById(id: string) {
    const ingredient = await this.prisma.ingredient.findUnique({
      where: { id },
      include: {
        sources: { include: { source: true } },
        safety: true,
        products: true,
      },
    });
    if (!ingredient) throw new NotFoundException('Ingrediente no encontrado');
    return ingredient;
  }

  async createIngredient(data: any, userId: string) {
    return this.prisma.ingredient.create({
      data: {
        ...data,
        status: ContentStatus.draft,
        updatedAt: new Date(),
      },
    });
  }

  async updateIngredient(id: string, data: any, userId: string) {
    const existing = await this.prisma.ingredient.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Ingrediente no encontrado');

    // Crear versión antes de actualizar
    await this.prisma.contentVersion.create({
      data: {
        entityType: 'ingredient',
        entityId: id,
        version: await this.nextVersion('ingredient', id),
        status: existing.status,
        snapshot: existing as any,
        createdBy: userId,
        changeNote: 'Actualización previa a edición',
      },
    });

    return this.prisma.ingredient.update({
      where: { id },
      data: { ...data, updatedAt: new Date() },
      include: { sources: { include: { source: true } } },
    });
  }

  async publishIngredient(id: string, userId: string, userRole: string) {
    const ingredient = await this.prisma.ingredient.findUnique({
      where: { id },
      include: { sources: true, safety: true },
    });
    if (!ingredient) throw new NotFoundException('Ingrediente no encontrado');

    if (ingredient.status !== ContentStatus.approved) {
      throw new BadRequestException(
        'Solo ingredientes aprobados pueden publicarse',
      );
    }

    // Validar que tenga fuentes
    if (!ingredient.sources || ingredient.sources.length === 0) {
      throw new BadRequestException(
        'El ingrediente debe tener al menos una fuente verificable',
      );
    }

    return this.prisma.ingredient.update({
      where: { id },
      data: {
        status: ContentStatus.published,
        publishedAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  async findArticles(filters: {
    status?: ContentStatus;
    kind?: string;
    take?: number;
    skip?: number;
  }) {
    return this.prisma.knowledgeArticle.findMany({
      where: {
        status: filters.status,
        kind: filters.kind,
      },
      take: filters.take ?? 20,
      skip: filters.skip ?? 0,
      orderBy: { updatedAt: 'desc' },
      include: {
        sources: { include: { source: true } },
        author: true,
      },
    });
  }

  async findArticleById(id: string) {
    const article = await this.prisma.knowledgeArticle.findUnique({
      where: { id },
      include: {
        sources: { include: { source: true } },
        author: true,
      },
    });
    if (!article) throw new NotFoundException('Artículo no encontrado');
    return article;
  }

  async createArticle(data: any, userId: string) {
    return this.prisma.knowledgeArticle.create({
      data: {
        ...data,
        status: ContentStatus.draft,
        updatedAt: new Date(),
      },
    });
  }

  async findRecipes(filters: {
    status?: ContentStatus;
    categoryId?: string;
    take?: number;
    skip?: number;
  }) {
    return this.prisma.recipe.findMany({
      where: {
        status: filters.status,
        categoryId: filters.categoryId,
      },
      take: filters.take ?? 20,
      skip: filters.skip ?? 0,
      orderBy: { updatedAt: 'desc' },
      include: {
        ingredients: { include: { foodIng: true } },
        steps: { orderBy: { order: 'asc' } },
        sources: { include: { source: true } },
      },
    });
  }

  async findRecipeById(id: string) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id },
      include: {
        ingredients: { include: { foodIng: true } },
        steps: { orderBy: { order: 'asc' } },
        sources: { include: { source: true } },
        products: true,
      },
    });
    if (!recipe) throw new NotFoundException('Receta no encontrada');
    return recipe;
  }

  async createRecipe(data: any, userId: string) {
    return this.prisma.recipe.create({
      data: {
        ...data,
        status: ContentStatus.draft,
        updatedAt: new Date(),
      },
    });
  }

  private async nextVersion(entityType: string, entityId: string): Promise<number> {
    const last = await this.prisma.contentVersion.findFirst({
      where: { entityType, entityId },
      orderBy: { version: 'desc' },
    });
    return (last?.version ?? 0) + 1;
  }
}
