import workOrderService, { CreateWorkOrderDTO } from '../../services/postgreSQL/workOrder.service';
import { workOrderRepository } from '../../repositories/postgreSQL/workOrder.repository.pg';
import { companyRepositoryPg } from '../../repositories/postgreSQL/company.repository.pg';
import { getIO } from '../../sockets/socketServer';

//  MOCKS: Simulamos dependencias externas
//  (Base de datos y Servidor WebSocket) para que los tests
//  sean 100% veloces y aislados de la infraestructura real.

jest.mock('../../repositories/postgreSQL/workOrder.repository.pg', () => ({
  workOrderRepository: {
    create: jest.fn(),
    findAllByCompany: jest.fn(),
    findByTecnico: jest.fn(),
    findById: jest.fn(),
    assignTechnicians: jest.fn(),
    update: jest.fn(),
    updateStatus: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('../../repositories/postgreSQL/company.repository.pg', () => ({
  companyRepositoryPg: {
    findById: jest.fn(),
  },
}));

// Mockeamos la emisión de Socket.io
const mockEmit = jest.fn();
const mockTo = jest.fn(() => ({ emit: mockEmit }));

jest.mock('../../sockets/socketServer', () => ({
  getIO: jest.fn(() => ({
    to: mockTo,
  })),
}));

jest.mock('../../services/postgreSQL/notification.service', () => ({
  notificationService: {
    notifyUsers: jest.fn().mockResolvedValue(undefined),
  },
}));

describe('WorkOrderService — Pruebas Unitarias (Lógica de Negocio)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });


  //  1. createOrder (Creación de Orden)

  describe('createOrder', () => {
    it('TEST-BE-01: debe crear una orden exitosamente y emitir WebSocket a la sala de la empresa (Happy Path)', async () => {
      // 1. Arrange (Preparar datos y simulación)
      const companyId = 1;
      const creadoPorId = 5;
      const orderPayload: CreateWorkOrderDTO = {
        titulo: 'Mantenimiento Preventivo de Transformador',
        descripcion: 'Inspección de niveles de aceite y ajuste de bornes',
        prioridad: 'alta',
        estado: 'pendiente',
        fechaLimite: new Date('2026-11-01'),
        tecnicoIds: [10],
      };

      const mockCreatedOrder = {
        id: 101,
        numeroOrden: 'ORD-2026-1234',
        ...orderPayload,
        estado: 'asignada' as const, // Como viene con tecnicoIds, el servicio la pasa a 'asignada'
        companyId,
        creadoPorId,
        createdAt: new Date(),
      };

      (workOrderRepository.create as jest.Mock).mockResolvedValue(mockCreatedOrder);

      // 2. Act (Ejecutar la función del servicio)
      const result = await workOrderService.createOrder(orderPayload, companyId, creadoPorId);

      // 3. Assert (Verificar el resultado y los efectos secundarios)
      expect(result.success).toBe(true);
      expect(result.message).toBe('Orden creada Exitosamente');
      expect((result.data as any).workOrder).toEqual(mockCreatedOrder);

      // Verifica que el repositorio fue llamado con los datos de inserción
      expect(workOrderRepository.create).toHaveBeenCalledTimes(1);
      const callArg = (workOrderRepository.create as jest.Mock).mock.calls[0][0];
      expect(callArg.titulo).toBe(orderPayload.titulo);
      expect(callArg.numeroOrden).toMatch(/^ORD-\d{4}-\d{4}$/);
      expect(callArg.estado).toBe('asignada');
      expect(callArg.tecnicoIds).toEqual([10]);

      // Verifica que Socket.io emitió a la sala correcta
      expect(getIO).toHaveBeenCalled();
      expect(mockTo).toHaveBeenCalledWith(`company_${companyId}`);
      expect(mockEmit).toHaveBeenCalledWith('order:created', mockCreatedOrder);
    });

    it('TEST-BE-02: debe lanzar error BadRequest si falta el título o la descripción (Sad Path)', async () => {
      // 1. Arrange
      const companyId = 1;
      const creadoPorId = 5;
      const invalidPayload: CreateWorkOrderDTO = {
        titulo: '', // Campo vacío inválido
        descripcion: 'Solo descripción sin título',
        prioridad: 'media',
      };

      // 2. Act & 3. Assert
      await expect(
        workOrderService.createOrder(invalidPayload, companyId, creadoPorId)
      ).rejects.toThrow();

      // Verifica que el repositorio NO fue llamado
      expect(workOrderRepository.create).not.toHaveBeenCalled();
      expect(mockEmit).not.toHaveBeenCalled();
    });
  });


  //  2. assignTechnicians (Asignación de Técnicos y Líder)

  describe('assignTechnicians', () => {
    it('TEST-BE-03: debe asignar múltiples técnicos a una orden y actualizar su estado a asignada', async () => {
      // 1. Arrange
      const orderId = 101;
      const companyId = 1;
      const tecnicoIds = [10, 12];

      const initialOrder = {
        id: orderId,
        companyId,
        estado: 'pendiente',
      };

      const updatedOrder = {
        id: orderId,
        companyId,
        estado: 'asignada',
        tecnicos: [{ id: 10 }, { id: 12 }],
      };

      (workOrderRepository.findById as jest.Mock)
        .mockResolvedValueOnce(initialOrder) // Primera llamada: verificación de existencia
        .mockResolvedValueOnce(updatedOrder); // Segunda llamada: obtención de datos finales
      (companyRepositoryPg.findById as jest.Mock).mockResolvedValue({ id: companyId });
      (workOrderRepository.assignTechnicians as jest.Mock).mockResolvedValue(undefined);
      (workOrderRepository.update as jest.Mock).mockResolvedValue(updatedOrder);

      // 2. Act
      const result = await workOrderService.assignTechnicians(orderId, tecnicoIds, companyId);

      // 3. Assert
      expect(result.success).toBe(true);
      expect(workOrderRepository.assignTechnicians).toHaveBeenCalledWith(orderId, companyId, tecnicoIds);
      // Como estaba 'pendiente' y tiene técnicos, el servicio envía update con 'asignada'
      expect(workOrderRepository.update).toHaveBeenCalledWith(orderId, companyId, { estado: 'asignada' });
      expect(mockTo).toHaveBeenCalledWith(`company_${companyId}`);
      expect(mockEmit).toHaveBeenCalledWith('order:assigned', expect.any(Object));
    });

    it('TEST-BE-F5-01: debe asignar líder de la orden asegurando que pertenezca al equipo asignado', async () => {
      // 1. Arrange
      const orderId = 101;
      const companyId = 1;
      const tecnicoIds = [10];
      const liderId = 12; // Líder que debe sumarse al array

      const initialOrder = {
        id: orderId,
        companyId,
        estado: 'pendiente',
        liderId: null,
      };

      const updatedOrder = {
        id: orderId,
        companyId,
        estado: 'asignada',
        liderId: 12,
        tecnicos: [{ id: 10 }, { id: 12 }],
      };

      (workOrderRepository.findById as jest.Mock)
        .mockResolvedValueOnce(initialOrder)
        .mockResolvedValueOnce(updatedOrder);
      (companyRepositoryPg.findById as jest.Mock).mockResolvedValue({ id: companyId });
      (workOrderRepository.assignTechnicians as jest.Mock).mockResolvedValue(undefined);
      (workOrderRepository.update as jest.Mock).mockResolvedValue(updatedOrder);

      // 2. Act
      const result = await workOrderService.assignTechnicians(orderId, tecnicoIds, companyId, 5, liderId);

      // 3. Assert: El array enviado a assignTechnicians debe incluir al líder [10, 12] y el update debe guardar liderId y estado
      expect(result.success).toBe(true);
      expect(workOrderRepository.assignTechnicians).toHaveBeenCalledWith(orderId, companyId, [10, 12]);
      expect(workOrderRepository.update).toHaveBeenCalledWith(orderId, companyId, {
        liderId: 12,
        estado: 'asignada',
      });
    });

    it('debe lanzar NotFound si la orden no existe para la empresa', async () => {
      // 1. Arrange
      (workOrderRepository.findById as jest.Mock).mockResolvedValue(null);
      (companyRepositoryPg.findById as jest.Mock).mockResolvedValue({ id: 1 });

      // 2. Act & 3. Assert
      await expect(
        workOrderService.assignTechnicians(999, [10], 1)
      ).rejects.toThrow('No se encontro la orden');
    });
  });

  
  //  3. updateStatus (Cambio de Estado del Ciclo de Vida)

  describe('updateStatus', () => {
    it('TEST-BE-04: debe actualizar el estado correctamente con un valor válido del ciclo de vida', async () => {
      // 1. Arrange
      const orderId = 101;
      const companyId = 1;
      const nuevoEstado = 'en_progreso';

      const initialOrder = { id: orderId, companyId, estado: 'pendiente' };
      const updatedOrder = { id: orderId, companyId, estado: nuevoEstado };

      (workOrderRepository.findById as jest.Mock).mockResolvedValue(initialOrder);
      (companyRepositoryPg.findById as jest.Mock).mockResolvedValue({ id: companyId });
      (workOrderRepository.updateStatus as jest.Mock).mockResolvedValue(updatedOrder);

      // 2. Act
      const result = await workOrderService.updateStatus(orderId, nuevoEstado, companyId);

      // 3. Assert
      expect(result.success).toBe(true);
      expect((result.data as any).workOrder.estado).toBe(nuevoEstado);
      expect(workOrderRepository.updateStatus).toHaveBeenCalledWith(orderId, companyId, nuevoEstado);
      expect(mockEmit).toHaveBeenCalledWith('order:status_changed', expect.objectContaining({ order: updatedOrder }));
    });

    it('TEST-BE-05: debe lanzar error BadRequest si se envía un estado no válido', async () => {
      // 1. Arrange
      const orderId = 101;
      const companyId = 1;
      const estadoInvalido = 'estado_inventado_xyz';

      (workOrderRepository.findById as jest.Mock).mockResolvedValue({ id: orderId, companyId });
      (companyRepositoryPg.findById as jest.Mock).mockResolvedValue({ id: companyId });

      // 2. Act & 3. Assert
      await expect(
        workOrderService.updateStatus(orderId, estadoInvalido, companyId)
      ).rejects.toThrow(/Estado invalido/);

      expect(workOrderRepository.updateStatus).not.toHaveBeenCalled();
    });

    it('TEST-BE-F5-02: técnico no asignado es rechazado con error Forbidden', async () => {
      // 1. Arrange
      const orderId = 101;
      const companyId = 1;
      const tecnicoNoAsignadoId = 99;

      (workOrderRepository.findById as jest.Mock).mockResolvedValue({
        id: orderId,
        companyId,
        tecnicos: [{ id: 10 }, { id: 12 }],
        liderId: 10,
      });
      (companyRepositoryPg.findById as jest.Mock).mockResolvedValue({ id: companyId });

      // 2. Act & 3. Assert
      await expect(
        workOrderService.updateStatus(orderId, 'en_progreso', companyId, tecnicoNoAsignadoId, 'tecnico')
      ).rejects.toThrow(/No estás asignado/);

      expect(workOrderRepository.updateStatus).not.toHaveBeenCalled();
    });

    it('TEST-BE-F5-03: técnico no líder no puede completar una orden con líder asignado', async () => {
      // 1. Arrange: Técnico 12 está asignado, pero el líder es el 10
      const orderId = 101;
      const companyId = 1;
      const tecnicoApoyoId = 12;

      (workOrderRepository.findById as jest.Mock).mockResolvedValue({
        id: orderId,
        companyId,
        tecnicos: [{ id: 10 }, { id: 12 }],
        liderId: 10,
      });
      (companyRepositoryPg.findById as jest.Mock).mockResolvedValue({ id: companyId });

      // 2. Act & 3. Assert: Intenta completar la orden
      await expect(
        workOrderService.updateStatus(orderId, 'completada', companyId, tecnicoApoyoId, 'tecnico')
      ).rejects.toThrow(/Solo el líder de la orden o un supervisor puede marcar la orden como completada/);

      expect(workOrderRepository.updateStatus).not.toHaveBeenCalled();
    });

    it('TEST-BE-F5-04: líder de la orden sí puede marcarla como completada', async () => {
      // 1. Arrange: Técnico 10 es el líder asignado
      const orderId = 101;
      const companyId = 1;
      const liderId = 10;

      const initialOrder = {
        id: orderId,
        companyId,
        estado: 'en_progreso',
        tecnicos: [{ id: 10 }, { id: 12 }],
        liderId: 10,
      };

      const updatedOrder = {
        id: orderId,
        companyId,
        estado: 'completada',
        liderId: 10,
      };

      (workOrderRepository.findById as jest.Mock).mockResolvedValue(initialOrder);
      (companyRepositoryPg.findById as jest.Mock).mockResolvedValue({ id: companyId });
      (workOrderRepository.updateStatus as jest.Mock).mockResolvedValue(updatedOrder);

      // 2. Act
      const result = await workOrderService.updateStatus(orderId, 'completada', companyId, liderId, 'tecnico');

      // 3. Assert
      expect(result.success).toBe(true);
      expect((result.data as any).workOrder.estado).toBe('completada');
      expect(workOrderRepository.updateStatus).toHaveBeenCalledWith(orderId, companyId, 'completada');
    });
  });
});
