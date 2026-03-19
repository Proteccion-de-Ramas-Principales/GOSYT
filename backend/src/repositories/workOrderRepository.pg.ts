import { WorkOrderPg } from '../models/pg/WorkOrder.pg';
import { UserPg } from '../models/pg/User.pg';

// ─────────────────────────────────────────────────────────
//  WorkOrderRepository
//
//  Capa de acceso a datos para órdenes de trabajo.
//  Responsabilidad única: ejecutar consultas SQL via Sequelize.
//  NO tiene lógica de negocio. Solo CRUD.
//
//  Arquitectura:
//    Controller → Service → [ESTE ARCHIVO] → WorkOrderPg
// ─────────────────────────────────────────────────────────

class WorkOrderRepository {

    // ── Crear una orden nueva ─────────────────────────────
    async create(data: any): Promise<WorkOrderPg> {
        // TODO: crea la orden en la BD y retórnala
        // Pista: WorkOrderPg.create(data)
        // ¿Cómo lo hiciste en userRepository.createUser?
        throw new Error('TODO: implementar create');
    }

    // ── Obtener todas las órdenes de una empresa ──────────
    async findAllByCompany(companyId: number): Promise<WorkOrderPg[]> {
        // TODO: usa WorkOrderPg.findAll() con:
        //   where: { companyId }
        //   include: [
        //     { model: UserPg, as: 'creadoPor', attributes: ['id','firstName','firstLastName'] },
        //     { model: UserPg, as: 'tecnico',   attributes: ['id','firstName','firstLastName','avatar'] }
        //   ]
        // IMPORTANTE: los alias 'creadoPor' y 'tecnico' deben coincidir
        // exactamente con los definidos en WorkOrder.pg.ts (@BelongsTo as: '...')
        throw new Error('TODO: implementar findAllByCompany');
    }

    // ── Obtener solo las órdenes asignadas a un técnico ───
    async findByTecnico(tecnicoId: number, companyId: number): Promise<WorkOrderPg[]> {
        // TODO: igual que findAllByCompany pero con where: { tecnicoId, companyId }
        throw new Error('TODO: implementar findByTecnico');
    }

    // ── Obtener una orden por ID ───────────────────────────
    async findById(id: number): Promise<WorkOrderPg | null> {
        // TODO: usa WorkOrderPg.findByPk(id) con el mismo include de arriba
        // Retorna null si no existe (findByPk ya hace eso automáticamente)
        throw new Error('TODO: implementar findById');
    }

    // ── Actualizar el estado de una orden ─────────────────
    async updateStatus(id: number, estado: string): Promise<WorkOrderPg | null> {
        // TODO paso 1: actualiza con WorkOrderPg.update({ estado }, { where: { id } })
        // TODO paso 2: llama a this.findById(id) para retornar el objeto actualizado
        // ¿Por qué dos pasos? Porque update() no retorna el objeto actualizado en Sequelize
        throw new Error('TODO: implementar updateStatus');
    }

    // ── Asignar un técnico a una orden ────────────────────
    async assignTechnician(id: number, tecnicoId: number): Promise<WorkOrderPg | null> {
        // TODO: igual que updateStatus pero con { tecnicoId }
        throw new Error('TODO: implementar assignTechnician');
    }

    // ── Eliminar una orden ────────────────────────────────
    async delete(id: number): Promise<boolean> {
        // TODO: WorkOrderPg.destroy({ where: { id } })
        // Retorna: deleted > 0
        // Pista: igual que userRepository.deleteUser
        throw new Error('TODO: implementar delete');
    }
}

export default new WorkOrderRepository();
