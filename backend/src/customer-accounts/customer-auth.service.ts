import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'crypto';
import type { Response } from 'express';
import {
  AccountTokenType,
  CustomerAccountStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CUSTOMER_JWT_AUDIENCE,
  CUSTOMER_SESSION_COOKIE,
} from './customer-jwt.strategy';
import { BalanceService } from './balance.service';
import { ReferralService } from './referral.service';
import { CustomerEmailService } from './email.service';
import { normalizeEmail } from './config';
import * as bcrypt from 'bcryptjs';

const VERIFY_TTL_MINUTES = 72 * 60;
const RESET_TTL_MINUTES = 60;
const BCRYPT_ROUNDS = 10;

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function publicSiteUrl(): string {
  return (
    process.env.PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    'https://nutrifitsuplementos.cl'
  ).replace(/\/+$/, '');
}

@Injectable()
export class CustomerAuthService {
  private readonly logger = new Logger(CustomerAuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private balance: BalanceService,
    private referrals: ReferralService,
    private email: CustomerEmailService,
  ) {}

  // ── Registro y verificación ────────────────────────────────────────────

  async register(input: any) {
    const name = String(input?.name ?? '').trim();
    const email = normalizeEmail(input?.email);
    const password = String(input?.password ?? '');
    const phone = String(input?.phone ?? '').trim().slice(0, 30);
    const referralCode = String(input?.referralCode ?? '').trim();

    if (name.length < 2 || name.length > 80) {
      throw new BadRequestException('Ingresa tu nombre (entre 2 y 80 caracteres)');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
      throw new BadRequestException('Ingresa un correo válido');
    }
    if (password.length < 8 || password.length > 72) {
      throw new BadRequestException('La contraseña debe tener entre 8 y 72 caracteres');
    }

    // Un correo = una cuenta. Esto impide cuentas duplicadas para reclamar premios.
    const existing = await this.prisma.customerAccount.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException('Ya existe una cuenta con ese correo');
    }
    // Validar ANTES de crear la cuenta: un código inválido no debe dejar un
    // registro huérfano que luego impida reintentar con otro código.
    if (referralCode) {
      await this.referrals.validateCode(referralCode);
    }

    const code = await this.referrals.generateUniqueCode();
    let customerId: string | null = null;
    const crm = await this.prisma.customer.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      select: { id: true, customerAccounts: { select: { id: true } } },
    });
    if (crm && crm.customerAccounts.length === 0) {
      customerId = crm.id;
    } else if (!crm) {
      customerId = (
        await this.prisma.customer.create({
          data: { name, email, phone: phone || '' },
          select: { id: true },
        })
      ).id;
    }

    let accountId: string;
    try {
      accountId = (
        await this.prisma.customerAccount.create({
          data: {
            customerId,
            name,
            email,
            passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
            status: CustomerAccountStatus.PENDING_VERIFICATION,
            referralCode: code,
          },
          select: { id: true },
        })
      ).id;
    } catch (err: any) {
      if (err?.code === 'P2002') {
        throw new ConflictException('Ya existe una cuenta con ese correo');
      }
      throw err;
    }

    // Congelar atribución al crear la cuenta (nunca se puede cambiar después).
    if (referralCode) {
      await this.referrals.freezeForAccount({ referredAccountId: accountId, code: referralCode });
    }
    // Si el cliente compró antes como invitado con un código, se usa el primer
    // pedido con el mismo correo; también lo vincula para futuras recompensas.
    await this.referrals.linkGuestOrders(accountId, email).catch((err) => {
      // No exponer correo ni datos del token en logs: solo el motivo del fallo.
      this.logger.warn(`No se pudieron vincular pedidos invitados: ${err?.message}`);
    });

    let emailed: { delivered: boolean; devToken?: string } | null = null;
    try {
      emailed = await this.issueTokenAndSend(accountId, AccountTokenType.VERIFY_EMAIL, name, email);
    } catch {
      // La cuenta ya existe: no obligar a crear otra. El enlace se puede reenviar.
      throw new ServiceUnavailableException(
        'Tu cuenta fue creada, pero no pudimos enviar el correo. Solicita un nuevo enlace en /verificar-correo.',
      );
    }
    await this.audit('CUSTOMER_REGISTERED', accountId, null, { email, status: 'PENDING_VERIFICATION' }, accountId);

    return {
      ok: true,
      message: 'Revisa tu correo para activar tu cuenta y tus beneficios.',
      ...(emailed?.devToken ? { devVerificationToken: emailed.devToken } : {}),
    };
  }

  async resendVerification(email: string) {
    const account = await this.prisma.customerAccount.findUnique({
      where: { email: normalizeEmail(email) },
      select: { id: true, name: true, email: true, status: true, emailVerifiedAt: true },
    });
    // Respuesta genérica: no revela si el correo existe.
    if (!account || account.emailVerifiedAt) return { ok: true };
    await this.issueTokenAndSend(account.id, AccountTokenType.VERIFY_EMAIL, account.name, account.email);
    return { ok: true, message: 'Si la cuenta existe, enviamos un nuevo enlace.' };
  }

  async verifyEmail(rawToken: string) {
    const raw = String(rawToken ?? '').trim();
    if (!raw || raw.length > 200) throw new BadRequestException('Enlace inválido o vencido');
    const token = await this.prisma.accountToken.findUnique({
      where: { tokenHash: hashToken(raw) },
    });
    if (!token || token.type !== AccountTokenType.VERIFY_EMAIL) {
      throw new BadRequestException('Enlace inválido o vencido');
    }

    const loadAccount = () =>
      this.prisma.customerAccount.findUnique({
        where: { id: token.accountId },
        select: { emailVerifiedAt: true, status: true },
      });

    // Doble click / StrictMode: un token ya usado sobre una cuenta verificada
    // es éxito idempotente, no un error.
    if (token.usedAt) {
      const account = await loadAccount();
      if (account?.emailVerifiedAt && account.status !== CustomerAccountStatus.SUSPENDED) {
        return { ok: true, message: 'Correo confirmado. Ya puedes iniciar sesión.' };
      }
      throw new BadRequestException('Enlace inválido o vencido');
    }
    if (token.expiresAt.getTime() <= Date.now()) {
      throw new BadRequestException('Enlace inválido o vencido');
    }

    const claimed = await this.prisma.accountToken.updateMany({
      where: { id: token.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count !== 1) {
      const account = await loadAccount();
      if (account?.emailVerifiedAt && account.status !== CustomerAccountStatus.SUSPENDED) {
        return { ok: true, message: 'Correo confirmado. Ya puedes iniciar sesión.' };
      }
      throw new BadRequestException('Enlace inválido o vencido');
    }

    // NUNCA reactivar una cuenta suspendida con un enlace antiguo.
    const updated = await this.prisma.customerAccount.updateMany({
      where: {
        id: token.accountId,
        emailVerifiedAt: null,
        status: CustomerAccountStatus.PENDING_VERIFICATION,
      },
      data: {
        emailVerifiedAt: new Date(),
        status: CustomerAccountStatus.ACTIVE,
      },
    });
    if (updated.count !== 1) {
      const account = await loadAccount();
      if (account?.emailVerifiedAt && account.status === CustomerAccountStatus.ACTIVE) {
        return { ok: true, message: 'Correo confirmado. Ya puedes iniciar sesión.' };
      }
      throw new BadRequestException('No se pudo activar la cuenta');
    }

    await this.audit('CUSTOMER_EMAIL_VERIFIED', token.accountId, null, { active: true }, token.accountId);
    return { ok: true, message: 'Correo confirmado. Ya puedes iniciar sesión.' };
  }

  // ── Sesión ─────────────────────────────────────────────────────────────

  private issueSession(res: Response, account: { id: string; email: string; tokenVersion: number }): void {
    const accessToken = this.jwt.sign({
      sub: account.id,
      email: account.email,
      type: 'CUSTOMER',
      ver: account.tokenVersion,
      iss: 'nutrifit-api',
      aud: CUSTOMER_JWT_AUDIENCE,
    });
    // Render no define NODE_ENV: tratarlo como desarrollo dejaría la cookie
    // sin `Secure` en producción. Solo se permite HTTP en modos explícitamente
    // locales, o con el opt-in NUTRIFIT_INSECURE_COOKIES=true.
    const isLocalHttp =
      process.env.NODE_ENV === 'development' ||
      process.env.NODE_ENV === 'test' ||
      process.env.NUTRIFIT_INSECURE_COOKIES === 'true';
    res.cookie(CUSTOMER_SESSION_COOKIE, accessToken, {
      httpOnly: true,
      secure: !isLocalHttp,
      // La app usa un proxy mismo-origen (/erp), por lo que `none` (cross-site)
      // no es necesario y ampliaría la superficie de CORS.
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30 * 1000,
    });
  }

  async login(res: Response, email: string, password: string) {
    const normalized = normalizeEmail(email);
    const account = await this.prisma.customerAccount.findUnique({
      where: { email: normalized },
    });
    const valid = account && (await bcrypt.compare(String(password ?? ''), account.passwordHash));
    if (!account || !valid) throw new UnauthorizedException('Correo o contraseña incorrectos');
    if (account.status !== CustomerAccountStatus.ACTIVE || !account.emailVerifiedAt) {
      throw new UnauthorizedException('Debes confirmar tu correo antes de iniciar sesión');
    }

    this.issueSession(res, account);
    await this.prisma.customerAccount.update({
      where: { id: account.id },
      data: { lastLoginAt: new Date() },
    });
    await this.audit('CUSTOMER_LOGIN', account.id, null, null, account.id);
    return {
      ok: true,
      user: {
        id: account.id,
        name: account.name,
        email: account.email,
        emailVerified: true,
        referralCode: account.referralCode,
      },
    };
  }

  async logout(res: Response) {
    const isLocalHttp =
      process.env.NODE_ENV === 'development' ||
      process.env.NODE_ENV === 'test' ||
      process.env.NUTRIFIT_INSECURE_COOKIES === 'true';
    res.clearCookie(CUSTOMER_SESSION_COOKIE, {
      httpOnly: true,
      secure: !isLocalHttp,
      sameSite: 'lax',
      path: '/',
    });
    return { ok: true };
  }

  async me(accountId: string) {
    const account = await this.prisma.customerAccount.findUnique({
      where: { id: accountId },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerifiedAt: true,
        status: true,
        balance: true,
        referralCode: true,
        referredByAccountId: true,
        createdAt: true,
        referredBy: { select: { referralCode: true } },
        referralReceived: { select: { status: true } },
      },
    });
    if (!account) throw new UnauthorizedException();
    return {
      user: {
        id: account.id,
        name: account.name,
        email: account.email,
        emailVerified: !!account.emailVerifiedAt,
        status: account.status,
        referralCode: account.referralCode,
        referredByCode: account.referredBy?.referralCode ?? null,
        referralStatus: account.referralReceived?.status ?? null,
        createdAt: account.createdAt,
      },
      balance: account.balance,
    };
  }

  async updateProfile(accountId: string, input: any) {
    const account = await this.prisma.customerAccount.findUnique({
      where: { id: accountId },
      select: { customerId: true, name: true },
    });
    if (!account) throw new UnauthorizedException();
    const data: { name?: string } = {};
    if (input?.name !== undefined) {
      const name = String(input.name).trim();
      if (name.length < 2 || name.length > 80) {
        throw new BadRequestException('Ingresa tu nombre (entre 2 y 80 caracteres)');
      }
      data.name = name;
    }
    await this.prisma.customerAccount.update({ where: { id: accountId }, data });
    if (account.customerId && data.name) {
      await this.prisma.customer
        .update({ where: { id: account.customerId }, data: { name: data.name } })
        .catch(() => undefined);
    }
    await this.audit('CUSTOMER_PROFILE_UPDATED', accountId, { name: account.name }, data, accountId);
    return this.me(accountId);
  }

  /** Pedidos propios: solo el titular de la sesión puede verlos. */
  async listOrders(accountId: string, limit = 20) {
    const orders = await this.prisma.order.findMany({
      where: { customerAccountId: accountId },
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 50),
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentStatus: true,
        total: true,
        balanceApplied: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return { orders };
  }

  /** Usado por /orders/public: sesión opcional, nunca confía en un id del browser. */
  async resolveOptionalAccount(req: any) {
    try {
      const header: string = req?.headers?.cookie || '';
      const m = header.match(/(?:^|;\s*)nf_customer_token=([^;]*)/);
      const auth: string = req?.headers?.authorization || '';
      const b = auth.match(/^Bearer\s+(.+)$/i);
      const token = m?.[1] ? decodeURIComponent(m[1]) : b?.[1];
      if (!token) return null;
      const payload = await this.jwt.verifyAsync(token, {
        audience: CUSTOMER_JWT_AUDIENCE,
        issuer: 'nutrifit-api',
      });
      if (payload?.type !== 'CUSTOMER') return null;
      const account = await this.prisma.customerAccount.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true, status: true, emailVerifiedAt: true, tokenVersion: true },
      });
      if (
        !account ||
        account.status !== CustomerAccountStatus.ACTIVE ||
        !account.emailVerifiedAt ||
        account.tokenVersion !== payload.ver
      ) {
        return null;
      }
      return account;
    } catch {
      return null;
    }
  }

  // ── Recuperación y cambio de contraseña ────────────────────────────────

  async forgotPassword(email: string) {
    const account = await this.prisma.customerAccount.findUnique({
      where: { email: normalizeEmail(email) },
      select: { id: true, name: true, email: true },
    });
    if (account) {
      await this.issueTokenAndSend(account.id, AccountTokenType.RESET_PASSWORD, account.name, account.email);
    }
    return { ok: true, message: 'Si la cuenta existe, enviamos un enlace para recuperar el acceso.' };
  }

  async resetPassword(rawToken: string, newPassword: string) {
    const password = String(newPassword ?? '');
    if (password.length < 8 || password.length > 72) {
      throw new BadRequestException('La contraseña debe tener entre 8 y 72 caracteres');
    }
    const token = await this.consumeToken(rawToken, AccountTokenType.RESET_PASSWORD);
    await this.prisma.customerAccount.update({
      where: { id: token.accountId },
      data: {
        passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
        tokenVersion: { increment: 1 },
      },
    });
    // Invalidar todos los tokens outstanding de la cuenta.
    await this.prisma.accountToken.updateMany({
      where: { accountId: token.accountId, usedAt: null },
      data: { usedAt: new Date() },
    });
    await this.audit('CUSTOMER_PASSWORD_RESET', token.accountId, null, null, token.accountId);
    return { ok: true, message: 'Contraseña actualizada. Inicia sesión nuevamente.' };
  }

  async changePassword(accountId: string, currentPassword: string, newPassword: string) {
    const account = await this.prisma.customerAccount.findUnique({
      where: { id: accountId },
    });
    if (!account) throw new UnauthorizedException();
    const valid = await bcrypt.compare(String(currentPassword ?? ''), account.passwordHash);
    if (!valid) throw new BadRequestException('La contraseña actual es incorrecta');
    const password = String(newPassword ?? '');
    if (password.length < 8 || password.length > 72) {
      throw new BadRequestException('La nueva contraseña debe tener entre 8 y 72 caracteres');
    }
    await this.prisma.customerAccount.update({
      where: { id: accountId },
      data: {
        passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
        tokenVersion: { increment: 1 },
      },
    });
    // Igual que resetPassword: un enlace de recuperación emitido antes no debe
    // permitir cambiar la contraseña después de haberla cambiado ya.
    await this.prisma.accountToken.updateMany({
      where: { accountId, usedAt: null },
      data: { usedAt: new Date() },
    });
    await this.audit('CUSTOMER_PASSWORD_CHANGED', accountId, null, null, accountId);
    return { ok: true, message: 'Contraseña actualizada. Vuelve a iniciar sesión.' };
  }

  // ── Helpers privados ───────────────────────────────────────────────────

  private async issueTokenAndSend(
    accountId: string,
    type: AccountTokenType,
    name: string,
    email: string,
  ) {
    const raw = randomBytes(32).toString('base64url');
    const minutes = type === AccountTokenType.VERIFY_EMAIL ? VERIFY_TTL_MINUTES : RESET_TTL_MINUTES;
    const expiresAt = new Date(Date.now() + minutes * 60 * 1000);
    // Emitir un enlace nuevo debe invalidar los anteriores aún no usados:
    // un enlace robado no puede seguir vigente tras un reenvío.
    await this.prisma.accountToken.deleteMany({
      where: { accountId, type, usedAt: null },
    });
    await this.prisma.accountToken.create({
      data: { accountId, type, tokenHash: hashToken(raw), expiresAt },
    });
    const path = type === AccountTokenType.VERIFY_EMAIL ? '/verificar-correo' : '/recuperar-acceso';
    const link = `${publicSiteUrl()}${path}?token=${encodeURIComponent(raw)}`;
    const sent =
      type === AccountTokenType.VERIFY_EMAIL
        ? await this.email.sendVerificationEmail({ email, name, token: raw, link })
        : await this.email.sendPasswordResetEmail({ email, name, token: raw, link });
    return sent;
  }

  private async consumeToken(rawToken: string, type: AccountTokenType) {
    const raw = String(rawToken ?? '').trim();
    if (!raw || raw.length > 200) throw new BadRequestException('Enlace inválido o vencido');
    const tokenHash = hashToken(raw);
    const token = await this.prisma.accountToken.findUnique({ where: { tokenHash } });
    if (
      !token ||
      token.type !== type ||
      token.usedAt ||
      token.expiresAt.getTime() <= Date.now()
    ) {
      throw new BadRequestException('Enlace inválido o vencido');
    }
    // Guard atómico de uso único.
    const claimed = await this.prisma.accountToken.updateMany({
      where: { id: token.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count !== 1) throw new BadRequestException('Enlace inválido o vencido');
    return token;
  }

  private async audit(
    action: string,
    entityId: string,
    oldValue: Prisma.InputJsonValue | null,
    newValue: Prisma.InputJsonValue | null,
    actorCustomerId?: string,
  ) {
    await this.prisma.auditLog
      .create({
        data: {
          action,
          entity: 'CustomerAccount',
          entityId,
          oldValue: oldValue ?? Prisma.JsonNull,
          newValue: newValue ?? Prisma.JsonNull,
          actorType: 'CUSTOMER',
          actorCustomerId: actorCustomerId ?? null,
        },
      })
      .catch(() => undefined);
  }
}
