import { Controller, Get, Post, Body, Param, Query, Patch, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { PurchasesService } from './purchases.service';
import { OCRService } from '../ocr/ocr.service';
import { readJsonBody } from '../common/decorators/raw-body.decorator';
import { Request } from 'express';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SELLER)
@Controller('admin/purchases')
export class PurchasesController {
  constructor(
    private purchasesService: PurchasesService,
    private ocrService: OCRService,
  ) {}

  @Get()
  async findAll(@Query() query: any) {
    return this.purchasesService.findAll(query);
  }

  @Get('stats')
  async getStats() {
    return this.purchasesService.getStats();
  }

  @Get('suppliers')
  async getSuppliers() {
    return this.purchasesService.getSuppliers();
  }

  @Get('check-duplicate')
  async checkDuplicate(
    @Query('supplierId') supplierId: string,
    @Query('documentNumber') documentNumber: string,
    @Query('total') total: string,
  ) {
    const duplicate = await this.purchasesService.checkDuplicate(supplierId, documentNumber, parseInt(total, 10));
    return { duplicate: !!duplicate, existing: duplicate };
  }

  @Get('options')
  async getOptions() {
    return this.purchasesService.getSuppliers();
  }

  // Las rutas estáticas deben declararse antes de `@Get(':id')`: Nest resuelve
  // por orden de declaración y, si no, `alerts`/`reports` se interpretan como ids.
  @Get('alerts')
  async getAlerts() {
    return this.purchasesService.getAlerts();
  }

  @Get('reports')
  async getReports(@Query() query: any) {
    return this.purchasesService.getReports(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.purchasesService.findOne(id);
  }

  @Get(':id/documents')
  async getDocuments(@Param('id') id: string) {
    return this.purchasesService.getDocuments(id);
  }

  @Get(':id/documents/:docId')
  async getDocumentData(@Param('id') id: string, @Param('docId') docId: string) {
    return this.purchasesService.getDocumentData(id, docId);
  }

  @Get(':id/cost-history')
  async getCostHistory(@Param('id') id: string, @Query('variantId') variantId?: string) {
    return this.purchasesService.getCostHistory(id, variantId);
  }

  @Post()
  async create(@Req() req: Request) {
    const body = await readJsonBody(req);
    return this.purchasesService.create(body);
  }

  @Post(':id/documents')
  async addDocument(@Param('id') id: string, @Req() req: Request) {
    const body = await readJsonBody(req);
    return this.purchasesService.addDocument(id, body);
  }

  @Post(':id/confirm')
  async confirm(@Param('id') id: string, @Req() req: any) {
    return this.purchasesService.confirm(id, req.user?.id);
  }

  @Post(':id/cancel')
  async cancel(@Param('id') id: string) {
    return this.purchasesService.cancel(id);
  }

  @Post(':id/receipt')
  async createReceipt(@Param('id') id: string, @Req() req: any) {
    const body = await readJsonBody(req);
    return this.purchasesService.createReceipt(id, body, req.user?.id);
  }

  @Post(':id/ocr')
  async processOCR(@Param('id') id: string) {
    return this.purchasesService.processOCR(id, this.ocrService);
  }

  @Post('match-products')
  async matchProducts(@Req() req: Request) {
    const body = await readJsonBody(req);
    return this.purchasesService.matchProducts(body.products || []);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Req() req: Request) {
    const body = await readJsonBody(req);
    return this.purchasesService.update(id, body);
  }
}
