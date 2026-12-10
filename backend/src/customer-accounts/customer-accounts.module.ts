import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { CustomerAuthController } from './customer-auth.controller';
import { CustomerAccountController } from './customer-account.controller';
import { CustomerAuthService } from './customer-auth.service';
import { CustomerJwtStrategy } from './customer-jwt.strategy';
import { CustomerAuthGuard } from './customer-auth.guard';
import { CustomerEmailService } from './email.service';
import { BalanceService } from './balance.service';
import { ReferralService } from './referral.service';

@Module({
  imports: [
    ConfigModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.get<string>('JWT_SECRET');
        if (!secret) throw new Error('JWT_SECRET es obligatorio');
        return {
          secret,
          signOptions: { expiresIn: (config.get<string>('CUSTOMER_JWT_EXPIRES_IN') || '30d') as any },
        };
      },
    }),
  ],
  controllers: [CustomerAuthController, CustomerAccountController],
  providers: [
    CustomerAuthService,
    CustomerJwtStrategy,
    CustomerAuthGuard,
    CustomerEmailService,
    BalanceService,
    ReferralService,
  ],
  exports: [CustomerAuthService, BalanceService, ReferralService],
})
export class CustomerAccountsModule {}
