import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import {
  BalanceActorType,
  BalanceMovementType,
  CustomerAccountStatus,
  OrderStatus,
  PaymentStatus,
  Prisma,
  ReferralStatus,
  RewardStatus,
  RewardType,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BalanceService } from '../customer-accounts/balance.service';
import { ReferralService } from '../customer-accounts/referral.service';
import {
  purchaseRewardAmount,
  referralRewardAmount,
  qualifiesForReward,
} from '../customer-accounts/config';

export type RewardSettlement = {
  orderId: string;
  accrued: boolean;
  reason?: string;
  purchase?: { amount: number; applied: boolean };
  referral?: { amount: number; applied: boolean };
};

@Injectable()
export class RewardsService {
  private readonly logger = new Logger(RewardsService.name);

  constructor(
    private prisma: PrismaService,
    private balance: BalanceService,
    private referrals: ReferralService,
  ) {}

  /**
   * Acredita (como máximo una vez) los bonos de un pedido PAGADO Y ENTREGADO.
   * Idempotente: las claves únicas de RewardCredit y de movimientos impiden
   * duplicados aunque se llame desde varios caminos (admin, entrega, reintento).
   */
  async settleOrder(orderId: string, actorUserId?: string | null): Promise<RewardSettlement> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentStatus: true,
        subtotal: true,
        customerAccountId: true,
        rewardSettledAt: true,
      },
    });
    if (!order) throw new NotFoundException('Pedido no encontrado');
    if (!qualifiesForReward(order)) {
      return {
        orderId,
        accrued: false,
        reason: 'El pedido debe estar pagado y entregado y cumplir el mínimo configurado',
      };
    }
    // Sin cuenta no hay a quién acreditar. No se marca el pedido como liquidado:
    // si el cliente se registra después, `linkGuestOrders` lo vincula y el admin
    // puede liquidarlo desde el panel.
    if (!order.customerAccountId) {
      return {
        orderId,
        accrued: false,
        reason:
          'El pedido es de invitado y no tiene cuenta NutriFit. Se liquidará cuando el cliente se registre y el pedido se vincule.',
      };
    }

    let purchase: RewardSettlement['purchase'];
    if (order.customerAccountId) {
      const account = await this.prisma.customerAccount.findUnique({
        where: { id: order.customerAccountId },
        select: { status: true, emailVerifiedAt: true },
      });
      if (
        account?.status === CustomerAccountStatus.ACTIVE &&
        account.emailVerifiedAt
      ) {
        const amount = purchaseRewardAmount();
        const applied = await this.creditOnce({
          orderId,
          accountId: order.customerAccountId,
          amount,
          type: RewardType.PURCHASE,
          reason: `Bono por compra pagada y entregada #${order.orderNumber}`,
          idempotencyKey: `reward:purchase:${orderId}`,
          movementType: BalanceMovementType.PURCHASE_REWARD,
          actorId: actorUserId ?? null,
        });
        purchase = { amount, applied };
      }
    }

    let referral: RewardSettlement['referral'];
    if (order.customerAccountId) {
      const referralRow = await this.referrals.findByReferred(order.customerAccountId);
      if (
        referralRow &&
        referralRow.status !== ReferralStatus.REVERSED &&
        referralRow.referrerAccountId !== order.customerAccountId
      ) {
        const referrer = await this.prisma.customerAccount.findUnique({
          where: { id: referralRow.referrerAccountId },
          select: { status: true, emailVerifiedAt: true },
        });
        if (referrer?.status === CustomerAccountStatus.ACTIVE && referrer.emailVerifiedAt) {
          const amount = referralRewardAmount();
          // Reclamar la PRIMERA compra de forma atómica antes de acreditar.
          // La restricción única de qualifyingOrderId impide que un segundo
          // pedido del mismo referido vuelva a generar la recompensa.
          const claim = await this.prisma.referral.updateMany({
            where: {
              id: referralRow.id,
              status: { not: ReferralStatus.REVERSED },
              qualifyingOrderId: null,
            },
            data: {
              status: ReferralStatus.REWARD_ACCRUED,
              qualifyingOrderId: orderId,
              rewardedAt: new Date(),
            },
          });
          if (claim.count === 1) {
            try {
              const applied = await this.creditOnce({
                orderId,
                accountId: referralRow.referrerAccountId,
                amount,
                type: RewardType.REFERRAL,
                reason: `Recompensa por referido pagado y entregado #${order.orderNumber}`,
                idempotencyKey: `reward:referral:${referralRow.id}`,
                movementType: BalanceMovementType.REFERRAL_REWARD,
                actorId: actorUserId ?? null,
              });
              referral = { amount, applied };
            } catch (err) {
              // Si el crédito falla, liberar la reclamación para poder reintentar.
              await this.prisma.referral
                .updateMany({
                  where: { id: referralRow.id, qualifyingOrderId: orderId },
                  data: {
                    status: ReferralStatus.PENDING_PURCHASE,
                    qualifyingOrderId: null,
                    rewardedAt: null,
                  },
                })
                .catch((e) => this.logger.warn(`No se pudo liberar referido: ${e?.message}`));
              throw err;
            }
          } else {
            referral = { amount, applied: false };
          }
        }
      }
    }

    // Marca de liquidación para el panel administrativo (no es la garantía de
    // idempotencia; esa la dan las restricciones únicas). Si no se pudo acreditar
    // (por ejemplo, cuenta aún no activa) NO se marca: el admin puede reintentar.
    if (purchase?.applied || referral?.applied) {
      await this.prisma.order
        .updateMany({
          where: { id: orderId, rewardSettledAt: null },
          data: { rewardSettledAt: new Date() },
        })
        .catch((err) => this.logger.warn(`No se pudo marcar rewardSettledAt: ${err?.message}`));
    }

    return { orderId, accrued: true, purchase, referral };
  }

  private async creditOnce(input: {
    orderId: string;
    accountId: string;
    amount: number;
    type: RewardType;
    reason: string;
    idempotencyKey: string;
    movementType: BalanceMovementType;
    actorId: string | null;
  }): Promise<boolean> {
    const creditId = randomUUID();
    const writes: Prisma.PrismaPromise<any>[] = [
      this.balance.buildCreditWrite({
        accountId: input.accountId,
        amount: input.amount,
        type: input.movementType,
        reason: input.reason,
        orderId: input.orderId,
        idempotencyKey: input.idempotencyKey,
        actorType: input.actorId ? BalanceActorType.STAFF : BalanceActorType.SYSTEM,
        actorId: input.actorId,
      }),
      this.prisma.rewardCredit.create({
        data: {
          id: creditId,
          orderId: input.orderId,
          accountId: input.accountId,
          type: input.type,
          amount: input.amount,
        },
      }),
      this.prisma.auditLog.create({
        data: {
          userId: input.actorId,
          action: input.type === RewardType.PURCHASE ? 'PURCHASE_REWARD_ACCRUED' : 'REFERRAL_REWARD_ACCRUED',
          entity: 'RewardCredit',
          entityId: creditId,
          newValue: { orderId: input.orderId, accountId: input.accountId, amount: input.amount },
          actorType: input.actorId ? 'STAFF' : 'SYSTEM',
        },
      }),
    ];
    try {
      await this.prisma.$transaction(writes);
      return true;
    } catch (err: any) {
      if (err?.code === 'P2002') return false; // ya acreditado
      throw err;
    }
  }

  /** Revierte todos los bonos activos del pedido, dejando el historial intacto. */
  async reverseOrderRewards(orderId: string, actorUserId?: string | null, reason?: string) {
    const credits = await this.prisma.rewardCredit.findMany({
      where: { orderId, status: RewardStatus.ACTIVE },
    });
    let reversed = 0;
    for (const credit of credits) {
      const writes: Prisma.PrismaPromise<any>[] = [
        this.balance.buildReversalWrite({
          accountId: credit.accountId,
          amount: credit.amount,
          type: BalanceMovementType.REVERSAL,
          reason: reason
            ? `Reversa de bono por ${reason.toLowerCase()} #${orderId}`
            : `Reversa de bono por pedido cancelado/reembolsado #${orderId}`,
          orderId,
          idempotencyKey: `reversal:${credit.id}`,
          actorType: actorUserId ? BalanceActorType.STAFF : BalanceActorType.SYSTEM,
          actorId: actorUserId ?? null,
        }),
        this.prisma.rewardCredit.update({
          where: { id: credit.id, status: RewardStatus.ACTIVE },
          data: { status: RewardStatus.REVERSED, reversedAt: new Date() },
        }),
        this.prisma.auditLog.create({
          data: {
            userId: actorUserId,
            action: 'REWARD_REVERSED',
            entity: 'RewardCredit',
            entityId: credit.id,
            oldValue: { status: RewardStatus.ACTIVE, amount: credit.amount },
            newValue: { status: RewardStatus.REVERSED },
            actorType: actorUserId ? 'STAFF' : 'SYSTEM',
          },
        }),
      ];
      try {
        await this.prisma.$transaction(writes);
        reversed += 1;
      } catch (err: any) {
        // Otra petición ya hizo la reversa: no duplicar movimiento.
        if (err?.code !== 'P2002' && err?.code !== 'P2025') throw err;
      }
    }
    await this.referrals.markReversed(orderId);
    return { orderId, reversed };
  }

  /** Consulta administrativa: estado de acreditación por pedido. */
  async orderRewardStatus(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentStatus: true,
        balanceApplied: true,
        rewardSettledAt: true,
        customerAccountId: true,
        rewardCredits: {
          select: { id: true, type: true, amount: true, status: true, createdAt: true, reversedAt: true },
        },
      },
    });
    if (!order) throw new NotFoundException('Pedido no encontrado');
    return order;
  }

  /** Panel admin: pedidos candidatos o ya liquidados. */
  async listOrders(query: any = {}) {
    const take = Math.min(Math.max(Number(query?.limit) || 50, 1), 200);
    const where: any = {};
    if (query?.status) where.status = query.status;
    if (query?.only === 'pending') {
      where.status = OrderStatus.DELIVERED;
      where.paymentStatus = PaymentStatus.CONFIRMED;
      where.rewardSettledAt = null;
    }
    return this.prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentStatus: true,
        subtotal: true,
        total: true,
        balanceApplied: true,
        rewardSettledAt: true,
        createdAt: true,
        customerName: true,
        customerAccountId: true,
        rewardCredits: {
          select: { type: true, amount: true, status: true },
        },
      },
    });
  }
}
