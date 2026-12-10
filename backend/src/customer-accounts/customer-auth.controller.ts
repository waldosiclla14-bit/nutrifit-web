import {
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { readJsonBody } from '../common/decorators/raw-body.decorator';
import { CustomerAuthService } from './customer-auth.service';
import { ReferralService } from './referral.service';
import { CustomerAuthGuard } from './customer-auth.guard';
import {
  codeLimiter,
  loginLimiter,
  recoveryLimiter,
  registerLimiter,
  tokenLimiter,
} from './rate-limit';
import { normalizeEmail } from './config';

function clientIp(req: any): string {
  // Express ya aplica `trust proxy: 1`; tomar el X-Forwarded-For crudo permite
  // evadir los limiters rotando la cabecera.
  return String(req?.ip || 'unknown');
}

function assertAttempt(limiter: { check(key: string): void }, key: string) {
  try {
    limiter.check(key);
  } catch {
    throw new HttpException(
      'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.',
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}

@Controller('customer-auth')
export class CustomerAuthController {
  constructor(
    private auth: CustomerAuthService,
    private referrals: ReferralService,
  ) {}

  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async register(@Req() req: Request) {
    const body = await readJsonBody(req);
    assertAttempt(registerLimiter, `register:${clientIp(req)}`);
    return this.auth.register(body);
  }

  @Post('verify-email')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async verifyEmail(@Req() req: Request) {
    const body = await readJsonBody(req);
    assertAttempt(tokenLimiter, `verify:${clientIp(req)}`);
    return this.auth.verifyEmail(body?.token);
  }

  @Post('resend-verification')
  @Throttle({ default: { limit: 3, ttl: 300000 } })
  async resendVerification(@Req() req: Request) {
    const body = await readJsonBody(req);
    assertAttempt(recoveryLimiter, `resend:${normalizeEmail(body?.email)}:${clientIp(req)}`);
    return this.auth.resendVerification(body?.email);
  }

  @Post('login')
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  async login(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const body = await readJsonBody(req);
    const email = normalizeEmail(body?.email);
    assertAttempt(loginLimiter, `login:${email}:${clientIp(req)}`);
    const result = await this.auth.login(res, email, body?.password);
    loginLimiter.clear(`login:${email}:${clientIp(req)}`);
    return result;
  }

  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response) {
    return this.auth.logout(res);
  }

  @UseGuards(CustomerAuthGuard)
  @Post('me')
  async me(@Req() req: any) {
    return this.auth.me(req.user.id);
  }

  @Post('forgot-password')
  @Throttle({ default: { limit: 3, ttl: 300000 } })
  async forgotPassword(@Req() req: Request) {
    const body = await readJsonBody(req);
    assertAttempt(
      recoveryLimiter,
      `forgot:${normalizeEmail(body?.email)}:${clientIp(req)}`,
    );
    return this.auth.forgotPassword(body?.email);
  }

  @Post('reset-password')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async resetPassword(@Req() req: Request) {
    const body = await readJsonBody(req);
    assertAttempt(tokenLimiter, `reset:${clientIp(req)}`);
    return this.auth.resetPassword(body?.token, body?.password);
  }

  @UseGuards(CustomerAuthGuard)
  @Post('change-password')
  async changePassword(@Req() req: any) {
    const body = await readJsonBody(req);
    return this.auth.changePassword(req.user.id, body?.currentPassword, body?.newPassword);
  }

  /** Validación pública para el campo "código de referido" del checkout. */
  @Post('validate-code')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async validateCode(@Req() req: Request) {
    const body = await readJsonBody(req);
    assertAttempt(codeLimiter, `code:${clientIp(req)}`);
    return this.referrals.validateCode(body?.code);
  }

  @Get('session')
  @UseGuards(CustomerAuthGuard)
  async session(@Req() req: any) {
    return this.auth.me(req.user.id);
  }
}
