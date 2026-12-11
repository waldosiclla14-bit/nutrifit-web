import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { RewardsService } from './rewards.service';

@Controller('rewards')
export class RewardsController {
  constructor(private rewards: RewardsService) {}

  /** Revisión/admin: liquidar manualmente un pedido pagado y entregado. */
  @Post('orders/:id/settle')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  settle(@Param('id') id: string, @Req() req: any) {
    return this.rewards.settleOrder(id, req.user?.id);
  }

  @Get('orders/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  status(@Param('id') id: string) {
    return this.rewards.orderRewardStatus(id);
  }

  @Get('orders')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SELLER)
  list(@Query() query: any) {
    return this.rewards.listOrders(query);
  }
}
