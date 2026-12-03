import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { ContentService } from './content.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('content')
@Controller('content')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ContentController {
  constructor(private contentService: ContentService) {}

  // ── Ingredientes ──────────────────────────────────────────

  @Get('ingredients')
  @Roles(Role.ADMIN, Role.SELLER, Role.EDITOR)
  @ApiOperation({ summary: 'Listar ingredientes (borradores y publicados)' })
  async listIngredients(
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('take') take?: string,
    @Query('skip') skip?: string,
  ) {
    return this.contentService.findIngredients({
      status: status as any,
      search,
      take: take ? parseInt(take, 10) : undefined,
      skip: skip ? parseInt(skip, 10) : undefined,
    });
  }

  @Get('ingredients/:id')
  @Roles(Role.ADMIN, Role.SELLER, Role.EDITOR)
  @ApiOperation({ summary: 'Obtener ingrediente por ID' })
  async getIngredient(@Param('id') id: string) {
    return this.contentService.findIngredientById(id);
  }

  @Post('ingredients')
  @Roles(Role.ADMIN, Role.EDITOR)
  @ApiOperation({ summary: 'Crear borrador de ingrediente' })
  async createIngredient(@Body() body: any, @Request() req: any) {
    return this.contentService.createIngredient(body, req.user.id);
  }

  @Patch('ingredients/:id')
  @Roles(Role.ADMIN, Role.EDITOR)
  @ApiOperation({ summary: 'Actualizar ingrediente (crea versión)' })
  async updateIngredient(
    @Param('id') id: string,
    @Body() body: any,
    @Request() req: any,
  ) {
    return this.contentService.updateIngredient(id, body, req.user.id);
  }

  @Post('ingredients/:id/publish')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Publicar ingrediente (solo admin)' })
  async publishIngredient(
    @Param('id') id: string,
    @Request() req: any,
  ) {
    return this.contentService.publishIngredient(id, req.user.id, req.user.role);
  }

  // ── Artículos ─────────────────────────────────────────────

  @Get('articles')
  @Roles(Role.ADMIN, Role.SELLER, Role.EDITOR)
  @ApiOperation({ summary: 'Listar artículos' })
  async listArticles(
    @Query('status') status?: string,
    @Query('kind') kind?: string,
    @Query('take') take?: string,
    @Query('skip') skip?: string,
  ) {
    return this.contentService.findArticles({
      status: status as any,
      kind,
      take: take ? parseInt(take, 10) : undefined,
      skip: skip ? parseInt(skip, 10) : undefined,
    });
  }

  @Get('articles/:id')
  @Roles(Role.ADMIN, Role.SELLER, Role.EDITOR)
  @ApiOperation({ summary: 'Obtener artículo por ID' })
  async getArticle(@Param('id') id: string) {
    return this.contentService.findArticleById(id);
  }

  @Post('articles')
  @Roles(Role.ADMIN, Role.EDITOR)
  @ApiOperation({ summary: 'Crear borrador de artículo' })
  async createArticle(@Body() body: any, @Request() req: any) {
    return this.contentService.createArticle(body, req.user.id);
  }

  // ── Recetas ───────────────────────────────────────────────

  @Get('recipes')
  @Roles(Role.ADMIN, Role.SELLER, Role.EDITOR)
  @ApiOperation({ summary: 'Listar recetas' })
  async listRecipes(
    @Query('status') status?: string,
    @Query('categoryId') categoryId?: string,
    @Query('take') take?: string,
    @Query('skip') skip?: string,
  ) {
    return this.contentService.findRecipes({
      status: status as any,
      categoryId,
      take: take ? parseInt(take, 10) : undefined,
      skip: skip ? parseInt(skip, 10) : undefined,
    });
  }

  @Get('recipes/:id')
  @Roles(Role.ADMIN, Role.SELLER, Role.EDITOR)
  @ApiOperation({ summary: 'Obtener receta por ID' })
  async getRecipe(@Param('id') id: string) {
    return this.contentService.findRecipeById(id);
  }

  @Post('recipes')
  @Roles(Role.ADMIN, Role.EDITOR)
  @ApiOperation({ summary: 'Crear borrador de receta' })
  async createRecipe(@Body() body: any, @Request() req: any) {
    return this.contentService.createRecipe(body, req.user.id);
  }
}
