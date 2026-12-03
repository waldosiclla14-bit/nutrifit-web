import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CustomersModule } from './customers/customers.module';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { CashRegisterModule } from './cash-register/cash-register.module';
import { AuditModule } from './audit/audit.module';
import { ConfigModule as AppConfigModule } from './config/config.module';
import { CouponsModule } from './coupons/coupons.module';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { RemindersModule } from './reminders/reminders.module';
import { ReviewsModule } from './reviews/reviews.module';
import { PingModule } from './ping/ping.module';
import { DeliveryModule } from './delivery/delivery.module';
import { PurchasesModule } from './purchases/purchases.module';
import { AiModule } from './ai/ai.module';
import { TodoistModule } from './todoist/todoist.module';
import { InventoryModule } from './inventory/inventory.module';
import { FinancesModule } from './finances/finances.module';
import { PushModule } from './push/push.module';
import { CourierModule } from './courier/courier.module';
import { LogisticsModule } from './logistics/logistics.module';
import { CustomerAccountsModule } from './customer-accounts/customer-accounts.module';
import { RewardsModule } from './rewards/rewards.module';
import { ContentModule } from './content/content.module';
import { EditorialModule } from './editorial/editorial.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 30 }]),
    PrismaModule,
    AuthModule,
    UsersModule,
    CustomersModule,
    CustomerAccountsModule,
    ProductsModule,
    OrdersModule,
    RewardsModule,
    CouponsModule,
    CashRegisterModule,
    AuditModule,
    AppConfigModule,
    HealthModule,
    RemindersModule,
    ReviewsModule,
    PingModule,
    TodoistModule,
    DeliveryModule,
    InventoryModule,
    PurchasesModule,
    FinancesModule,
    PushModule,
    CourierModule,
    LogisticsModule,
    AiModule,
    ContentModule,
    EditorialModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
