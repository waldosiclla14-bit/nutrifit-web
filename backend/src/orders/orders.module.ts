import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { RolesGuard } from '../auth/roles.guard';
import { CouponsModule } from '../coupons/coupons.module';
import { RemindersModule } from '../reminders/reminders.module';
import { CustomerAccountsModule } from '../customer-accounts/customer-accounts.module';
import { RewardsModule } from '../rewards/rewards.module';

@Module({
  imports: [CouponsModule, RemindersModule, CustomerAccountsModule, RewardsModule],
  controllers: [OrdersController],
  providers: [OrdersService, RolesGuard],
})
export class OrdersModule {}
