import { Controller, Get, Post, Patch, Delete, Param, Query, UseGuards, Request, HttpException } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { readJsonBody } from '../common/decorators/raw-body.decorator';
import { OrdersService } from './orders.service';
import { CustomerAuthService } from '../customer-accounts/customer-auth.service';

@Controller('orders')
export class OrdersController {
  constructor(
    private ordersService: OrdersService,
    private customerAuth: CustomerAuthService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  findAll(@Query() query: any) {
    return this.ordersService.findAll(query);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  getStats() {
    return this.ordersService.getStats();
  }

  @Get('reports')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  getReports(@Query() query: any) {
    return this.ordersService.getReports(query);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  delete(@Param('id') id: string) {
    return this.ordersService.deleteOrder(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async create(@Request() req: any) {
    return this.ordersService.create({ ...(await readJsonBody(req)), createdById: req.user?.id });
  }

  @Post('public')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async createPublicOrder(@Request() req: any) {
    const body = await readJsonBody(req);
    if (!body.customerPhone) {
      throw new HttpException('Se requiere customerPhone para pedidos públicos', 400);
    }
    // Sesión de cliente opcional: se resuelve desde la cookie HttpOnly.
    // Un body con customerAccountId inventado se ignora en pedidos públicos.
    const account = await this.customerAuth.resolveOptionalAccount(req);
    return this.ordersService.create({
      ...body,
      createdById: null,
      customerAccountId: account?.id ?? null,
    });
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  async updateStatus(@Param('id') id: string, @Request() req: any) {
    const body = await readJsonBody(req);
    return this.ordersService.updateStatus(id, body.status as any, req.user?.id);
  }

  @Patch(':id/payment')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  async confirmPayment(@Param('id') id: string, @Request() req: any) {
    const body = await readJsonBody(req);
    return this.ordersService.confirmPayment(id, body, req.user?.id);
  }

  @Patch(':id/payment-method')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  async updatePaymentMethod(@Param('id') id: string, @Request() req: any) {
    const body = await readJsonBody(req);
    return this.ordersService.updatePaymentMethod(id, body, req.user?.id);
  }

  @Patch(':id/return')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async returnOrder(@Param('id') id: string, @Request() req: any) {
    const body = await readJsonBody(req).catch(() => ({}));
    return this.ordersService.returnOrder(id, body, req.user?.id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  async updateOrder(@Param('id') id: string, @Request() req: any) {
    const body = await readJsonBody(req);
    return this.ordersService.updateOrder(id, body, req.user?.id);
  }
}
