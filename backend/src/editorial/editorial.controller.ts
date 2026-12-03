import {
  Controller,
  Get,
  Post,
  Patch,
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
import { EditorialService } from './editorial.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ContentStatus } from '@prisma/client';

@ApiTags('editorial')
@Controller('editorial')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class EditorialController {
  constructor(private editorialService: EditorialService) {}

  @Post('reviews/request')
  @Roles(Role.ADMIN, Role.EDITOR, Role.SUPERADMIN)
  @ApiOperation({ summary: 'Solicitar revisión de contenido' })
  async requestReview(@Body() body: any, @Request() req: any) {
    return this.editorialService.requestReview({
      ...body,
      reviewerId: req.user.id,
    });
  }

  @Patch('reviews/:reviewId/decision')
  @Roles(Role.ADMIN, Role.SCIENTIFIC_REVIEWER, Role.COMPLIANCE_REVIEWER, Role.EDITOR)
  @ApiOperation({ summary: 'Emitir decisión de revisión' })
  async decision(
    @Param('reviewId') reviewId: string,
    @Body() body: { decision: string; notes?: string; targetStatus?: string },
    @Request() req: any,
  ) {
    return this.editorialService.submitReviewDecision({
      reviewId,
      reviewerId: req.user.id,
      decision: body.decision as any,
      notes: body.notes,
      targetStatus: body.targetStatus as ContentStatus,
    });
  }

  @Get('reviews/:entityType/:entityId')
  @Roles(Role.ADMIN, Role.SELLER, Role.EDITOR)
  @ApiOperation({ summary: 'Historial de revisiones de una entidad' })
  async getReviewHistory(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    return this.editorialService.getReviewHistory(entityType, entityId);
  }

  @Get('versions/:entityType/:entityId')
  @Roles(Role.ADMIN, Role.SELLER, Role.EDITOR)
  @ApiOperation({ summary: 'Versiones de una entidad' })
  async getVersions(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    return this.editorialService.getVersions(entityType, entityId);
  }

  @Post('versions/:entityType/:entityId/restore/:version')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Restaurar versión anterior' })
  async restoreVersion(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Param('version') version: string,
    @Request() req: any,
  ) {
    return this.editorialService.restoreVersion(
      entityType,
      entityId,
      parseInt(version, 10),
      req.user.id,
    );
  }
}
