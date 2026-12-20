import { notificationService } from '../../services/postgreSQL/notification.service';
import { notificationRepositoryPg } from '../../repositories/postgreSQL/notification.repository.pg';
import { userRepositoryPg } from '../../repositories/postgreSQL/user.repository.pg';
import { calculateOrderSla } from '../../utils/slaCalculator';

// ── Mock de Socket.io ──────────────────────────────────────────
const mockEmit = jest.fn();
const mockTo = jest.fn().mockReturnValue({ emit: mockEmit });

jest.mock('../../sockets/socketServer', () => ({
  getIO: () => ({
    to: mockTo,
  }),
}));

// ── Mock de Repositorios ──────────────────────────────────────
jest.mock('../../repositories/postgreSQL/notification.repository.pg', () => ({
  notificationRepositoryPg: {
    create: jest.fn(),
    getByUserId: jest.fn(),
    markAsRead: jest.fn(),
    markAllAsRead: jest.fn(),
    clearByUserId: jest.fn(),
    cleanupOldNotifications: jest.fn(),
  },
}));

jest.mock('../../repositories/postgreSQL/user.repository.pg', () => ({
  userRepositoryPg: {
    getUsersByRoles: jest.fn(),
  },
}));

describe('🧪 MVP-F4 Backend: NotificationService & SLA Calculator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('NotificationService.notifyUsers', () => {
    it('TEST-BE-F4-01: Despacha notificaciones a directivos y técnicos, excluyendo al actorId', async () => {
      // Arrange (Preparar datos simulados)
      const companyId = 1;
      const actorId = 10; // Usuario que ejecuta la acción
      const targetRoles = ['owner', 'supervisor'];
      const specificUserIds = [20, 30]; // Técnicos asignados

      // Directivos simulados en BD
      const mockDirectivos = [
        { id: 10, role: 'owner' }, // Coincide con actorId -> debe excluirse
        { id: 15, role: 'supervisor' },
      ];

      (userRepositoryPg.getUsersByRoles as jest.Mock).mockResolvedValue(mockDirectivos);
      (notificationRepositoryPg.create as jest.Mock).mockResolvedValue({ id: 1 });

      const payload = {
        type: 'order:assigned',
        title: 'Nueva Asignación',
        message: 'Se te ha asignado la orden ORD-2026-001',
        link: '/dashboard/work-orders',
      };

      // Act (Ejecutar)
      const result = await notificationService.notifyUsers(
        companyId,
        payload,
        targetRoles,
        specificUserIds,
        actorId
      );

      // Assert (Verificar)
      expect(result.title).toBe('Nueva Asignación');
      // Destinatarios esperados: [15, 20, 30] (10 excluido por ser actorId)
      expect(notificationRepositoryPg.create).toHaveBeenCalledTimes(3);
      expect(mockTo).toHaveBeenCalledWith('user-socket-15');
      expect(mockTo).toHaveBeenCalledWith('user-socket-20');
      expect(mockTo).toHaveBeenCalledWith('user-socket-30');
      expect(mockEmit).toHaveBeenCalledWith('Notifications:new', payload);
    });
  });

  describe('NotificationService.getByUserId & markAsRead', () => {
    it('TEST-BE-F4-02: Recupera las notificaciones del usuario autenticado', async () => {
      const mockList = [
        { id: 1, userId: 5, title: 'Alerta 1', isRead: false },
        { id: 2, userId: 5, title: 'Alerta 2', isRead: true },
      ];
      (notificationRepositoryPg.getByUserId as jest.Mock).mockResolvedValue(mockList);

      const result = await notificationService.getByUserId(5);

      expect(result).toHaveLength(2);
      expect(notificationRepositoryPg.getByUserId).toHaveBeenCalledWith(5);
    });

    it('TEST-BE-F4-03: Marca una notificación como leída', async () => {
      (notificationRepositoryPg.markAsRead as jest.Mock).mockResolvedValue([1]);

      const result = await notificationService.markAsRead(42);

      expect(result.notificationId).toEqual([1]);
      expect(notificationRepositoryPg.markAsRead).toHaveBeenCalledWith(42);
    });

    it('TEST-BE-F4-04: Marca todas las notificaciones pendientes de un usuario como leídas', async () => {
      (notificationRepositoryPg.markAllAsRead as jest.Mock).mockResolvedValue(5);

      const result = await notificationService.markAllAsRead(7);

      expect(result.affectedCount).toBe(5);
      expect(notificationRepositoryPg.markAllAsRead).toHaveBeenCalledWith(7);
    });

    it('TEST-BE-F4-10: Elimina todas las notificaciones del usuario (clearAll)', async () => {
      (notificationRepositoryPg.clearByUserId as jest.Mock).mockResolvedValue(8);

      const result = await notificationService.clearAll(7);

      expect(result.deletedCount).toBe(8);
      expect(notificationRepositoryPg.clearByUserId).toHaveBeenCalledWith(7);
    });
  });

  describe('SLA Calculator (Cálculo de vencimiento)', () => {
    const fixedNow = new Date('2026-10-22T12:00:00.000Z');

    it('TEST-BE-F4-05: Clasifica órdenes completadas sin generar alertas SLA', () => {
      const sla = calculateOrderSla('2026-10-20T12:00:00.000Z', 'completada', fixedNow);
      expect(sla.status).toBe('completada');
      expect(sla.isOverdue).toBe(false);
      expect(sla.isDueSoon).toBe(false);
    });

    it('TEST-BE-F4-06: Clasifica órdenes vencidas cuando la fecha límite ya pasó', () => {
      // Fecha límite hace 2 días
      const expiredDate = '2026-10-20T12:00:00.000Z';
      const sla = calculateOrderSla(expiredDate, 'en_progreso', fixedNow);

      expect(sla.status).toBe('vencida');
      expect(sla.isOverdue).toBe(true);
      expect(sla.isDueSoon).toBe(false);
      expect(sla.label).toContain('Vencida hace 2d');
    });

    it('TEST-BE-F4-07: Clasifica alertas preventivas (por vencer) dentro de las próximas 24 horas', () => {
      // Vence en 5 horas
      const dueSoonDate = '2026-10-22T17:00:00.000Z';
      const sla = calculateOrderSla(dueSoonDate, 'pendiente', fixedNow);

      expect(sla.status).toBe('por_vencer');
      expect(sla.isOverdue).toBe(false);
      expect(sla.isDueSoon).toBe(true);
      expect(sla.label).toBe('Vence hoy (5h)');
    });

    it('TEST-BE-F4-08: Clasifica órdenes en tiempo cuando restan más de 24 horas', () => {
      // Vence en 3 días
      const onTimeDate = '2026-10-25T12:00:00.000Z';
      const sla = calculateOrderSla(onTimeDate, 'asignada', fixedNow);

      expect(sla.status).toBe('en_tiempo');
      expect(sla.isOverdue).toBe(false);
      expect(sla.isDueSoon).toBe(false);
      expect(sla.label).toBe('3d restantes');
    });

    it('TEST-BE-F4-09: Orden con plazo para el mismo día indica "Vence hoy (Xh)" y NO "Vencida"', () => {
      // Orden con input type="date" ("2026-10-22")
      const sameDayDate = '2026-10-22';
      const slaSimple = calculateOrderSla(sameDayDate, 'pendiente', fixedNow);

      expect(slaSimple.status).toBe('por_vencer');
      expect(slaSimple.isOverdue).toBe(false);
      expect(slaSimple.isDueSoon).toBe(true);
      expect(slaSimple.label).toMatch(/^Vence hoy \(\d+h\)$/);

      // Orden guardada en Postgres como ISO ("2026-10-22T00:00:00.000Z")
      const slaIso = calculateOrderSla('2026-10-22T00:00:00.000Z', 'pendiente', fixedNow);
      expect(slaIso.status).toBe('por_vencer');
      expect(slaIso.isOverdue).toBe(false);
      expect(slaIso.label).toMatch(/^Vence hoy \(\d+h\)$/);
    });
  });
});
