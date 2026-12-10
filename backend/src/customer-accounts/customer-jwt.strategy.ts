import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { CustomerAccountStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export const CUSTOMER_JWT_AUDIENCE = 'nutrifit-customer';
export const CUSTOMER_SESSION_COOKIE = 'nf_customer_token';

function cookieExtractor(req: any): string | null {
  try {
    const header: string = req?.headers?.cookie || '';
    const m = header.match(/(?:^|;\s*)nf_customer_token=([^;]*)/);
    if (m?.[1]) return decodeURIComponent(m[1]);
    const auth: string = req?.headers?.authorization || '';
    const b = auth.match(/^Bearer\s+(.+)$/i);
    return b?.[1] ?? null;
  } catch {
    return null;
  }
}

/** Estrategia separada del staff: aud/iss y `type=CUSTOMER` son obligatorios. */
@Injectable()
export class CustomerJwtStrategy extends PassportStrategy(Strategy, 'customer-jwt') {
  constructor(private prisma: PrismaService, config: ConfigService) {
    const secret = config.get<string>('JWT_SECRET');
    if (!secret) throw new Error('JWT_SECRET es obligatorio');
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor]),
      secretOrKey: secret,
      audience: CUSTOMER_JWT_AUDIENCE,
      issuer: 'nutrifit-api',
    });
  }

  async validate(payload: { sub: string; type?: string; ver?: number }) {
    if (payload?.type !== 'CUSTOMER') throw new UnauthorizedException();
    const account = await this.prisma.customerAccount.findUnique({
      where: { id: payload.sub },
    });
    if (
      !account ||
      account.status !== CustomerAccountStatus.ACTIVE ||
      !account.emailVerifiedAt ||
      account.tokenVersion !== payload.ver
    ) {
      throw new UnauthorizedException();
    }
    return {
      id: account.id,
      email: account.email,
      name: account.name,
      tokenVersion: account.tokenVersion,
    };
  }
}
