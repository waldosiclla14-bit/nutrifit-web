import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import {
  Prisma,
  PrismaPromise,
  BalanceMovementType,
  BalanceActorType,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export type BalanceWriteInput = {
  accountId: string;
  amount: number; // entero CLP positivo
  type: BalanceMovementType;
  reason: string;
  orderId?: string | null;
  idempotencyKey: string;
  actorType?: BalanceActorType;
  actorId?: string | null;
};

@Injectable()
export class BalanceService {
  constructor(private prisma: PrismaService) {}

  private assertAmount(amount: number): void {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new BadRequestException('El monto de saldo debe ser un entero positivo');
    }
  }

  /**
   * Una sola sentencia SQL atómica: actualiza el saldo y escribe el movimiento.
   * La cláusula NOT EXISTS + el índice único de idempotencyKey impiden que un
   * reintento o dos peticiones simultáneas apliquen el mismo movimiento dos veces.
   * Compatible con pgbouncer (sin transacciones interactivas).
   */
  buildCreditWrite(input: BalanceWriteInput): PrismaPromise<number> {
    this.assertAmount(input.amount);
    const id = randomUUID();
    const now = new Date();
    return this.prisma.$executeRaw`
      WITH updated AS (
        UPDATE "customer_accounts"
        SET "balance" = "balance" + ${input.amount}, "updatedAt" = ${now}
        WHERE "id" = ${input.accountId}
          AND NOT EXISTS (
            SELECT 1 FROM "balance_movements" WHERE "idempotencyKey" = ${input.idempotencyKey}
          )
        RETURNING "id"
      )
      INSERT INTO "balance_movements"
        ("id", "accountId", "amount", "type", "reason", "orderId", "idempotencyKey", "actorType", "actorId", "createdAt")
      SELECT
        ${id}, ${input.accountId}, ${input.amount},
        ${input.type}::"BalanceMovementType",
        ${input.reason}, ${input.orderId ?? null}, ${input.idempotencyKey},
        ${input.actorType ?? BalanceActorType.SYSTEM}::"BalanceActorType",
        ${input.actorId ?? null}, ${now}
      FROM updated
      ON CONFLICT ("idempotencyKey") DO NOTHING
    `;
  }

  /** Igual que credit, pero exige saldo suficiente en la propia sentencia. */
  buildDebitWrite(input: BalanceWriteInput): PrismaPromise<number> {
    this.assertAmount(input.amount);
    const id = randomUUID();
    const now = new Date();
    return this.prisma.$executeRaw`
      WITH updated AS (
        UPDATE "customer_accounts"
        SET "balance" = "balance" - ${input.amount}, "updatedAt" = ${now}
        WHERE "id" = ${input.accountId}
          AND "balance" >= ${input.amount}
          AND NOT EXISTS (
            SELECT 1 FROM "balance_movements" WHERE "idempotencyKey" = ${input.idempotencyKey}
          )
        RETURNING "id"
      )
      INSERT INTO "balance_movements"
        ("id", "accountId", "amount", "type", "reason", "orderId", "idempotencyKey", "actorType", "actorId", "createdAt")
      SELECT
        ${id}, ${input.accountId}, ${-input.amount},
        ${input.type}::"BalanceMovementType",
        ${input.reason}, ${input.orderId ?? null}, ${input.idempotencyKey},
        ${input.actorType ?? BalanceActorType.CUSTOMER}::"BalanceActorType",
        ${input.actorId ?? null}, ${now}
      FROM updated
      ON CONFLICT ("idempotencyKey") DO NOTHING
    `;
  }

  /** Reversa contable: descuenta sin exigir saldo suficiente (puede quedar en negativo). */
  buildReversalWrite(input: BalanceWriteInput): PrismaPromise<number> {
    this.assertAmount(input.amount);
    const id = randomUUID();
    const now = new Date();
    return this.prisma.$executeRaw`
      WITH updated AS (
        UPDATE "customer_accounts"
        SET "balance" = "balance" - ${input.amount}, "updatedAt" = ${now}
        WHERE "id" = ${input.accountId}
          AND NOT EXISTS (
            SELECT 1 FROM "balance_movements" WHERE "idempotencyKey" = ${input.idempotencyKey}
          )
        RETURNING "id"
      )
      INSERT INTO "balance_movements"
        ("id", "accountId", "amount", "type", "reason", "orderId", "idempotencyKey", "actorType", "actorId", "createdAt")
      SELECT
        ${id}, ${input.accountId}, ${-input.amount},
        ${BalanceMovementType.REVERSAL}::"BalanceMovementType",
        ${input.reason}, ${input.orderId ?? null}, ${input.idempotencyKey},
        ${BalanceActorType.SYSTEM}::"BalanceActorType",
        ${input.actorId ?? null}, ${now}
      FROM updated
      ON CONFLICT ("idempotencyKey") DO NOTHING
    `;
  }

  async credit(input: BalanceWriteInput): Promise<{ applied: boolean; alreadyApplied: boolean }> {
    try {
      const affected = await this.prisma.$transaction([this.buildCreditWrite(input)]);
      return { applied: affected[0] > 0, alreadyApplied: affected[0] === 0 };
    } catch (err: any) {
      if (err?.code === 'P2002') return { applied: false, alreadyApplied: true };
      throw err;
    }
  }

  /** Reserva/desconta saldo al crear el pedido. Nunca confía en el total del browser. */
  async reserve(input: BalanceWriteInput): Promise<{ applied: boolean; alreadyApplied: boolean }> {
    try {
      const affected = await this.prisma.$transaction([this.buildDebitWrite(input)]);
      if (affected[0] > 0) return { applied: true, alreadyApplied: false };
    } catch (err: any) {
      if (err?.code !== 'P2002') throw err;
    }
    const existing = await this.prisma.balanceMovement.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
    });
    if (existing) return { applied: false, alreadyApplied: true };
    throw new BadRequestException('Saldo NutriFit insuficiente');
  }

  /** Devolución por pedido no confirmado, cancelado o reembolsado. */
  async release(input: Omit<BalanceWriteInput, 'type'>): Promise<void> {
    await this.credit({ ...input, type: BalanceMovementType.ORDER_RELEASE });
  }

  async getBalance(accountId: string): Promise<number> {
    const account = await this.prisma.customerAccount.findUnique({
      where: { id: accountId },
      select: { balance: true },
    });
    return account?.balance ?? 0;
  }

  async getMovements(accountId: string, limit = 50) {
    return this.prisma.balanceMovement.findMany({
      where: { accountId },
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 100),
      select: {
        id: true,
        amount: true,
        type: true,
        reason: true,
        orderId: true,
        createdAt: true,
      },
    });
  }
}
