// ─────────────────────────────────────────────────────────
//  Tipados de Órdenes de Trabajo
//
//  Reflejan exactamente lo que retorna el backend:
//    WorkOrderPg con relaciones 'creadoPor' y 'tecnico'
//  Estos tipos son importados por todos los componentes
//  y el hook de estado para garantizar consistencia.
// ─────────────────────────────────────────────────────────

// ── Usuario embebido en la orden (creadoPor / tecnico) ──
export interface WorkOrderUser {
  id: number;
  firstName: string;
  firstLastName: string;
  avatar?: string | null;
  role?: string;          // role viene incluido para badges visuales
}

// ── Evidencia adjunta a la orden ────────────────────────
export interface WorkOrderEvidence {
  id: number;
  url: string;
  createdAt: string;
  uploadedBy: number;
}

// ── Estados del ciclo de vida ────────────────────────────
export type WorkOrderStatus =
  | 'pendiente'
  | 'asignada'
  | 'en_progreso'
  | 'reabierta'
  | 'completada'
  | 'cancelada';

// ── Prioridades disponibles ──────────────────────────────
export type WorkOrderPriority = 'baja' | 'media' | 'alta';

// ── Orden de trabajo completa (respuesta del backend) ───
export interface WorkOrder {
  id: number;
  numeroOrden: string;
  titulo: string;
  descripcion: string;
  estado: WorkOrderStatus;
  prioridad: WorkOrderPriority;
  companyId: number;
  creadoPorId: number;
  tecnicoIds: number[];             // Lista de IDs de técnicos
  fechaLimite: string | null;
  createdAt: string;
  updatedAt: string;
  // Relaciones embebidas por el backend
  creadoPor: WorkOrderUser;         // quién creó la orden (jefe/owner)
  tecnicos: WorkOrderUser[];       // técnicos asignados (lista)
  evidencias: WorkOrderEvidence[];
}

// ── Payload para crear una orden ────────────────────────
export interface CreateWorkOrderPayload {
  titulo: string;
  descripcion: string;
  prioridad?: WorkOrderPriority;
  fechaLimite?: string | null;
  tecnicoIds?: number[];            // Ahora es una lista
}
