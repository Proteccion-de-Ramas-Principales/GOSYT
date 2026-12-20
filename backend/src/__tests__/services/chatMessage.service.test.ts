import chatMessageService, { SendMessageDTO } from '../../services/mongoDB/chatMessage.service';
import chatMessageRepository from '../../repositories/mongoDB/message';
import { workOrderRepository } from '../../repositories/postgreSQL/workOrder.repository.pg';
import { WorkOrderPg } from '../../models/postgreSQL/WorkOrder.pg';
import { UserPg } from '../../models/postgreSQL/User.pg';

// Mocks de dependencias externas
jest.mock('../../repositories/mongoDB/message', () => ({
  create: jest.fn(),
  findByOrder: jest.fn(),
  countByOrder: jest.fn(),
  markAsRead: jest.fn(),
}));

jest.mock('../../repositories/postgreSQL/workOrder.repository.pg', () => ({
  workOrderRepository: {
    findById: jest.fn(),
  },
}));

const mockEmit = jest.fn();
const mockTo = jest.fn(() => ({ emit: mockEmit }));

jest.mock('../../sockets/socketServer', () => ({
  getIO: jest.fn(() => ({
    to: mockTo,
  })),
}));

describe('ChatMessageService — Pruebas Unitarias de Chat en Tiempo Real (MVP-F6)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockOrder = {
    id: 14,
    companyId: 1,
    titulo: 'Reparación muro drywall',
    estado: 'asignada',
    liderId: 18,
    tecnicos: [
      { id: 18, firstName: 'Dabinson', firstLastName: 'Felix', role: 'tecnico' } as UserPg,
      { id: 20, firstName: 'Arleth', firstLastName: 'Felix', role: 'tecnico' } as UserPg,
    ],
  } as unknown as WorkOrderPg;

  describe('sendMessage', () => {
    it('TEST-CHAT-01: debe enviar un mensaje exitosamente como owner y emitir a la sala de la orden (Happy Path)', async () => {
      // Arrange
      (workOrderRepository.findById as jest.Mock).mockResolvedValue(mockOrder);
      const fakeSavedMessage = {
        _id: 'mongo-id-123',
        orderId: 14,
        companyId: 1,
        userId: 1,
        userName: 'Admin Demo',
        userRole: 'owner',
        userAvatar: null,
        text: 'Por favor reportar avance del local 223',
        createdAt: new Date(),
      };
      (chatMessageRepository.create as jest.Mock).mockResolvedValue(fakeSavedMessage);

      const payload: SendMessageDTO = {
        orderId: 14,
        companyId: 1,
        userId: 1,
        userName: 'Admin Demo',
        userRole: 'owner',
        userAvatar: null,
        text: 'Por favor reportar avance del local 223',
      };

      // Act
      const result = await chatMessageService.sendMessage(payload);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data?.chatMessage).toEqual(fakeSavedMessage);
      expect(chatMessageRepository.create).toHaveBeenCalledWith({
        orderId: 14,
        companyId: 1,
        userId: 1,
        userName: 'Admin Demo',
        userRole: 'owner',
        userAvatar: null,
        text: 'Por favor reportar avance del local 223',
      });
      // Verifica emisión a la sala order_14
      expect(mockTo).toHaveBeenCalledWith('order_14');
      expect(mockEmit).toHaveBeenCalledWith('chat:message', fakeSavedMessage);
    });

    it('TEST-CHAT-02: debe permitir enviar mensaje a un técnico asignado al equipo de la orden', async () => {
      // Arrange
      (workOrderRepository.findById as jest.Mock).mockResolvedValue(mockOrder);
      const fakeSavedMessage = {
        _id: 'mongo-id-456',
        orderId: 14,
        companyId: 1,
        userId: 20,
        userName: 'Arleth Felix',
        userRole: 'tecnico',
        text: 'Muro empastado y lijado',
      };
      (chatMessageRepository.create as jest.Mock).mockResolvedValue(fakeSavedMessage);

      const payload: SendMessageDTO = {
        orderId: 14,
        companyId: 1,
        userId: 20,
        userName: 'Arleth Felix',
        userRole: 'tecnico',
        text: 'Muro empastado y lijado',
      };

      // Act
      const result = await chatMessageService.sendMessage(payload);

      // Assert
      expect(result.success).toBe(true);
      expect(mockTo).toHaveBeenCalledWith('order_14');
    });

    it('TEST-CHAT-03: debe rechazar si el texto del mensaje está vacío', async () => {
      // Act & Assert
      await expect(
        chatMessageService.sendMessage({
          orderId: 14,
          companyId: 1,
          userId: 1,
          userName: 'Admin Demo',
          userRole: 'owner',
          text: '',
        })
      ).rejects.toThrow();
    });

    it('TEST-CHAT-04: debe lanzar NotFound si la orden no existe en PostgreSQL', async () => {
      // Arrange
      (workOrderRepository.findById as jest.Mock).mockResolvedValue(null);

      // Act & Assert
      await expect(
        chatMessageService.sendMessage({
          orderId: 999,
          companyId: 1,
          userId: 1,
          userName: 'Admin Demo',
          userRole: 'owner',
          text: 'Hola',
        })
      ).rejects.toThrow('La orden de trabajo no existe o no pertenece a su empresa');
    });

    it('TEST-CHAT-05: debe lanzar Forbidden si un técnico ajeno a la orden intenta escribir', async () => {
      // Arrange
      (workOrderRepository.findById as jest.Mock).mockResolvedValue(mockOrder);

      const payload: SendMessageDTO = {
        orderId: 14,
        companyId: 1,
        userId: 99, // Técnico no asignado
        userName: 'Tecnico Intruso',
        userRole: 'tecnico',
        text: 'Intentando escribir sin permiso',
      };

      // Act & Assert
      await expect(chatMessageService.sendMessage(payload)).rejects.toThrow(
        'No tienes permisos para participar en el chat de esta orden'
      );
      expect(chatMessageRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('getOrderMessages', () => {
    it('TEST-CHAT-06: debe devolver el historial de mensajes de la orden para supervisor', async () => {
      // Arrange
      (workOrderRepository.findById as jest.Mock).mockResolvedValue(mockOrder);
      const fakeHistory = [
        { _id: '1', text: 'Primer mensaje', createdAt: new Date('2026-10-28T10:00:00Z') },
        { _id: '2', text: 'Segundo mensaje', createdAt: new Date('2026-10-28T10:05:00Z') },
      ];
      (chatMessageRepository.findByOrder as jest.Mock).mockResolvedValue(fakeHistory);

      // Act
      const result = await chatMessageService.getOrderMessages(14, 1, 1, 'supervisor');

      // Assert
      expect(result.success).toBe(true);
      expect(result.data?.chatMessage).toEqual(fakeHistory);
      expect(chatMessageRepository.findByOrder).toHaveBeenCalledWith(14, 1);
    });

    it('TEST-CHAT-07: debe lanzar Forbidden si un técnico no asignado intenta leer los mensajes', async () => {
      // Arrange
      (workOrderRepository.findById as jest.Mock).mockResolvedValue(mockOrder);

      // Act & Assert
      await expect(
        chatMessageService.getOrderMessages(14, 1, 99, 'tecnico')
      ).rejects.toThrow('No tienes permiso para ver los mensajes de esta orden');
    });
  });

  describe('markMessagesAsRead', () => {
    it('TEST-CHAT-08: debe marcar mensajes como leídos y emitir chat:messages_read a la sala', async () => {
      // Arrange
      (workOrderRepository.findById as jest.Mock).mockResolvedValue(mockOrder);
      (chatMessageRepository.markAsRead as jest.Mock).mockResolvedValue(3);

      // Act
      const result = await chatMessageService.markMessagesAsRead(14, 1, 18, 'tecnico');

      // Assert
      expect(result.success).toBe(true);
      expect(result.data?.modifiedCount).toBe(3);
      expect(chatMessageRepository.markAsRead).toHaveBeenCalledWith(14, 1, 18);
      expect(mockTo).toHaveBeenCalledWith('order_14');
      expect(mockEmit).toHaveBeenCalledWith('chat:messages_read', expect.objectContaining({
        orderId: 14,
        userId: 18,
      }));
    });

    it('TEST-CHAT-09: debe lanzar Forbidden si un técnico no asignado intenta marcar como leídos', async () => {
      // Arrange
      (workOrderRepository.findById as jest.Mock).mockResolvedValue(mockOrder);

      // Act & Assert
      await expect(
        chatMessageService.markMessagesAsRead(14, 1, 99, 'tecnico')
      ).rejects.toThrow('No tienes permiso para interactuar con esta orden');
      expect(chatMessageRepository.markAsRead).not.toHaveBeenCalled();
    });
  });
});
