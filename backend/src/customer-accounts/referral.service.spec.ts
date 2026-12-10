import { BadRequestException } from '@nestjs/common';
import { CustomerAccountStatus, ReferralStatus } from '@prisma/client';
import { ReferralService } from './referral.service';

describe('ReferralService', () => {
  let prisma: any;
  let service: ReferralService;

  const activeReferrer = {
    id: 'ref-1',
    name: 'María Isabel',
    status: CustomerAccountStatus.ACTIVE,
    emailVerifiedAt: new Date('2026-11-01T00:00:00Z'),
  };

  beforeEach(() => {
    prisma = {
      customerAccount: { findUnique: jest.fn().mockResolvedValue(activeReferrer), updateMany: jest.fn() },
      referral: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn(async ({ data }: any) => ({ id: 'referral-1', ...data })),
        update: jest.fn(async ({ data }: any) => ({ id: 'referral-1', ...data })),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        findMany: jest.fn().mockResolvedValue([]),
      },
      order: { findFirst: jest.fn().mockResolvedValue(null), updateMany: jest.fn() },
    };
    service = new ReferralService(prisma);
  });

  it('genera códigos con 64 bits de entropía y sin Math.random()', async () => {
    prisma.customerAccount.findUnique
      .mockResolvedValueOnce({ id: 'existing' })
      .mockResolvedValueOnce(null);
    const spy = jest.spyOn(require('crypto'), 'randomBytes').mockImplementation(() =>
      Buffer.from('0123456789abcdef', 'hex'),
    );
    await expect(service.generateUniqueCode()).resolves.toBe('NF-0123456789ABCDEF');
    spy.mockRestore();
  });

  it('normaliza el código y no expone el nombre real en validación pública', async () => {
    await expect(service.validateCode('  nf-abc  ')).resolves.toEqual({
      code: 'NF-ABC',
      referrerName: 'Un amigo NutriFit',
    });
    expect(prisma.customerAccount.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { referralCode: 'NF-ABC' } }),
    );
  });

  it('rechaza códigos de cuentas no activas o sin verificar', async () => {
    prisma.customerAccount.findUnique.mockResolvedValueOnce({
      ...activeReferrer,
      emailVerifiedAt: null,
    });
    await expect(service.validateCode('NF-ABC')).rejects.toThrow(BadRequestException);
  });

  it('bloquea autorreferidos', async () => {
    prisma.customerAccount.findUnique.mockResolvedValueOnce({
      ...activeReferrer,
      id: 'same-account',
    });
    await expect(
      service.freezeForAccount({ referredAccountId: 'same-account', code: 'NF-ABC' }),
    ).rejects.toThrow('No puedes referirte a ti mismo');
    expect(prisma.referral.create).not.toHaveBeenCalled();
  });

  it('respeta una atribución ya congelada', async () => {
    const frozen = { id: 'referral-1', status: ReferralStatus.REGISTERED };
    prisma.referral.findUnique.mockResolvedValueOnce(frozen);

    await expect(
      service.freezeForAccount({ referredAccountId: 'new-account', code: 'NF-ABC' }),
    ).resolves.toBe(frozen);
    expect(prisma.referral.create).not.toHaveBeenCalled();
  });

  it('un pedido congela la atribución y la pasa a compra pendiente', async () => {
    prisma.referral.findUnique.mockResolvedValueOnce({
      id: 'referral-1',
      status: ReferralStatus.REGISTERED,
      sourceOrderId: null,
    });

    await service.freezeForOrder({
      referredAccountId: 'new-account',
      orderId: 'order-1',
      code: 'NF-ABC',
    });

    expect(prisma.referral.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { status: ReferralStatus.PENDING_PURCHASE, sourceOrderId: 'order-1' },
      }),
    );
  });

  it('resume los estados sin exponer datos del referido', async () => {
    prisma.referral.findMany.mockResolvedValueOnce([
      { status: ReferralStatus.REGISTERED, createdAt: new Date(), rewardedAt: null },
      { status: ReferralStatus.PENDING_PURCHASE, createdAt: new Date(), rewardedAt: null },
      { status: ReferralStatus.REWARD_ACCRUED, createdAt: new Date(), rewardedAt: new Date() },
    ]);

    const result = await service.listForReferrer('ref-1');
    expect(result).toMatchObject({
      count: 3,
      registered: 1,
      pendingPurchase: 1,
      rewarded: 1,
      reversed: 0,
    });
    expect(result.invitations[0]).not.toHaveProperty('email');
    expect(result.invitations[0]).not.toHaveProperty('name');
  });

  it('solo marca la recompensa una vez por pedido', async () => {
    await service.markRewarded('referral-1', 'order-1');
    expect(prisma.referral.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ qualifyingOrderId: null }),
      }),
    );
  });
});
