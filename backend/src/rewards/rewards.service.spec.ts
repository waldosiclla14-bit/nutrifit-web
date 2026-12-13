import { OrderStatus, PaymentStatus, RewardStatus, RewardType } from '@prisma/client';
import { RewardsService } from './rewards.service';

describe('RewardsService', () => {
  let prisma: any;
  let balance: any;
  let referrals: any;
  let service: RewardsService;

  const paidDeliveredOrder = {
    id: 'order-1',
    orderNumber: 'NF-1',
    status: OrderStatus.DELIVERED,
    paymentStatus: PaymentStatus.CONFIRMED,
    subtotal: 50000,
    customerAccountId: 'acc-1',
    rewardSettledAt: null,
  };

  beforeEach(() => {
    prisma = {
      order: {
        findUnique: jest.fn().mockResolvedValue(paidDeliveredOrder),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      customerAccount: {
        findUnique: jest.fn().mockResolvedValue({
          status: 'ACTIVE',
          emailVerifiedAt: new Date('2026-11-01T00:00:00Z'),
        }),
      },
      rewardCredit: {
        findMany: jest.fn().mockResolvedValue([]),
        create: jest.fn(),
        update: jest.fn(),
      },
      auditLog: { create: jest.fn() },
      referral: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
      $transaction: jest.fn(async (writes: any[]) => Promise.all(writes)),
    };
    balance = {
      buildCreditWrite: jest.fn().mockResolvedValue(1),
      buildReversalWrite: jest.fn().mockResolvedValue(1),
    };
    referrals = {
      findByReferred: jest.fn().mockResolvedValue(null),
      markReversed: jest.fn().mockResolvedValue({ count: 1 }),
    };
    service = new RewardsService(prisma, balance, referrals);
  });

  it('no acumula bonos si el pedido no está pagado y entregado', async () => {
    prisma.order.findUnique.mockResolvedValueOnce({
      ...paidDeliveredOrder,
      paymentStatus: PaymentStatus.PENDING,
    });

    const result = await service.settleOrder('order-1');

    expect(result.accrued).toBe(false);
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(balance.buildCreditWrite).not.toHaveBeenCalled();
  });

  it('no liquida ni marca pedidos sin cuenta NutriFit (invitados)', async () => {
    prisma.order.findUnique.mockResolvedValueOnce({
      ...paidDeliveredOrder,
      customerAccountId: null,
    });

    const result = await service.settleOrder('order-1', 'admin-1');

    expect(result.accrued).toBe(false);
    expect(result.reason).toContain('invitado');
    expect(result.purchase).toBeUndefined();
    expect(result.referral).toBeUndefined();
    expect(prisma.order.updateMany).not.toHaveBeenCalled();
    expect(balance.buildCreditWrite).not.toHaveBeenCalled();
    expect(prisma.rewardCredit.create).not.toHaveBeenCalled();
  });

  it('no liquida bonos si la cuenta todavía no está verificada', async () => {
    prisma.customerAccount.findUnique.mockResolvedValueOnce({
      status: 'PENDING_VERIFICATION',
      emailVerifiedAt: null,
    });

    const result = await service.settleOrder('order-1');

    expect(result.accrued).toBe(true);
    expect(result.purchase).toBeUndefined();
    expect(prisma.order.updateMany).not.toHaveBeenCalled();
    expect(balance.buildCreditWrite).not.toHaveBeenCalled();
  });

  it('acredita el bono de compra una sola vez al cliente verificado', async () => {
    const result = await service.settleOrder('order-1', 'admin-1');

    expect(result.accrued).toBe(true);
    expect(result.purchase).toEqual({ amount: 1000, applied: true });
    expect(result.referral).toBeUndefined();
    expect(balance.buildCreditWrite).toHaveBeenCalledWith(
      expect.objectContaining({
        accountId: 'acc-1',
        amount: 1000,
        idempotencyKey: 'reward:purchase:order-1',
        actorType: 'STAFF',
        actorId: 'admin-1',
      }),
    );
    expect(prisma.rewardCredit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ type: RewardType.PURCHASE, amount: 1000 }),
      }),
    );
    expect(prisma.order.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ rewardSettledAt: expect.any(Date) }) }),
    );
  });

  it('acredita también al referente y marca la invitación como acreditada', async () => {
    referrals.findByReferred.mockResolvedValueOnce({
      id: 'referral-1',
      referrerAccountId: 'ref-1',
      status: 'PENDING_PURCHASE',
    });

    const result = await service.settleOrder('order-1');

    expect(result.referral).toEqual({ amount: 1000, applied: true });
    expect(balance.buildCreditWrite).toHaveBeenCalledWith(
      expect.objectContaining({
        accountId: 'ref-1',
        idempotencyKey: 'reward:referral:referral-1',
      }),
    );
    expect(prisma.referral.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ qualifyingOrderId: null }),
        data: expect.objectContaining({ qualifyingOrderId: 'order-1' }),
      }),
    );
  });

  it('no paga dos veces el bono de referido en la segunda compra', async () => {
    referrals.findByReferred.mockResolvedValueOnce({
      id: 'referral-1',
      referrerAccountId: 'ref-1',
      status: 'REWARD_ACCRUED',
      qualifyingOrderId: 'order-anterior',
    });
    prisma.referral.updateMany.mockResolvedValueOnce({ count: 0 });

    const result = await service.settleOrder('order-1');

    expect(result.referral).toEqual({ amount: 1000, applied: false });
    expect(balance.buildCreditWrite).toHaveBeenCalledTimes(1); // solo compra
    expect(balance.buildCreditWrite).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: 'REFERRAL_REWARD' }),
    );
  });

  it('un conflicto de clave única no duplica el bono', async () => {
    prisma.$transaction.mockRejectedValueOnce(Object.assign(new Error('dup'), { code: 'P2002' }));

    const result = await service.settleOrder('order-1');

    expect(result.accrued).toBe(true);
    expect(result.purchase).toEqual({ amount: 1000, applied: false });
  });

  it('revierte todos los bonos activos con movimientos compensatorios', async () => {
    prisma.rewardCredit.findMany.mockResolvedValueOnce([
      { id: 'credit-1', accountId: 'acc-1', amount: 1000, status: RewardStatus.ACTIVE },
      { id: 'credit-2', accountId: 'ref-1', amount: 1000, status: RewardStatus.ACTIVE },
    ]);

    const result = await service.reverseOrderRewards('order-1', 'admin-1', 'Reembolso');

    expect(result.reversed).toBe(2);
    expect(balance.buildReversalWrite).toHaveBeenCalledTimes(2);
    expect(balance.buildReversalWrite).toHaveBeenCalledWith(
      expect.objectContaining({
        idempotencyKey: 'reversal:credit-1',
        reason: expect.stringContaining('reembolso'),
        actorId: 'admin-1',
      }),
    );
    expect(prisma.rewardCredit.update).toHaveBeenCalledTimes(2);
    expect(prisma.auditLog.create).toHaveBeenCalledTimes(2);
    expect(referrals.markReversed).toHaveBeenCalledWith('order-1');
  });

  it('ignora carreras de reversa ya aplicadas (P2025/P2002)', async () => {
    prisma.rewardCredit.findMany.mockResolvedValueOnce([
      { id: 'credit-1', accountId: 'acc-1', amount: 1000, status: RewardStatus.ACTIVE },
    ]);
    prisma.$transaction.mockRejectedValueOnce(Object.assign(new Error('gone'), { code: 'P2025' }));

    await expect(service.reverseOrderRewards('order-1')).resolves.toEqual({
      orderId: 'order-1',
      reversed: 0,
    });
  });
});
