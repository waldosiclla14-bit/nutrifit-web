import { BadRequestException } from '@nestjs/common';
import { BalanceMovementType } from '@prisma/client';
import { BalanceService } from './balance.service';

describe('BalanceService', () => {
  let prisma: any;
  let service: BalanceService;

  const input = {
    accountId: 'acc-1',
    amount: 1000,
    type: BalanceMovementType.ORDER_SPEND,
    reason: 'Prueba',
    idempotencyKey: 'key-1',
  };

  beforeEach(() => {
    prisma = {
      $executeRaw: jest.fn().mockResolvedValue(1),
      $transaction: jest.fn(async (writes: any[]) => Promise.all(writes)),
      customerAccount: { findUnique: jest.fn().mockResolvedValue({ balance: 2500 }) },
      balanceMovement: {
        findMany: jest.fn().mockResolvedValue([]),
        findUnique: jest.fn().mockResolvedValue(null),
      },
    };
    service = new BalanceService(prisma);
  });

  it('rechaza montos no enteros o no positivos', () => {
    expect(() => service.buildCreditWrite({ ...input, amount: 0 })).toThrow(BadRequestException);
    expect(() => service.buildCreditWrite({ ...input, amount: 10.5 })).toThrow(BadRequestException);
    expect(() => service.buildDebitWrite({ ...input, amount: -1 })).toThrow(BadRequestException);
    expect(() => service.buildReversalWrite({ ...input, amount: Number.NaN })).toThrow(
      BadRequestException,
    );
  });

  it('reserva saldo solo cuando la sentencia atómica afecta una fila', async () => {
    const result = await service.reserve(input);
    expect(result).toEqual({ applied: true, alreadyApplied: false });
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(prisma.balanceMovement.findUnique).not.toHaveBeenCalled();
  });

  it('reconoce un reintento como ya aplicado cuando existe el movimiento', async () => {
    prisma.$transaction.mockResolvedValueOnce([0]);
    prisma.balanceMovement.findUnique.mockResolvedValueOnce({ id: 'mov-1' });

    const result = await service.reserve(input);
    expect(result).toEqual({ applied: false, alreadyApplied: true });
  });

  it('falla cerrado si no hay saldo y no existe movimiento previo', async () => {
    prisma.$transaction.mockResolvedValueOnce([0]);

    await expect(service.reserve(input)).rejects.toThrow('Saldo NutriFit insuficiente');
  });

  it('trata el conflicto único de idempotencia como reintento, no como error', async () => {
    const conflict = Object.assign(new Error('duplicate'), { code: 'P2002' });
    prisma.$transaction.mockRejectedValueOnce(conflict);
    prisma.balanceMovement.findUnique.mockResolvedValueOnce({ id: 'mov-1' });

    await expect(service.credit(input)).resolves.toEqual({
      applied: false,
      alreadyApplied: true,
    });
  });

  it('la devolución usa el tipo ORDER_RELEASE y no borra el historial', async () => {
    const credit = jest.spyOn(service, 'credit').mockResolvedValue({
      applied: true,
      alreadyApplied: false,
    });

    await service.release({ ...input, idempotencyKey: 'release-1' });

    expect(credit).toHaveBeenCalledWith(
      expect.objectContaining({
        type: BalanceMovementType.ORDER_RELEASE,
        idempotencyKey: 'release-1',
      }),
    );
  });

  it('limita el historial a 100 movimientos como máximo', async () => {
    await service.getMovements('acc-1', 500);
    expect(prisma.balanceMovement.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 100 }),
    );
  });
});
