import { BadRequestException } from '@nestjs/common';
import { AccountTokenType, CustomerAccountStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { CustomerAuthService } from './customer-auth.service';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('CustomerAuthService', () => {
  let prisma: any;
  let jwt: any;
  let balance: any;
  let referrals: any;
  let email: any;
  let service: CustomerAuthService;

  beforeEach(() => {
    prisma = {
      customerAccount: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      accountToken: {
        create: jest.fn(),
        findUnique: jest.fn(),
        deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      customer: { create: jest.fn(), findUnique: jest.fn() },
      auditLog: { create: jest.fn().mockResolvedValue({}) },
      balanceMovement: { findMany: jest.fn(), aggregate: jest.fn() },
    };
    jwt = { sign: jest.fn().mockReturnValue('jwt-token') };
    balance = {};
    referrals = {
      validateCode: jest.fn().mockResolvedValue({ code: 'NF-ABC', referrerName: 'Un amigo NutriFit' }),
      generateUniqueCode: jest.fn().mockResolvedValue('NF-NEWCODE'),
      freezeForAccount: jest.fn(),
      linkGuestOrders: jest.fn(),
      summaryForReferrer: jest.fn(),
      listForReferrer: jest.fn(),
    };
    email = {
      sendVerificationEmail: jest.fn().mockResolvedValue({ delivered: true }),
      sendPasswordResetEmail: jest.fn().mockResolvedValue({ delivered: true }),
    };
    service = new CustomerAuthService(prisma, jwt, balance, referrals, email);
  });

  const freshToken = {
    id: 'token-1',
    accountId: 'acc-1',
    type: AccountTokenType.VERIFY_EMAIL,
    tokenHash: 'hash',
    expiresAt: new Date(Date.now() + 60_000),
    usedAt: null,
  };

  it('trata un token ya usado sobre cuenta verificada como éxito idempotente', async () => {
    prisma.accountToken.findUnique.mockResolvedValue({
      ...freshToken,
      usedAt: new Date('2026-11-01T00:00:00Z'),
    });
    prisma.customerAccount.findUnique.mockResolvedValue({
      emailVerifiedAt: new Date('2026-11-01T00:00:00Z'),
      status: CustomerAccountStatus.ACTIVE,
    });

    await expect(service.verifyEmail('raw-token')).resolves.toEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(prisma.accountToken.updateMany).not.toHaveBeenCalled();
    expect(prisma.customerAccount.updateMany).not.toHaveBeenCalled();
  });

  it('invalida enlaces de recuperación anteriores al emitir uno nuevo', async () => {
    prisma.customerAccount.findUnique.mockResolvedValue({
      id: 'acc-1',
      name: 'Cliente',
      email: 'cliente@example.cl',
    });

    await expect(service.forgotPassword('cliente@example.cl')).resolves.toEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(prisma.accountToken.deleteMany).toHaveBeenCalledWith({
      where: {
        accountId: 'acc-1',
        type: AccountTokenType.RESET_PASSWORD,
        usedAt: null,
      },
    });
    expect(prisma.accountToken.create).toHaveBeenCalledTimes(1);
  });

  it('nunca reactiva una cuenta suspendida con un enlace antiguo', async () => {
    prisma.accountToken.findUnique.mockResolvedValue(freshToken);
    prisma.customerAccount.findUnique.mockResolvedValue({
      emailVerifiedAt: new Date('2026-10-01T00:00:00Z'),
      status: CustomerAccountStatus.SUSPENDED,
    });
    prisma.customerAccount.updateMany.mockResolvedValueOnce({ count: 0 });

    await expect(service.verifyEmail('raw-token')).rejects.toThrow(BadRequestException);
    expect(prisma.customerAccount.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: CustomerAccountStatus.PENDING_VERIFICATION }),
      }),
    );
    expect(prisma.auditLog.create).not.toHaveBeenCalled();
  });

  it('emite la cookie con SameSite=Lax y sin devolver el JWT en el body', async () => {
    prisma.customerAccount.findUnique.mockResolvedValue({
      id: 'acc-1',
      email: 'cliente@nutrifit.cl',
      name: 'Cliente',
      passwordHash: 'hash',
      status: CustomerAccountStatus.ACTIVE,
      emailVerifiedAt: new Date('2026-11-01T00:00:00Z'),
      tokenVersion: 0,
      referralCode: 'NF-ABC',
    });
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    const res: any = { cookie: jest.fn(), clearCookie: jest.fn() };

    const result = await service.login(res, 'cliente@nutrifit.cl', 'password123');

    expect(res.cookie).toHaveBeenCalledWith(
      'nf_customer_token',
      'jwt-token',
      expect.objectContaining({ httpOnly: true, sameSite: 'lax' }),
    );
    expect(result).not.toHaveProperty('accessToken');
  });
});
