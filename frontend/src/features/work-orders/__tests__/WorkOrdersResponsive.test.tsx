import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import WorkOrderStatusBadge, { WorkOrderPriorityBadge } from '../components/WorkOrderStatusBadge';
import WorkOrderTable from '../components/WorkOrderTable';
import WorkOrderCard from '../components/WorkOrderCard';
import Modal from '@/components/common/Modal';
import type { WorkOrder } from '../types/workOrder.types';

// Mock de useAuth
vi.mock('@/contexts/AuthContexts', () => ({
  useAuth: () => ({
    user: { id: 1, role: 'owner', firstName: 'Admin', firstLastName: 'Demo' },
    employees: [],
  }),
}));

const mockOrder: WorkOrder = {
  id: 101,
  numeroOrden: 'ORD-2026-0001',
  titulo: 'Mantenimiento Preventivo Bomba 1',
  descripcion: 'Revisión y calibración de presiones',
  estado: 'pendiente',
  prioridad: 'alta',
  companyId: 1,
  creadoPorId: 1,
  tecnicoIds: [2],
  fechaLimite: '2026-10-25T12:00:00Z',
  createdAt: '2026-10-19T10:00:00Z',
  updatedAt: '2026-10-19T10:00:00Z',
  creadoPor: {
    id: 1,
    firstName: 'Admin',
    firstLastName: 'Demo',
    avatar: null,
    role: 'owner',
  },
  tecnicos: [
    {
      id: 2,
      firstName: 'Carlos',
      firstLastName: 'Ruiz',
      avatar: null,
      role: 'tecnico',
    },
  ],
  evidencias: [],
};

describe('Fase 7: Validación de Componentes de Órdenes', () => {
  describe('WorkOrderStatusBadge y WorkOrderPriorityBadge', () => {
    it('renderiza correctamente el badge de estado pendiente', () => {
      render(<WorkOrderStatusBadge status="pendiente" />);
      expect(screen.getByText('Pendiente')).toBeInTheDocument();
    });

    it('renderiza correctamente el badge de estado completada', () => {
      render(<WorkOrderStatusBadge status="completada" />);
      expect(screen.getByText('Completada')).toBeInTheDocument();
    });

    it('renderiza correctamente el badge de prioridad alta', () => {
      render(<WorkOrderPriorityBadge priority="alta" />);
      expect(screen.getByText('Alta')).toBeInTheDocument();
    });

    it('renderiza correctamente el badge de prioridad media', () => {
      render(<WorkOrderPriorityBadge priority="media" />);
      expect(screen.getByText('Media')).toBeInTheDocument();
    });
  });

  describe('WorkOrderTable (Escritorio)', () => {
    it('renderiza las columnas de encabezado esperadas en escritorio', () => {
      render(
        <WorkOrderTable
          orders={[mockOrder]}
          onStatusChange={vi.fn()}
          onDelete={vi.fn()}
          onAssign={vi.fn()}
          onSelect={vi.fn()}
          isUpdatingStatus={() => false}
          isDeleting={() => false}
        />
      );

      expect(screen.getByRole('columnheader', { name: '# Orden' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Título / Descripción' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Estado' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Prioridad' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Creado por' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Técnico' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Fecha' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Acciones' })).toBeInTheDocument();
    });

    it('muestra los datos de la orden en la fila', () => {
      render(
        <WorkOrderTable
          orders={[mockOrder]}
          onStatusChange={vi.fn()}
          onDelete={vi.fn()}
          onAssign={vi.fn()}
          onSelect={vi.fn()}
          isUpdatingStatus={() => false}
          isDeleting={() => false}
        />
      );

      expect(screen.getByText('ORD-2026-0001')).toBeInTheDocument();
      expect(screen.getByText('Mantenimiento Preventivo Bomba 1')).toBeInTheDocument();
      expect(screen.getByText('Carlos Ruiz')).toBeInTheDocument();
    });
  });

  describe('WorkOrderCard (Móvil)', () => {
    it('renderiza el número de orden, título y botones de acción en formato tarjeta', () => {
      const handleSelect = vi.fn();

      render(
        <WorkOrderCard
          order={mockOrder}
          onStatusChange={vi.fn()}
          onDelete={vi.fn()}
          onAssign={vi.fn()}
          onSelect={handleSelect}
          isUpdatingStatus={false}
          isDeleting={false}
        />
      );

      expect(screen.getByText('ORD-2026-0001')).toBeInTheDocument();
      expect(screen.getByText('Mantenimiento Preventivo Bomba 1')).toBeInTheDocument();
      const detailButton = screen.getByRole('button', { name: /ver detalle/i });
      expect(detailButton).toBeInTheDocument();

      fireEvent.click(detailButton);
      expect(handleSelect).toHaveBeenCalledWith(mockOrder);
    });
  });

  describe('Modal de accesibilidad', () => {
    it('posee role="dialog", aria-modal="true" y responde a cierre con botón', () => {
      const handleClose = vi.fn();

      render(
        <Modal onClose={handleClose} title="Título de Prueba">
          <p>Contenido del modal</p>
        </Modal>
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
      expect(screen.getByText('Título de Prueba')).toBeInTheDocument();

      const closeButton = screen.getByLabelText('Cerrar modal');
      fireEvent.click(closeButton);
      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });
});
