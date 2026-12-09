import { BadRequestException, Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { CustomerAccountStatus, ReferralStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { normalizeCode, normalizeEmail } from './config';

@Injectable()
export class ReferralService {
  constructor(private prisma: PrismaService) {}

  /** 64 bits de entropía, prefijo legible, sin Math.random(). */
  async generateUniqueCode(): Promise<string> {
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const candidate = `NF-${randomBytes(8).toString('hex').toUpperCase()}`;
      const existing = await this.prisma.customerAccount.findUnique({
        where: { referralCode: candidate },
        select: { id: true },
      });
      if (!existing) return candidate;
    }
    throw new Error('No se pudo generar un código de referido único');
  }

  async validateCode(rawCode: unknown): Promise<{ code: string; referrerName: string }> {
    const code = normalizeCode(rawCode);
    if (!code || code.length > 40) throw new BadRequestException('Código de referido inválido');
    const referrer = await this.prisma.customerAccount.findUnique({
      where: { referralCode: code },
      select: { id: true, name: true, status: true, emailVerifiedAt: true },
    });
    if (
      !referrer ||
      referrer.status !== CustomerAccountStatus.ACTIVE ||
      !referrer.emailVerifiedAt
    ) {
      throw new BadRequestException('Ese código de referido no está activo');
    }
    // No exponer nombre real ni correo del referidor en una consulta pública.
    return { code, referrerName: 'Un amigo NutriFit' };
  }

  /** Solo servidor: resuelve el id del referidor sin exponer datos privados. */
  async resolveActiveReferrerId(rawCode: unknown): Promise<string | null> {
    const code = normalizeCode(rawCode);
    if (!code) return null;
    const referrer = await this.prisma.customerAccount.findUnique({
      where: { referralCode: code },
      select: { id: true, status: true, emailVerifiedAt: true },
    });
    if (
      !referrer ||
      referrer.status !== CustomerAccountStatus.ACTIVE ||
      !referrer.emailVerifiedAt
    ) {
      throw new BadRequestException('Ese código de referido no está activo');
    }
    return referrer.id;
  }

  private async resolveReferrer(rawCode: unknown, explicitId?: string | null) {
    const code = normalizeCode(rawCode);
    if (code) {
      const byCode = await this.prisma.customerAccount.findUnique({
        where: { referralCode: code },
        select: { id: true, status: true, emailVerifiedAt: true },
      });
      if (
        !byCode ||
        byCode.status !== CustomerAccountStatus.ACTIVE ||
        !byCode.emailVerifiedAt
      ) {
        throw new BadRequestException('Ese código de referido no está activo');
      }
      return byCode.id;
    }
    if (explicitId) {
      const byId = await this.prisma.customerAccount.findUnique({
        where: { id: explicitId },
        select: { id: true, status: true, emailVerifiedAt: true },
      });
      if (
        !byId ||
        byId.status !== CustomerAccountStatus.ACTIVE ||
        !byId.emailVerifiedAt
      ) {
        throw new BadRequestException('Ese código de referido no está activo');
      }
      return byId.id;
    }
    return null;
  }

  /** Congela la atribución al crear la cuenta o el pedido; nunca se recalcula. */
  async freezeForAccount(input: {
    referredAccountId: string;
    code?: string | null;
    referrerAccountId?: string | null;
    sourceOrderId?: string | null;
  }) {
    const existing = await this.prisma.referral.findUnique({
      where: { referredAccountId: input.referredAccountId },
    });
    if (existing) return existing;

    const referrerId = await this.resolveReferrer(input.code, input.referrerAccountId);
    if (!referrerId) return null;
    if (referrerId === input.referredAccountId) {
      throw new BadRequestException('No puedes referirte a ti mismo');
    }

    try {
      const referral = await this.prisma.referral.create({
        data: {
          referrerAccountId: referrerId,
          referredAccountId: input.referredAccountId,
          codeUsed: normalizeCode(input.code) || 'PEDIDO',
          status: input.sourceOrderId
            ? ReferralStatus.PENDING_PURCHASE
            : ReferralStatus.REGISTERED,
          sourceOrderId: input.sourceOrderId ?? null,
          registeredAt: new Date(),
        },
      });
      await this.prisma.customerAccount.updateMany({
        where: { id: input.referredAccountId, referredByAccountId: null },
        data: { referredByAccountId: referrerId },
      });
      return referral;
    } catch (err: any) {
      // Carrera: otro-request ya congeló la atribución. El unique responde.
      if (err?.code === 'P2002') {
        return this.prisma.referral.findUnique({
          where: { referredAccountId: input.referredAccountId },
        });
      }
      throw err;
    }
  }

  /** Un pedido con código congela la atribución incluso para invitado. */
  async freezeForOrder(input: {
    referredAccountId: string;
    orderId: string;
    code?: string | null;
    referrerAccountId?: string | null;
  }) {
    const existing = await this.prisma.referral.findUnique({
      where: { referredAccountId: input.referredAccountId },
    });
    if (existing) {
      if (
        existing.status === ReferralStatus.REGISTERED &&
        (existing.sourceOrderId === null || existing.sourceOrderId === input.orderId)
      ) {
        return this.prisma.referral.update({
          where: { id: existing.id },
          data: { status: ReferralStatus.PENDING_PURCHASE, sourceOrderId: input.orderId },
        });
      }
      return existing;
    }
    return this.freezeForAccount({ ...input, sourceOrderId: input.orderId });
  }

  /** Al registrar, enlaza el primer pedido de invitado con el mismo correo. */
  async linkGuestOrders(accountId: string, email: string) {
    const order = await this.prisma.order.findFirst({
      where: {
        customerAccountId: null,
        referralCode: { not: null },
        customer: { email: { equals: normalizeEmail(email), mode: 'insensitive' } },
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        referralCode: true,
        referrerAccountId: true,
      },
    });
    if (!order) return null;
    await this.freezeForAccount({
      referredAccountId: accountId,
      code: order.referralCode,
      referrerAccountId: order.referrerAccountId,
      sourceOrderId: order.id,
    });
    await this.prisma.order.updateMany({
      where: { id: order.id, customerAccountId: null },
      data: { customerAccountId: accountId },
    });
    return order;
  }

  async findByReferred(accountId: string) {
    return this.prisma.referral.findUnique({ where: { referredAccountId: accountId } });
  }

  async markRewarded(referralId: string, orderId: string) {
    return this.prisma.referral.updateMany({
      where: {
        id: referralId,
        status: { not: ReferralStatus.REVERSED },
        qualifyingOrderId: null,
      },
      data: { status: ReferralStatus.REWARD_ACCRUED, qualifyingOrderId: orderId, rewardedAt: new Date() },
    });
  }

  async markReversed(orderId: string) {
    return this.prisma.referral.updateMany({
      where: { qualifyingOrderId: orderId, status: ReferralStatus.REWARD_ACCRUED },
      data: { status: ReferralStatus.REVERSED, reversedAt: new Date() },
    });
  }

  /** No expone correo, teléfono ni nombre del referido. */
  async listForReferrer(accountId: string) {
    const referrals = await this.prisma.referral.findMany({
      where: { referrerAccountId: accountId },
      orderBy: { createdAt: 'desc' },
      select: { status: true, createdAt: true, rewardedAt: true },
    });
    return {
      count: referrals.length,
      registered: referrals.filter((r) => r.status === ReferralStatus.REGISTERED).length,
      pendingPurchase: referrals.filter((r) => r.status === ReferralStatus.PENDING_PURCHASE)
        .length,
      rewarded: referrals.filter((r) => r.status === ReferralStatus.REWARD_ACCRUED).length,
      reversed: referrals.filter((r) => r.status === ReferralStatus.REVERSED).length,
      invitations: referrals.map((r) => ({
        status: r.status,
        createdAt: r.createdAt,
        rewardedAt: r.rewardedAt,
      })),
    };
  }
}
