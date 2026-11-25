import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { DeliveryService } from './delivery.service';
import { PrismaService } from '../prisma/prisma.service';
import { DeliveryStatus, DeliveryType } from '@prisma/client';
import { buildDeliveryWhere } from './delivery-filters';

jest.mock('../todoist/todoist.service', () => ({
  TodoistService: jest.fn().mockImplementation(() => ({
    isReady: jest.fn().mockReturnValue(false),
    createDeliveryTask: jest.fn().mockResolvedValue(null),
    updateDeliveryTask: jest.fn().mockResolvedValue(true),
    closeDeliveryTask: jest.fn().mockResolvedValue(true),
    deleteDeliveryTask: jest.fn().mockResolvedValue(true),
  })),
}));

jest.mock('./notification.service', () => ({
  NotificationService: jest.fn().mockImplementation(() => ({
    buildDeliveryStatusMessage: jest.fn().mockReturnValue('test message'),
    getWhatsAppUrl: jest.fn().mockReturnValue('https://wa.me/test'),
    logNotification: jest.fn(),
  })),
}));

describe('DeliveryService', () => {
  let service: DeliveryService;
  let prismaMock: any;
  let pushMock: { broadcast: jest.Mock; sendToUser: jest.Mock };

  const mockDelivery = {
    id: 'del-1',
    orderId: 'ord-1',
    customerId: 'cust-1',
    deliveryType: DeliveryType.METRO,
    stationId: 'station-1',
    address: null,
    deliveryDate: new Date('2026-09-05'),
    windowStart: '17:00',
    windowEnd: '17:30',
    meetingPoint: 'Acceso principal',
    notes: null,
    status: DeliveryStatus.CREATED,
    deliveryCode: '5832',
    calendarEventId: null,
    routeId: null,
    routeSequence: null,
    assignedTo: null,
    confirmedAt: null,
    startedAt: null,
    arrivedAt: null,
    deliveredAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    prismaMock = {
      delivery: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
        groupBy: jest.fn(),
      },
      metroStation: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
      },
      deliverySettings: {
        findMany: jest.fn(),
      },
      deliveryAuditLog: {
        create: jest.fn(),
        findFirst: jest.fn(),
      },
      user: {
        findMany: jest.fn().mockResolvedValue([]),
      },
    };
    // Valores por defecto para las consultas nuevas del panel: cada describe
    // puede sobrescribirlos con mockResolvedValueOnce.
    prismaMock.delivery.findMany.mockResolvedValue([]);
    prismaMock.delivery.groupBy.mockResolvedValue([]);

    pushMock = {
      broadcast: jest.fn().mockResolvedValue({ sent: 1, total: 1 }),
      sendToUser: jest.fn().mockResolvedValue({ sent: 1, total: 1 }),
    };

    const { NotificationService } = require('./notification.service');
    const { TodoistService } = require('../todoist/todoist.service');
    const { PushService } = require('../push/push.service');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeliveryService,
        { provide: PrismaService, useValue: prismaMock },
        NotificationService,
        TodoistService,
        { provide: PushService, useValue: pushMock },
      ],
    }).compile();

    service = module.get<DeliveryService>(DeliveryService);
  });

  describe('create', () => {
    it('should create a delivery successfully', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue(null);
      prismaMock.metroStation.findUnique.mockResolvedValue({ id: 'station-1', active: true, deliveryEnabled: true });
      prismaMock.deliverySettings.findMany.mockResolvedValue([
        { key: 'maximum_orders_per_slot', value: 10 },
      ]);
      prismaMock.delivery.count.mockResolvedValue(3);
      prismaMock.delivery.create.mockResolvedValue(mockDelivery);
      prismaMock.deliveryAuditLog.create.mockResolvedValue({});

      const result = await service.create({
        orderId: 'ord-1',
        customerId: 'cust-1',
        deliveryType: DeliveryType.METRO,
        stationId: 'station-1',
        deliveryDate: '2026-09-05',
        windowStart: '17:00',
        windowEnd: '17:30',
      });

      expect(result.deliveryCode).toBeDefined();
      expect(result.status).toBe(DeliveryStatus.CREATED);
      expect(prismaMock.delivery.create).toHaveBeenCalled();
    });

    it('should return existing delivery instead of rejecting duplicate (idempotent)', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue(mockDelivery);

      const result = await service.create({ orderId: 'ord-1', customerId: 'cust-1', deliveryType: DeliveryType.METRO });

      expect(result.id).toBe('del-1');
      expect(prismaMock.delivery.create).not.toHaveBeenCalled();
    });

    it('guarda el día de entrega como calendario Chile, no como UTC-medianoche', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue(null);
      prismaMock.metroStation.findUnique.mockResolvedValue({ id: 'station-1', active: true, deliveryEnabled: true });
      prismaMock.deliverySettings.findMany.mockResolvedValue([{ key: 'maximum_orders_per_slot', value: 10 }]);
      prismaMock.delivery.count.mockResolvedValue(0);
      prismaMock.delivery.create.mockResolvedValue(mockDelivery);

      await service.create({
        orderId: 'ord-1',
        customerId: 'cust-1',
        deliveryType: DeliveryType.METRO,
        stationId: 'station-1',
        deliveryDate: '2026-11-18',
        windowStart: '17:00',
        windowEnd: '17:30',
      });

      const payload = prismaMock.delivery.create.mock.calls[0][0].data;
      expect(payload.deliveryDay).toBe('2026-11-18');
      expect(payload.deliveryDate.toISOString()).toBe('2026-11-18T03:00:00.000Z');
    });

    it('should reject inactive station', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue(null);
      prismaMock.metroStation.findUnique.mockResolvedValue({ id: 'station-1', active: false, deliveryEnabled: true });

      await expect(
        service.create({ orderId: 'ord-1', customerId: 'cust-1', deliveryType: DeliveryType.METRO, stationId: 'station-1' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject when slot is full', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue(null);
      prismaMock.metroStation.findUnique.mockResolvedValue({ id: 'station-1', active: true, deliveryEnabled: true });
      prismaMock.deliverySettings.findMany.mockResolvedValue([
        { key: 'maximum_orders_per_slot', value: 2 },
      ]);
      prismaMock.delivery.count.mockResolvedValue(2);

      await expect(
        service.create({
          orderId: 'ord-1',
          customerId: 'cust-1',
          deliveryType: DeliveryType.METRO,
          stationId: 'station-1',
          deliveryDate: '2026-09-05',
          windowStart: '17:00',
          windowEnd: '17:30',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('updateStatus', () => {
    it('should transition CREATED → PAYMENT_CONFIRMED', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue({ ...mockDelivery, status: DeliveryStatus.CREATED });
      prismaMock.delivery.update.mockResolvedValue({ ...mockDelivery, status: DeliveryStatus.PAYMENT_CONFIRMED });
      prismaMock.deliveryAuditLog.create.mockResolvedValue({});

      const result = await service.updateStatus('del-1', DeliveryStatus.PAYMENT_CONFIRMED);
      expect(result.status).toBe(DeliveryStatus.PAYMENT_CONFIRMED);
    });

    it('should reject invalid transition CREATED → DELIVERED', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue({ ...mockDelivery, status: DeliveryStatus.CREATED });

      await expect(
        service.updateStatus('del-1', DeliveryStatus.DELIVERED),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject transition on non-existent delivery', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue(null);

      await expect(
        service.updateStatus('nonexistent', DeliveryStatus.DELIVERED),
      ).rejects.toThrow(NotFoundException);
    });

    it('should allow full flow: CREATED → PAYMENT_CONFIRMED → PREPARING → READY → SCHEDULED → CONFIRMATION_PENDING → CONFIRMED → IN_ROUTE → ARRIVED → DELIVERED', async () => {
      const flow = [
        DeliveryStatus.PAYMENT_CONFIRMED,
        DeliveryStatus.PREPARING,
        DeliveryStatus.READY,
        DeliveryStatus.SCHEDULED,
        DeliveryStatus.CONFIRMATION_PENDING,
        DeliveryStatus.CONFIRMED,
        DeliveryStatus.IN_ROUTE,
        DeliveryStatus.ARRIVED,
        DeliveryStatus.DELIVERED,
      ];

      let currentStatus: DeliveryStatus = DeliveryStatus.CREATED;
      for (const nextStatus of flow) {
        prismaMock.delivery.findUnique.mockResolvedValue({ ...mockDelivery, status: currentStatus });
        prismaMock.delivery.update.mockResolvedValue({ ...mockDelivery, status: nextStatus });
        prismaMock.deliveryAuditLog.create.mockResolvedValue({});

        const result = await service.updateStatus('del-1', nextStatus);
        expect(result.status).toBe(nextStatus);
        currentStatus = nextStatus;
      }
    });
  });

  describe('verifyCode', () => {
    it('should verify correct code', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue({ ...mockDelivery, status: DeliveryStatus.ARRIVED, deliveryCode: '5832' });
      prismaMock.delivery.update.mockResolvedValue({ ...mockDelivery, status: DeliveryStatus.DELIVERED });
      prismaMock.deliveryAuditLog.create.mockResolvedValue({});

      const result = await service.verifyCode('del-1', '5832');
      expect(result.status).toBe(DeliveryStatus.DELIVERED);
    });

    it('should reject incorrect code', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue({ ...mockDelivery, deliveryCode: '5832' });

      await expect(service.verifyCode('del-1', '9999')).rejects.toThrow(BadRequestException);
    });

    it('should block after 8 failed attempts', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue({ ...mockDelivery, deliveryCode: '5832' });

      for (let i = 0; i < 8; i++) {
        await expect(service.verifyCode('del-block', '0000')).rejects.toThrow('Código de entrega incorrecto');
      }
      await expect(service.verifyCode('del-block', '0000')).rejects.toThrow('Demasiados intentos');
    });

    it('should reject malformed codes without counting them as full attempts', async () => {
      await expect(service.verifyCode('del-1', '12')).rejects.toThrow('Código inválido');
    });
  });

  describe('getSlots', () => {
    it('should return time slots with availability', async () => {
      prismaMock.deliverySettings.findMany.mockResolvedValue([
        { key: 'delivery_start_time', value: '10:00' },
        { key: 'delivery_end_time', value: '12:00' },
        { key: 'slot_interval_minutes', value: 60 },
        { key: 'maximum_orders_per_slot', value: 5 },
      ]);
      prismaMock.delivery.findMany.mockResolvedValue([
        { windowStart: '10:00' },
        { windowStart: '10:00' },
      ]);

      const slots = await service.getSlots('2026-09-05');

      expect(slots).toHaveLength(2);
      expect(slots[0]).toEqual({ start: '10:00', end: '11:00', available: true, count: 2, max: 5 });
      expect(slots[1]).toEqual({ start: '11:00', end: '12:00', available: true, count: 0, max: 5 });
    });

    it('should mark full slots as unavailable', async () => {
      prismaMock.deliverySettings.findMany.mockResolvedValue([
        { key: 'delivery_start_time', value: '10:00' },
        { key: 'delivery_end_time', value: '12:00' },
        { key: 'slot_interval_minutes', value: 60 },
        { key: 'maximum_orders_per_slot', value: 2 },
      ]);
      prismaMock.delivery.findMany.mockResolvedValue([
        { windowStart: '10:00' },
        { windowStart: '10:00' },
        { windowStart: '10:00' },
      ]);

      const slots = await service.getSlots('2026-09-05');

      expect(slots[0].available).toBe(false);
      expect(slots[0].count).toBe(3);
    });
  });

  describe('getStats', () => {
    it('should return delivery statistics', async () => {
      const today = new Date();
      prismaMock.delivery.count
        .mockResolvedValueOnce(5) // today
        .mockResolvedValueOnce(12) // week
        .mockResolvedValueOnce(30); // month
      prismaMock.delivery.groupBy
        .mockResolvedValueOnce([{ status: DeliveryStatus.CONFIRMED, _count: { id: 3 } }]) // byStatus
        .mockResolvedValueOnce([{ stationId: 's1', _count: { id: 5 } }]) // topStations
        .mockResolvedValueOnce([{ stationId: 's1', _count: { id: 5 } }]); // stationCounts
      prismaMock.metroStation.findMany.mockResolvedValue([{ id: 's1', line: 'L1', lineName: 'Línea 1' }]);
      prismaMock.metroStation.findUnique.mockResolvedValue({ id: 's1', line: 'L1', lineName: 'Línea 1' });

      const stats = await service.getStats();

      expect(stats).toBeDefined();
      expect(stats.today).toBe(5);
      expect(stats.week).toBe(12);
      expect(stats.month).toBe(30);
      expect(stats.byStatus[DeliveryStatus.CONFIRMED]).toBe(3);
      expect(stats.topStations).toHaveLength(1);
    });
  });

  describe('getCounters', () => {
    it('deriva los contadores del mismo where que la tabla', async () => {
      prismaMock.delivery.groupBy
        .mockResolvedValueOnce([
          { status: DeliveryStatus.SCHEDULED, _count: { id: 3 } },
          { status: DeliveryStatus.DELIVERED, _count: { id: 2 } },
        ]) // hoy
        .mockResolvedValueOnce([
          { status: DeliveryStatus.SCHEDULED, _count: { id: 7 } },
          { status: DeliveryStatus.DELIVERED, _count: { id: 5 } },
        ]) // semana
        .mockResolvedValueOnce([]); // carga por repartidor
      prismaMock.delivery.count.mockResolvedValue(4); // vencidos y sin asignar

      const counters = await service.getCounters();

      expect(counters.hoy.total).toBe(5);
      expect(counters.hoy.pendientes).toBe(3);
      expect(counters.hoy.entregados).toBe(2);
      expect(counters.hoy.noEntregados).toBe(0);
      expect(counters.semana.total).toBe(12);
      expect(counters.semana.entregados).toBe(5);
      expect(counters.vencidos).toBe(4);
      expect(counters.kpis.vencidos).toBe(4);
      expect(counters.kpis.sinAsignar).toBe(4);
      expect(counters.despacho.sinAsignar).toBe(4);
      expect(counters.despacho.porRepartidor).toEqual([]);

      const hoyWhere = prismaMock.delivery.groupBy.mock.calls[0][0].where;
      expect(hoyWhere).toEqual(buildDeliveryWhere({ day: counters.hoy.dia }));
      const vencidosWhere = prismaMock.delivery.count.mock.calls[0][0].where;
      expect(vencidosWhere).toEqual(buildDeliveryWhere({ vencidos: true }));
      expect(counters.hoy.dia).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('no suma los vencidos a los pendientes de hoy', async () => {
      prismaMock.delivery.groupBy
        .mockResolvedValueOnce([{ status: DeliveryStatus.SCHEDULED, _count: { id: 1 } }])
        .mockResolvedValueOnce([{ status: DeliveryStatus.SCHEDULED, _count: { id: 1 } }]);
      prismaMock.delivery.count.mockResolvedValue(9);

      const counters = await service.getCounters();

      expect(counters.hoy.pendientes).toBe(1);
      expect(counters.vencidos).toBe(9);
    });

    it('calcula KPIs de cumplimiento y puntualidad en hora Chile', async () => {
      prismaMock.delivery.groupBy
        .mockResolvedValueOnce([{ status: DeliveryStatus.DELIVERED, _count: { id: 5 } }])
        .mockResolvedValueOnce([{ status: DeliveryStatus.DELIVERED, _count: { id: 10 } }])
        .mockResolvedValueOnce([{ assignedTo: 'u1', _count: { id: 3 } }]);
      prismaMock.delivery.count.mockResolvedValue(2);
      prismaMock.delivery.findMany.mockResolvedValue([
        { deliveredAt: new Date('2026-11-20T17:10:00-03:00'), windowEnd: '17:30' },
        { deliveredAt: new Date('2026-11-20T18:10:00-03:00'), windowEnd: '17:30' },
      ]);
      prismaMock.user.findMany.mockResolvedValue([{ id: 'u1', name: 'Ana' }]);

      const counters = await service.getCounters();

      expect(counters.kpis.cumplimiento).toBe(100);
      expect(counters.kpis.aTiempo).toBe(50);
      expect(counters.despacho.porRepartidor).toEqual([
        { id: 'u1', nombre: 'Ana', pendientes: 3 },
      ]);
    });
  });

  describe('assign', () => {
    it('avisa por push a la PWA del repartidor sin abortar la asignación', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue({ ...mockDelivery, id: 'del-1', assignedTo: null });
      prismaMock.delivery.update.mockResolvedValue({
        ...mockDelivery,
        id: 'del-1',
        assignedTo: 'u1',
        station: { name: 'Central' },
        order: { orderNumber: '#100' },
      });
      prismaMock.deliveryAuditLog.create.mockResolvedValue({});

      await expect(service.assign('del-1', 'u1', 'admin-1')).resolves.toBeDefined();

      expect(pushMock.sendToUser).toHaveBeenCalledWith(
        'u1',
        expect.objectContaining({ url: '/reparto', body: expect.stringContaining('#100') }),
      );
    });

    it('no envía push si el repartidor no cambia', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue({ ...mockDelivery, id: 'del-1', assignedTo: 'u1' });
      prismaMock.delivery.update.mockResolvedValue({ ...mockDelivery, id: 'del-1', assignedTo: 'u1' });
      prismaMock.deliveryAuditLog.create.mockResolvedValue({});

      await service.assign('del-1', 'u1', 'admin-1');

      expect(pushMock.sendToUser).not.toHaveBeenCalled();
    });

    it('un fallo de push no tumba una asignación ya guardada', async () => {
      prismaMock.delivery.findUnique.mockResolvedValue({ ...mockDelivery, id: 'del-1', assignedTo: null });
      prismaMock.delivery.update.mockResolvedValue({ ...mockDelivery, id: 'del-1', assignedTo: 'u1' });
      prismaMock.deliveryAuditLog.create.mockResolvedValue({});
      pushMock.sendToUser.mockRejectedValueOnce(new Error('VAPID sin configurar'));

      await expect(service.assign('del-1', 'u1', 'admin-1')).resolves.toBeDefined();
      expect(prismaMock.delivery.update).toHaveBeenCalled();
    });
  });

  describe('dispatchReminders', () => {
    // Reloj fijo. Estos tests comparaban contra la hora real y fallaban cada
    // noche entre las 23:20 y las 23:59 de Chile: `chileNowPlus(40)` cruzaba la
    // medianoche, `diff` se volvía negativo y la entrega pasaba a "fuera de
    // ventana". Así el test medía la hora de ejecución, no la lógica.
    // Fijado al mediodía de Chile (UTC-3 en horario de verano) para que
    // cualquier offset usado aquí se quede dentro del mismo día.
    const FIXED_NOW = new Date('2026-11-02T15:00:00.000Z');

    beforeEach(() => {
      jest.useFakeTimers({ now: FIXED_NOW, doNotFake: ['nextTick', 'setImmediate'] });
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    function chileNowPlus(offsetMin: number): string {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'America/Santiago',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).format(new Date());
      const [h, m] = parts.split(':').map(Number);
      const total = h * 60 + m + offsetMin;
      const hh = String(Math.floor(total / 60) % 24).padStart(2, '0');
      const mm = String(total % 60).padStart(2, '0');
      return `${hh}:${mm}`;
    }

    const baseDel: any = {
      id: 'd1',
      status: 'CONFIRMED',
      windowStart: '17:00',
      order: { orderNumber: 'NF-1', customerName: 'Ana' },
      station: { name: 'Baquedano' },
    };

    it('reminds deliveries starting within the window, once per day', async () => {
      prismaMock.delivery.findMany.mockResolvedValue([
        { ...baseDel, id: 'd1', windowStart: chileNowPlus(30) },
        { ...baseDel, id: 'd2', windowStart: chileNowPlus(180) },
      ]);
      prismaMock.deliveryAuditLog.findFirst.mockResolvedValue(null);
      prismaMock.deliveryAuditLog.create.mockResolvedValue({});

      const res = await service.dispatchReminders(60);

      expect(res).toEqual(
        expect.objectContaining({ total: 2, reminded: 1, skipped: 1, minutes: 60 }),
      );
      expect(pushMock.broadcast).toHaveBeenCalledTimes(1);
      expect(pushMock.broadcast).toHaveBeenCalledWith(
        expect.objectContaining({ title: expect.stringContaining('min') }),
      );
    });

    it('skips already reminded and out-of-window', async () => {
      prismaMock.delivery.findMany.mockResolvedValue([
        { ...baseDel, id: 'd1', windowStart: chileNowPlus(20) },
      ]);
      prismaMock.deliveryAuditLog.findFirst.mockResolvedValue({ id: 'a1' });

      const res = await service.dispatchReminders(30);

      expect(res.reminded).toBe(0);
      expect(pushMock.broadcast).not.toHaveBeenCalled();
    });

    it('clamps minutes to 5..240', async () => {
      prismaMock.delivery.findMany.mockResolvedValue([]);
      const res = await service.dispatchReminders(9999);
      expect(res.minutes).toBe(240);
      expect(res.total).toBe(0);
    });

    it('no aborta el lote si el push falla para una entrega', async () => {
      // Antes la excepción subía hasta el cron y se perdían los recordatorios
      // restantes (respuesta 500).
      prismaMock.delivery.findMany.mockResolvedValue([
        { ...baseDel, id: 'd1', windowStart: chileNowPlus(20) },
        { ...baseDel, id: 'd2', windowStart: chileNowPlus(40) },
      ]);
      prismaMock.deliveryAuditLog.findFirst.mockResolvedValue(null);
      prismaMock.deliveryAuditLog.create.mockResolvedValue({});
      pushMock.broadcast
        .mockRejectedValueOnce(new Error('push caído'))
        .mockResolvedValueOnce({ sent: 1, total: 1 });

      const res = await service.dispatchReminders(60);

      expect(res).toEqual(expect.objectContaining({ total: 2, reminded: 1, skipped: 1 }));
      expect(pushMock.broadcast).toHaveBeenCalledTimes(2);
    });

    it('no marca REMINDER_SENT si no hubo destinatarios', async () => {
      // Sin destinatarios (push sin configurar) no debe darse por avisado:
      // si no, no se reintenta nunca.
      prismaMock.delivery.findMany.mockResolvedValue([
        { ...baseDel, id: 'd1', windowStart: chileNowPlus(20) },
      ]);
      prismaMock.deliveryAuditLog.findFirst.mockResolvedValue(null);
      pushMock.broadcast.mockResolvedValue({ sent: 0, total: 0 });

      const res = await service.dispatchReminders(60);

      expect(res.reminded).toBe(0);
      expect(res.skipped).toBe(1);
      expect(prismaMock.deliveryAuditLog.create).not.toHaveBeenCalled();
    });
  });
});
