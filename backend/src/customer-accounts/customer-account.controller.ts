import { Controller, Post, Req, UseGuards } from '@nestjs/common';
import { readJsonBody } from '../common/decorators/raw-body.decorator';
import { CustomerAuthGuard } from './customer-auth.guard';
import { CustomerAuthService } from './customer-auth.service';
import { BalanceService } from './balance.service';
import { ReferralService } from './referral.service';

@Controller('customer-account')
@UseGuards(CustomerAuthGuard)
export class CustomerAccountController {
  constructor(
    private auth: CustomerAuthService,
    private balance: BalanceService,
    private referrals: ReferralService,
  ) {}

  @Post('me')
  me(@Req() req: any) {
    return this.auth.me(req.user.id);
  }

  @Post('profile')
  async updateProfile(@Req() req: any) {
    return this.auth.updateProfile(req.user.id, await readJsonBody(req));
  }

  @Post('balance')
  async balanceOf(@Req() req: any) {
    return { balance: await this.balance.getBalance(req.user.id) };
  }

  @Post('movements')
  async movements(@Req() req: any) {
    const body = await readJsonBody(req).catch(() => ({}));
    return { movements: await this.balance.getMovements(req.user.id, body?.limit ?? 50) };
  }

  @Post('orders')
  async orders(@Req() req: any) {
    const body = await readJsonBody(req).catch(() => ({}));
    return this.auth.listOrders(req.user.id, body?.limit ?? 20);
  }

  @Post('referrals')
  async referralSummary(@Req() req: any) {
    const account = await this.auth.me(req.user.id);
    return {
      referralCode: account.user.referralCode,
      ...(await this.referrals.listForReferrer(req.user.id)),
    };
  }
}
