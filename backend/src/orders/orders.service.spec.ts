import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { CouponsService } from '../coupons/coupons.service';
import { RemindersService } from '../reminders/reminders.service';
import { todayChileISO } from '../common/date-range';
import { BalanceService } from '../customer-accounts/balance.service';
import { ReferralService } from '../customer-accounts/referral.service';
import { RewardsService } from '../rewards/rewards.service';

/**
 * Suma días a una fecha YYYY-MM-DD sin pasar por la zona horaria del runner:
 * el servicio compara días calendario de America/Santiago, no instantes.
 */
function addDaysISO(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

describe('OrdersService', () => {
  let service: OrdersService;
  let balanceService: any;
  let prisma: {
    $queryRaw: jest.Mock;
    $executeRaw: jest.Mock;
    $transaction: jest.Mock;
    order: { findUnique: jest.Mock; create: jest.Mock; update: jest.Mock; updateMany: jest.Mock; findMany: jest.Mock; count: jest.Mock; aggregate: jest.Mock; groupBy: jest.Mock; delete: jest.Mock; deleteMany: jest.Mock };
    customerAccount: { findUnique: jest.Mock };
    productVariant: { findMany: jest.Mock; findUnique: jest.Mock };
    customer: { update: jest.Mock; findFirst: jest.Mock };
    cashMovement: { create: jest.Mock };
    cashRegister: { findUnique: jest.Mock };
    auditLog: { create: jest.Mock };
    inventoryMovement: { create: jest.Mock; deleteMany: jest.Mock };
    orderItem: { deleteMany: jest.Mock; groupBy: jest.Mock };
    delivery: { deleteMany: jest.Mock; create: jest.Mock; findUnique: jest.Mock };
    deliveryAuditLog: { deleteMany: jest.Mock };
    metroStation: { findFirst: jest.Mock };
    coupon: { updateMany: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      $queryRaw: jest.fn(),
      $executeRaw: jest.fn(),
      $transaction: jest.fn(),
      order: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        aggregate: jest.fn(),
        groupBy: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      customerAccount: { findUnique: jest.fn() },
      productVariant: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
      },
      customer: { update: jest.fn(), findFirst: jest.fn() },
      cashMovement: { create: jest.fn() },
      cashRegister: { findUnique: jest.fn() },
      auditLog: { create: jest.fn() },
      inventoryMovement: { create: jest.fn(), deleteMany: jest.fn() },
      orderItem: { deleteMany: jest.fn(), groupBy: jest.fn() },
      delivery: { deleteMany: jest.fn(), create: jest.fn(), findUnique: jest.fn() },
      deliveryAuditLog: { deleteMany: jest.fn() },
      metroStation: { findFirst: jest.fn() },
      coupon: { updateMany: jest.fn() },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: prisma },
        { provide: CouponsService, useValue: { validateCoupon: jest.fn(), consumeCoupon: jest.fn() } },
        { provide: RemindersService, useValue: { create: jest.fn() } },
        {
          provide: BalanceService,
          useValue: {
            buildDebitWrite: jest.fn(),
            release: jest.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: ReferralService,
          useValue: { resolveActiveReferrerId: jest.fn(), freezeForOrder: jest.fn() },
        },
        {
          provide: RewardsService,
          useValue: {
            settleOrder: jest.fn().mockResolvedValue({ accrued: false }),
            reverseOrderRewards: jest.fn().mockResolvedValue({ reversed: 0 }),
          },
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    balanceService = module.get(BalanceService);
  });

  describe('findAll date filters', () => {
    it('filters delivered+paid by updated day (cierre de hoy)', async () => {
      prisma.order.findMany.mockResolvedValue([{ id: 'o1' }]);
      prisma.order.count.mockResolvedValue(1);
      const res: any = await service.findAll({
        status: 'DELIVERED',
        paymentStatus: 'CONFIRMED',
        updatedFrom: '2026-09-22',
        updatedTo: '2026-09-22',
        page: '1',
        limit: '50',
      });
      expect(prisma.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: 'DELIVERED',
            paymentStatus: 'CONFIRMED',
            updatedAt: expect.objectContaining({ gte: expect.any(Date), lte: expect.any(Date) }),
          }),
        }),
      );
      expect(res).toEqual({ data: [{ id: 'o1' }], total: 1, page: 1, limit: 50 });
    });

    it('rejects invalid updatedFrom', async () => {
      await expect(service.findAll({ updatedFrom: 'no-fecha' })).rejects.toThrow(BadRequestException);
    });

    it('busca por nº de pedido, cliente, teléfono o estación', async () => {
      prisma.order.findMany.mockResolvedValue([]);
      prisma.order.count.mockResolvedValue(0);

      await service.findAll({ search: 'lucas', page: '1', limit: '50' });

      const where = prisma.order.findMany.mock.calls[0][0].where;
      expect(where.OR).toEqual(
        expect.arrayContaining([
          { orderNumber: { contains: 'lucas', mode: 'insensitive' } },
          { customerName: { contains: 'lucas', mode: 'insensitive' } },
          { customerPhone: { contains: 'lucas' } },
          { metroStation: { contains: 'lucas', mode: 'insensitive' } },
        ]),
      );
      // El total debe usar el mismo filtro que la página.
      expect(prisma.order.count).toHaveBeenCalledWith({ where });
    });
  });

  describe('validateOrderPayload (private, tested via create)', () => {
    it('rejects empty items array', async () => {
      await expect(
        service.create({
          items: [],
          customerId: 'c1',
          customerName: 'Test',
          customerPhone: '1234567890',
          deliveryType: 'METRO',
          paymentMethod: 'EFECTIVO',
          subtotal: 1000,
          total: 1000,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects more than 100 items', async () => {
      const items = Array.from({ length: 101 }, (_, i) => ({
        productId: `p${i}`,
        variantId: `v${i}`,
        productName: `Product ${i}`,
        variantName: '',
        sku: `SKU-${i}`,
        unitPrice: 1000,
        quantity: 1,
        total: 1000,
      }));
      await expect(
        service.create({
          items,
          customerId: 'c1',
          customerName: 'Test',
          customerPhone: '1234567890',
          deliveryType: 'METRO',
          paymentMethod: 'EFECTIVO',
          subtotal: 101000,
          total: 101000,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects missing customerId', async () => {
      await expect(
        service.create({
          items: [{ productId: 'p1', variantId: 'v1', productName: 'P', variantName: '', sku: 'S', unitPrice: 1000, quantity: 1, total: 1000 }],
          customerId: '',
          customerName: 'Test',
          customerPhone: '1234567890',
          deliveryType: 'METRO',
          paymentMethod: 'EFECTIVO',
          subtotal: 1000,
          total: 1000,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects short customerName', async () => {
      await expect(
        service.create({
          items: [{ productId: 'p1', variantId: 'v1', productName: 'P', variantName: '', sku: 'S', unitPrice: 1000, quantity: 1, total: 1000 }],
          customerId: 'c1',
          customerName: 'A',
          customerPhone: '1234567890',
          deliveryType: 'METRO',
          paymentMethod: 'EFECTIVO',
          subtotal: 1000,
          total: 1000,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects mismatched totals', async () => {
      await expect(
        service.create({
          items: [{ productId: 'p1', variantId: 'v1', productName: 'P', variantName: '', sku: 'S', unitPrice: 1000, quantity: 1, total: 1000 }],
          customerId: 'c1',
          customerName: 'Test',
          customerPhone: '1234567890',
          deliveryType: 'METRO',
          paymentMethod: 'EFECTIVO',
          subtotal: 2000,
          total: 2000,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects line total mismatch', async () => {
      await expect(
        service.create({
          items: [{ productId: 'p1', variantId: 'v1', productName: 'P', variantName: '', sku: 'S', unitPrice: 1000, quantity: 2, total: 1000 }],
          customerId: 'c1',
          customerName: 'Test',
          customerPhone: '1234567890',
          deliveryType: 'METRO',
          paymentMethod: 'EFECTIVO',
          subtotal: 1000,
          total: 1000,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects negative subtotal', async () => {
      await expect(
        service.create({
          items: [{ productId: 'p1', variantId: 'v1', productName: 'P', variantName: '', sku: 'S', unitPrice: 1000, quantity: 1, total: 1000 }],
          customerId: 'c1',
          customerName: 'Test',
          customerPhone: '1234567890',
          deliveryType: 'METRO',
          paymentMethod: 'EFECTIVO',
          subtotal: -500,
          total: -500,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('saldo NutriFit', () => {
    const item = {
      productId: 'p1',
      productName: 'Whey',
      variantName: '',
      sku: 'W-1',
      unitPrice: 10000,
      quantity: 1,
      total: 10000,
    };

    const baseOrder = {
      items: [item],
      customerId: 'c1',
      customerName: 'Test User',
      customerPhone: '1234567890',
      deliveryType: 'METRO',
      paymentMethod: 'EFECTIVO',
      customerAccountId: 'acc-1',
      subtotal: 10000,
    };

    beforeEach(() => {
      prisma.$queryRaw.mockResolvedValue([{ next: 1 }]);
      prisma.order.findUnique.mockResolvedValue(null);
      prisma.customerAccount.findUnique.mockResolvedValue({
        id: 'acc-1',
        balance: 5000,
        status: 'ACTIVE',
        emailVerifiedAt: new Date('2026-11-01T00:00:00Z'),
      });
      prisma.$transaction.mockResolvedValue([
        1,
        { id: 'order-1', orderNumber: 'NF-000001' },
      ]);
    });

    it('descuenta el saldo una sola vez cuando viene incluido en discount', async () => {
      await service.create({
        ...baseOrder,
        // El checkout envía cupón + saldo en `discount` y el total ya descontado.
        discount: 2000,
        balanceApplied: 1000,
        total: 8000,
      });

      const orderData = prisma.order.create.mock.calls[0][0].data;
      expect(orderData.discount).toBe(1000);
      expect(orderData.balanceApplied).toBe(1000);
      expect(orderData.total).toBe(8000);
      expect(balanceService.buildDebitWrite).toHaveBeenCalledWith(
        expect.objectContaining({ amount: 1000 }),
      );
    });

    it('falla cerrado si el débito atómico no aplicó por saldo insuficiente', async () => {
      prisma.$transaction.mockResolvedValueOnce([
        0,
        { id: 'order-1', orderNumber: 'NF-000001' },
      ]);

      await expect(
        service.create({
          ...baseOrder,
          discount: 1000,
          balanceApplied: 1000,
          total: 9000,
        }),
      ).rejects.toThrow('Saldo NutriFit insuficiente');
      expect(prisma.order.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({ data: { status: 'CANCELLED' } }),
      );
      expect(balanceService.release).not.toHaveBeenCalled();
    });
  });

  describe('auto-creación de Delivery según el tipo de entrega', () => {
    const item = {
      productId: 'p1',
      variantId: null,
      productName: 'P',
      variantName: '',
      sku: 'S',
      unitPrice: 1000,
      quantity: 1,
      total: 1000,
    };

    beforeEach(() => {
      prisma.$queryRaw
        .mockResolvedValueOnce([{ next: 1 }])
        .mockResolvedValueOnce([{ max_num: BigInt(0) }]);
      prisma.$executeRaw.mockResolvedValue(undefined);
      prisma.order.findUnique.mockResolvedValue(null);
      prisma.productVariant.findMany.mockResolvedValue([]);
      prisma.productVariant.findUnique.mockResolvedValue(null);
      prisma.customer.findFirst = jest.fn().mockResolvedValue({ id: 'c1' });
      prisma.delivery.create = jest.fn().mockResolvedValue({ id: 'del-1' });
      prisma.delivery.findUnique = jest.fn().mockResolvedValue(null);
      prisma.metroStation.findFirst = jest.fn().mockResolvedValue(null);
    });

    it('crea la entrega para un pedido a domicilio, con la dirección y sin estación', async () => {
      prisma.$transaction.mockResolvedValue([
        { id: 'order-1', orderNumber: 'NF-000001', deliveryType: 'ENVIO_DOMICILIO' },
      ]);

      await service.create({
        items: [item],
        customerId: 'c1',
        customerName: 'Ana Pérez',
        customerPhone: '912345678',
        deliveryType: 'ENVIO_DOMICILIO',
        deliveryDetails: 'Av. Siempre Viva 742, Ñuñoa',
        paymentMethod: 'EFECTIVO',
        subtotal: 1000,
        total: 1000,
      });

      // La creación de la entrega es asíncrona (fire and forget).
      await new Promise((r) => setTimeout(r, 0));

      expect(prisma.delivery.create).toHaveBeenCalledTimes(1);
      const payload = prisma.delivery.create.mock.calls[0][0].data;
      expect(payload.deliveryType).toBe('ENVIO_DOMICILIO');
      expect(payload.address).toBe('Av. Siempre Viva 742, Ñuñoa');
      expect(payload.stationId).toBeNull();
    });

    it('no duplica la entrega si otra vía ya la creó para la orden', async () => {
      // El POS puede crear la entrega por su propio POST mientras el
      // auto-create corre en paralelo. `deliveries.orderId` es @unique, así
      // que el segundo create terminaba en P2002 y ruido en el log.
      prisma.delivery.findUnique = jest.fn().mockResolvedValue({ id: 'del-ya-existe' });
      prisma.$transaction.mockResolvedValue([
        { id: 'order-3', orderNumber: 'NF-000003', deliveryType: 'ENVIO_DOMICILIO' },
      ]);

      await service.create({
        items: [item],
        customerId: 'c1',
        customerName: 'Ana Pérez',
        customerPhone: '912345678',
        deliveryType: 'ENVIO_DOMICILIO',
        deliveryDetails: 'Av. Siempre Viva 742, Ñuñoa',
        paymentMethod: 'EFECTIVO',
        subtotal: 1000,
        total: 1000,
      });

      await new Promise((r) => setTimeout(r, 0));

      expect(prisma.delivery.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { orderId: 'order-3' } }),
      );
      expect(prisma.delivery.create).not.toHaveBeenCalled();
    });

    it('trata un P2002 como carrera, no como error', async () => {
      // Si la verificación previa pasa pero otra petición gana la carrera,
      // Prisma lanza P2002. No debe quedar como ERROR en el log.
      prisma.$transaction.mockResolvedValue([
        { id: 'order-4', orderNumber: 'NF-000004', deliveryType: 'ENVIO_DOMICILIO' },
      ]);
      const p2002: any = new Error('Unique constraint failed on the fields: (`orderId`)');
      p2002.code = 'P2002';
      prisma.delivery.create = jest.fn().mockRejectedValue(p2002);
      const errorSpy = jest.spyOn((service as any).logger, 'error').mockImplementation(() => undefined);

      await service.create({
        items: [item],
        customerId: 'c1',
        customerName: 'Ana Pérez',
        customerPhone: '912345678',
        deliveryType: 'ENVIO_DOMICILIO',
        deliveryDetails: 'Av. Siempre Viva 742, Ñuñoa',
        paymentMethod: 'EFECTIVO',
        subtotal: 1000,
        total: 1000,
      });

      await new Promise((r) => setTimeout(r, 0));

      expect(errorSpy).not.toHaveBeenCalled();
      errorSpy.mockRestore();
    });

    it('no crea entrega para un retiro en tienda', async () => {
      prisma.$transaction.mockResolvedValue([
        { id: 'order-2', orderNumber: 'NF-000002', deliveryType: 'RETIRO_TIENDA' },
      ]);

      await service.create({
        items: [item],
        customerId: 'c1',
        customerName: 'Ana Pérez',
        customerPhone: '912345678',
        deliveryType: 'RETIRO_TIENDA',
        paymentMethod: 'EFECTIVO',
        subtotal: 1000,
        total: 1000,
      });

      await new Promise((r) => setTimeout(r, 0));

      expect(prisma.delivery.create).not.toHaveBeenCalled();
    });
  });

  describe('generateOrderNumber (private, tested via behavior)', () => {
    it('generates sequential NF-XXXXXX format', async () => {
      // Mock the counter to return sequential numbers
      prisma.$queryRaw
        .mockResolvedValueOnce([{ next: 1 }])
        .mockResolvedValueOnce([{ max_num: BigInt(0) }]);
      prisma.$executeRaw.mockResolvedValue(undefined);
      prisma.order.findUnique.mockResolvedValue(null);
      prisma.productVariant.findMany.mockResolvedValue([]);
      prisma.$transaction.mockResolvedValue([{ id: 'order-1', orderNumber: 'NF-000001' }]);
      prisma.productVariant.findUnique.mockResolvedValue(null);

      const result = await service.create({
        items: [{ productId: 'p1', variantId: null, productName: 'P', variantName: '', sku: 'S', unitPrice: 1000, quantity: 1, total: 1000 }],
        customerId: 'c1',
        customerName: 'Test User',
        customerPhone: '1234567890',
        deliveryType: 'METRO',
        paymentMethod: 'EFECTIVO',
        subtotal: 1000,
        total: 1000,
      });

      expect(result.orderNumber).toMatch(/^NF-\d{6}$/);
    });

    it('retries on P2002 collision', async () => {
      const collisionError = new Error('Unique constraint') as any;
      collisionError.code = 'P2002';

      prisma.$queryRaw
        .mockResolvedValueOnce([{ next: 1 }])
        .mockResolvedValueOnce([{ next: 2 }]);
      prisma.$executeRaw.mockResolvedValue(undefined);
      prisma.order.findUnique.mockResolvedValue(null);
      prisma.productVariant.findMany.mockResolvedValue([]);

      let callCount = 0;
      prisma.$transaction.mockImplementation(async (fns: any[]) => {
        callCount++;
        if (callCount === 1) throw collisionError;
        return [{ id: 'order-2', orderNumber: 'NF-000002' }];
      });
      prisma.productVariant.findUnique.mockResolvedValue(null);

      const result = await service.create({
        items: [{ productId: 'p1', variantId: null, productName: 'P', variantName: '', sku: 'S', unitPrice: 1000, quantity: 1, total: 1000 }],
        customerId: 'c1',
        customerName: 'Test User',
        customerPhone: '1234567890',
        deliveryType: 'METRO',
        paymentMethod: 'EFECTIVO',
        subtotal: 1000,
        total: 1000,
      });

      expect(result.orderNumber).toMatch(/^NF-\d{6}$/);
      expect(callCount).toBe(2);
    });
  });

  describe('stock validation', () => {
    it('rejects when variant has insufficient stock', async () => {
      prisma.$executeRaw.mockResolvedValue(undefined);
      prisma.order.findUnique.mockResolvedValue(null);
      prisma.productVariant.findMany.mockResolvedValue([
        {
          id: 'v1',
          variantName: '2kg',
          physicalStock: 5,
          reservedStock: 0,
          price: 30000,
          costPrice: 20000,
          product: { id: 'p1', name: 'Whey', basePrice: 30000, costPrice: 20000 },
        },
      ]);

      await expect(
        service.create({
          items: [{ productId: 'p1', variantId: 'v1', productName: 'Whey', variantName: '2kg', sku: 'W-2K', unitPrice: 30000, quantity: 10, total: 300000 }],
          customerId: 'c1',
          customerName: 'Test User',
          customerPhone: '1234567890',
          deliveryType: 'METRO',
          paymentMethod: 'EFECTIVO',
          subtotal: 300000,
          total: 300000,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('permite venta POS sin stock cuando hay createdById', async () => {
      prisma.$queryRaw.mockResolvedValue([{ next: 1 }]);
      prisma.$executeRaw.mockResolvedValue(undefined);
      prisma.order.findUnique.mockResolvedValue(null);
      prisma.productVariant.findMany.mockResolvedValue([
        {
          id: 'v1',
          variantName: '2kg',
          physicalStock: 0,
          reservedStock: 0,
          price: 30000,
          costPrice: 20000,
          product: { id: 'p1', name: 'Whey', basePrice: 30000, costPrice: 20000 },
        },
      ]);
      prisma.$transaction.mockResolvedValue([{ id: 'order-1', orderNumber: 'NF-000001' }]);

      const result = await service.create({
        items: [{ productId: 'p1', variantId: 'v1', productName: 'Whey', variantName: '2kg', sku: 'W-2K', unitPrice: 30000, quantity: 10, total: 300000 }],
        customerId: 'c1',
        customerName: 'Test User',
        customerPhone: '1234567890',
        deliveryType: 'RETIRO_TIENDA',
        paymentMethod: 'EFECTIVO',
        subtotal: 300000,
        total: 300000,
        createdById: 'seller-1',
      });

      expect(result).toBeDefined();
      expect(prisma.order.create).toHaveBeenCalled();
    });

    it('accepts when stock is sufficient', async () => {
      prisma.$queryRaw.mockResolvedValue([{ next: 1 }]);
      prisma.$executeRaw.mockResolvedValue(undefined);
      prisma.order.findUnique.mockResolvedValue(null);
      prisma.productVariant.findMany
        .mockResolvedValueOnce([
          {
            id: 'v1',
            variantName: '2kg',
            physicalStock: 10,
            reservedStock: 0,
            price: 30000,
            costPrice: 20000,
            product: { id: 'p1', name: 'Whey', basePrice: 30000, costPrice: 20000 },
          },
        ])
        .mockResolvedValueOnce([
          { id: 'v1', reservedStock: 2, physicalStock: 10, variantName: '2kg' },
        ]);
      prisma.$transaction.mockResolvedValue([{ id: 'order-1', orderNumber: 'NF-000001' }]);

      const result = await service.create({
        items: [{ productId: 'p1', variantId: 'v1', productName: 'Whey', variantName: '2kg', sku: 'W-2K', unitPrice: 30000, quantity: 2, total: 60000 }],
        customerId: 'c1',
        customerName: 'Test User',
        customerPhone: '1234567890',
        deliveryType: 'METRO',
        paymentMethod: 'EFECTIVO',
        subtotal: 60000,
        total: 60000,
      });

      expect(result).toBeDefined();
    });

    it('rejects price mismatch from DB price', async () => {
      prisma.order.findUnique.mockResolvedValue(null);
      prisma.productVariant.findMany.mockResolvedValue([
        {
          id: 'v1',
          variantName: '2kg',
          physicalStock: 10,
          reservedStock: 0,
          price: 30000,
          costPrice: 20000,
          product: { id: 'p1', name: 'Whey', basePrice: 30000, costPrice: 20000 },
        },
      ]);

      await expect(
        service.create({
          items: [{ productId: 'p1', variantId: 'v1', productName: 'Whey', variantName: '2kg', sku: 'W-2K', unitPrice: 25000, quantity: 1, total: 25000 }],
          customerId: 'c1',
          customerName: 'Test User',
          customerPhone: '1234567890',
          deliveryType: 'METRO',
          paymentMethod: 'EFECTIVO',
          subtotal: 25000,
          total: 25000,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('idempotency', () => {
    it('returns existing order when idempotencyKey matches', async () => {
      const existingOrder = {
        id: 'existing-1',
        orderNumber: 'NF-000099',
        customer: { id: 'c1' },
        items: [],
      };
      prisma.order.findUnique.mockResolvedValue(existingOrder);

      const result = await service.create({
        idempotencyKey: 'test-key-123',
        items: [{ productId: 'p1', variantId: null, productName: 'P', variantName: '', sku: 'S', unitPrice: 1000, quantity: 1, total: 1000 }],
        customerId: 'c1',
        customerName: 'Test User',
        customerPhone: '1234567890',
        deliveryType: 'METRO',
        paymentMethod: 'EFECTIVO',
        subtotal: 1000,
        total: 1000,
      });

      expect(result.id).toBe('existing-1');
      expect(prisma.order.create).not.toHaveBeenCalled();
    });
  });

  describe('payment validation', () => {
    it('rejects invalid payment method', async () => {
      await expect(
        service.create({
          items: [{ productId: 'p1', variantId: null, productName: 'P', variantName: '', sku: 'S', unitPrice: 1000, quantity: 1, total: 1000 }],
          customerId: 'c1',
          customerName: 'Test User',
          customerPhone: '1234567890',
          deliveryType: 'METRO',
          paymentMethod: 'BITCOIN',
          subtotal: 1000,
          total: 1000,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('accepts valid payment methods', async () => {
      prisma.$queryRaw.mockResolvedValue([{ next: 1 }]);
      prisma.$executeRaw.mockResolvedValue(undefined);
      prisma.order.findUnique.mockResolvedValue(null);
      prisma.productVariant.findMany.mockResolvedValue([]);
      prisma.$transaction.mockResolvedValue([{ id: 'order-1', orderNumber: 'NF-000001' }]);
      prisma.productVariant.findUnique.mockResolvedValue(null);

      const result = await service.create({
        items: [{ productId: 'p1', variantId: null, productName: 'P', variantName: '', sku: 'S', unitPrice: 1000, quantity: 1, total: 1000 }],
        customerId: 'c1',
        customerName: 'Test User',
        customerPhone: '1234567890',
        deliveryType: 'METRO',
        paymentMethod: 'TRANSFERENCIA',
        subtotal: 1000,
        total: 1000,
      });

      expect(result).toBeDefined();
    });
  });

  describe('delivery type validation', () => {
    it('rejects invalid delivery type', async () => {
      await expect(
        service.create({
          items: [{ productId: 'p1', variantId: null, productName: 'P', variantName: '', sku: 'S', unitPrice: 1000, quantity: 1, total: 1000 }],
          customerId: 'c1',
          customerName: 'Test User',
          customerPhone: '1234567890',
          deliveryType: 'DRONE',
          paymentMethod: 'EFECTIVO',
          subtotal: 1000,
          total: 1000,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('deleteOrder', () => {
    it('rejects deleting non-existent order', async () => {
      prisma.order.findUnique.mockResolvedValue(null);
      await expect(service.deleteOrder('nonexistent')).rejects.toThrow(NotFoundException);
    });

    it('rejects deleting paid orders', async () => {
      prisma.order.findUnique.mockResolvedValue({
        id: 'o1',
        status: 'PAID',
        items: [],
      });
      await expect(service.deleteOrder('o1')).rejects.toThrow(BadRequestException);
    });

    it('allows deleting pending orders', async () => {
      prisma.order.findUnique.mockResolvedValue({
        id: 'o1',
        status: 'PENDING',
        items: [{ variantId: 'v1', quantity: 2 }],
      });
      prisma.$transaction.mockResolvedValue(undefined);

      const result = await service.deleteOrder('o1');
      expect(result.deleted).toBe(true);
    });
  });

  describe('concurrent payment guard', () => {
    const pendingOrder: any = {
      id: 'o1',
      status: 'PENDING',
      paymentStatus: 'PENDING',
      items: [],
      total: 10000,
      orderNumber: 'NF-000001',
      customerId: 'c1',
      customerName: 'Test',
    };
    const p2025 = Object.assign(new Error('No record found'), { code: 'P2025' });

    it('updateStatus→PAID loser gets friendly error and conditional write', async () => {
      prisma.order.findUnique
        .mockResolvedValueOnce(pendingOrder)
        .mockResolvedValueOnce({ paymentStatus: 'CONFIRMED' });
      prisma.$transaction.mockRejectedValueOnce(p2025);

      await expect(service.updateStatus('o1', 'PAID')).rejects.toThrow(
        'El pago ya fue confirmado por otra operación',
      );
      expect(prisma.order.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            id: 'o1',
            paymentStatus: { not: 'CONFIRMED' },
          }),
        }),
      );
    });

    it('confirmPayment loser gets friendly error', async () => {
      prisma.order.findUnique
        .mockResolvedValueOnce(pendingOrder)
        .mockResolvedValueOnce({ paymentStatus: 'CONFIRMED', status: 'PAID' });
      prisma.$transaction.mockRejectedValueOnce(p2025);

      await expect(
        service.confirmPayment('o1', { paymentMethod: 'EFECTIVO' }),
      ).rejects.toThrow('El pago ya fue confirmado por otra operación');
    });

    it('confirmPayment rethrows original error when order is gone', async () => {
      prisma.order.findUnique
        .mockResolvedValueOnce(pendingOrder)
        .mockResolvedValueOnce(null);
      prisma.$transaction.mockRejectedValueOnce(p2025);

      await expect(
        service.confirmPayment('o1', { paymentMethod: 'EFECTIVO' }),
      ).rejects.toThrow('Orden no encontrada');
    });
  });

  describe('scheduled orders (agendados)', () => {
    const basePayload = (extra: any = {}) => ({
      items: [{ productId: 'p1', variantId: 'v1', productName: 'Whey', variantName: '2kg', sku: 'W-2K', unitPrice: 30000, quantity: 1, total: 30000 }],
      customerId: 'c1',
      customerName: 'Test User',
      customerPhone: '1234567890',
      deliveryType: 'METRO',
      paymentMethod: 'EFECTIVO',
      subtotal: 30000,
      total: 30000,
      ...extra,
    });
    const mockVariantOk = () => {
      prisma.productVariant.findMany
        .mockResolvedValueOnce([
          {
            id: 'v1',
            variantName: '2kg',
            physicalStock: 10,
            reservedStock: 0,
            price: 30000,
            costPrice: 20000,
            product: { id: 'p1', name: 'Whey', basePrice: 30000, costPrice: 20000 },
          },
        ])
        .mockResolvedValueOnce([
          { id: 'v1', reservedStock: 1, physicalStock: 10, variantName: '2kg' },
        ]);
    };
    const mockCreateInfra = () => {
      prisma.$queryRaw.mockResolvedValue([{ next: 1 }]);
      prisma.$executeRaw.mockResolvedValue(undefined);
      prisma.order.findUnique.mockResolvedValue(null);
      prisma.$transaction.mockResolvedValue([{ id: 'order-1', orderNumber: 'NF-000001' }]);
    };

    it('creates AGENDADO with future scheduledAt', async () => {
      mockCreateInfra();
      mockVariantOk();
      // Fecha en el calendario de Chile: con `new Date()` local, el runner en UTC
      // de noche calcula un día distinto al del servicio (F-31).
      const future = addDaysISO(todayChileISO(), 2);

      await service.create(basePayload({ scheduledAt: future }));

      const data = prisma.order.create.mock.calls[0][0].data;
      expect(data.status).toBe('AGENDADO');
      expect(data.scheduledAt).toBeInstanceOf(Date);
    });

    it('same-day scheduledAt stays PENDING', async () => {
      mockCreateInfra();
      mockVariantOk();
      const today = todayChileISO();

      await service.create(basePayload({ scheduledAt: today }));

      const data = prisma.order.create.mock.calls[0][0].data;
      expect(data.status).toBe('PENDING');
    });

    it('rejects past scheduledAt', async () => {
      await expect(service.create(basePayload({ scheduledAt: '2020-01-01' }))).rejects.toThrow(
        'No se puede agendar en una fecha pasada',
      );
    });

    it('rejects invalid scheduledAt', async () => {
      await expect(service.create(basePayload({ scheduledAt: 'no-es-fecha' }))).rejects.toThrow(
        'scheduledAt inválido',
      );
    });

    it('AGENDADO→CONFIRMED sets soldAt and decrements stock', async () => {
      prisma.order.findUnique.mockResolvedValue({
        id: 'o1',
        status: 'AGENDADO',
        paymentStatus: 'PENDING',
        items: [{ variantId: 'v1', quantity: 2 }],
        total: 60000,
        orderNumber: 'NF-000001',
        customerId: 'c1',
      });
      const soldDate = new Date();
      prisma.$transaction.mockResolvedValue([{}, { id: 'o1', status: 'CONFIRMED', soldAt: soldDate }]);

      const updated: any = await service.updateStatus('o1', 'CONFIRMED' as any);

      expect(prisma.$executeRaw).toHaveBeenCalled();
      expect(prisma.order.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: 'CONFIRMED', soldAt: expect.any(Date) }),
        }),
      );
      expect(updated.soldAt).toEqual(soldDate);
    });
  });

  describe('confirmPayment cash movement', () => {
    const paidOrder: any = {
      id: 'o1',
      status: 'CONFIRMED',
      paymentStatus: 'PENDING',
      items: [],
      total: 50000,
      orderNumber: 'NF-000001',
      customerId: 'c1',
      cashRegisterId: 'r1',
    };

    it('includes INCOME movement inside the tx for EFECTIVO with register', async () => {
      prisma.order.findUnique
        .mockResolvedValueOnce(paidOrder)
        .mockResolvedValueOnce({ ...paidOrder, paymentStatus: 'CONFIRMED', status: 'PAID' });
      prisma.$transaction.mockResolvedValue([]);

      await service.confirmPayment('o1', { paymentMethod: 'EFECTIVO' }, 'u1');

      expect(prisma.cashMovement.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            registerId: 'r1',
            type: 'INCOME',
            amount: 50000,
            orderId: 'o1',
          }),
        }),
      );
    });

    it('skips movement without register or non-cash method', async () => {
      prisma.order.findUnique
        .mockResolvedValueOnce({ ...paidOrder, cashRegisterId: null })
        .mockResolvedValueOnce({ ...paidOrder, paymentStatus: 'CONFIRMED', status: 'PAID' });
      prisma.$transaction.mockResolvedValue([]);

      await service.confirmPayment('o1', { paymentMethod: 'TRANSFERENCIA' }, 'u1');

      expect(prisma.cashMovement.create).not.toHaveBeenCalled();
    });
  });

  describe('returnOrder', () => {
    const deliveredOrder: any = {
      id: 'o1',
      status: 'DELIVERED',
      paymentStatus: 'CONFIRMED',
      paymentMethod: 'EFECTIVO',
      items: [{ variantId: 'v1', quantity: 2 }],
      total: 60000,
      orderNumber: 'NF-000001',
      customerId: 'c1',
      cashRegisterId: 'r1',
    };

    it('reverses stock, payment, counters and cash in one tx', async () => {
      prisma.order.findUnique
        .mockResolvedValueOnce(deliveredOrder)
        .mockResolvedValueOnce({ ...deliveredOrder, status: 'RETURNED', paymentStatus: 'REFUNDED' });
      prisma.cashRegister.findUnique.mockResolvedValue({ isOpen: true });
      prisma.productVariant.findMany.mockResolvedValue([{ id: 'v1', physicalStock: 12 }]);
      prisma.inventoryMovement.create.mockResolvedValue({});
      prisma.$transaction.mockResolvedValue([]);

      const res: any = await service.returnOrder('o1', { reason: 'No le gustó' }, 'u1');

      expect(prisma.$executeRaw).toHaveBeenCalled();
      expect(prisma.order.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            id: 'o1',
            status: { in: ['PAID', 'DELIVERED'] },
            paymentStatus: 'CONFIRMED',
          }),
          data: expect.objectContaining({ status: 'RETURNED', paymentStatus: 'REFUNDED' }),
        }),
      );
      expect(prisma.customer.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            totalSpent: { decrement: 60000 },
            totalOrders: { decrement: 1 },
          }),
        }),
      );
      expect(prisma.cashMovement.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ registerId: 'r1', type: 'EXPENSE', amount: 60000, orderId: 'o1' }),
        }),
      );
      expect(res.cashReversed).toBe(true);
    });

    it('succeeds without cash reversal when register is closed', async () => {
      prisma.order.findUnique
        .mockResolvedValueOnce(deliveredOrder)
        .mockResolvedValueOnce({ ...deliveredOrder, status: 'RETURNED', paymentStatus: 'REFUNDED' });
      prisma.cashRegister.findUnique.mockResolvedValue({ isOpen: false });
      prisma.productVariant.findMany.mockResolvedValue([]);
      prisma.inventoryMovement.create.mockResolvedValue({});
      prisma.$transaction.mockResolvedValue([]);

      const res: any = await service.returnOrder('o1', {}, 'u1');

      expect(res.cashReversed).toBe(false);
      expect(prisma.cashMovement.create).not.toHaveBeenCalled();
    });

    it('rejects unpaid, already-returned and lost races', async () => {
      prisma.order.findUnique.mockResolvedValue({ ...deliveredOrder, status: 'PENDING', paymentStatus: 'PENDING' });
      await expect(service.returnOrder('o1', {}, 'u1')).rejects.toThrow('pagadas o entregadas');

      prisma.order.findUnique.mockResolvedValue({ ...deliveredOrder, status: 'RETURNED', paymentStatus: 'REFUNDED' });
      await expect(service.returnOrder('o1', {}, 'u1')).rejects.toThrow('ya fue devuelta');

      const p2025 = Object.assign(new Error('No record found'), { code: 'P2025' });
      prisma.order.findUnique
        .mockResolvedValueOnce(deliveredOrder)
        .mockResolvedValueOnce({ status: 'RETURNED', paymentStatus: 'REFUNDED' });
      prisma.cashRegister.findUnique.mockResolvedValue({ isOpen: true });
      prisma.$transaction.mockRejectedValueOnce(p2025);
      await expect(service.returnOrder('o1', {}, 'u1')).rejects.toThrow('ya fue devuelta por otra operación');
    });
  });
});
