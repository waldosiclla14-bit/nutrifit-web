import { Module } from '@nestjs/common';
import { RolesGuard } from '../auth/roles.guard';
import { CustomerAccountsModule } from '../customer-accounts/customer-accounts.module';
import { RewardsController } from './rewards.controller';
import { RewardsService } from './rewards.service';

@Module({
  imports: [CustomerAccountsModule],
  controllers: [RewardsController],
  providers: [RewardsService, RolesGuard],
  exports: [RewardsService],
})
export class RewardsModule {}
