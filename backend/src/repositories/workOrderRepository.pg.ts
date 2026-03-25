import { WorkOrderPg } from '../models/postgreSQL/WorkOrder.pg';
import { UserPg } from '../models/postgreSQL/User.pg';

// ─────────────────────────────────────────────────────────
//  WorkOrderRepository
//  Capa de acceso a datos para órdenes de trabajo.
//  Responsabilidad única: ejecutar consultas SQL via Sequelize.
//  Arquitectura:
//    Controller → Service → [ESTE ARCHIVO] → WorkOrderPg
// ─────────────────────────────────────────────────────────

class WorkOrderRepository {

    // ── Crear una orden nueva ─────────────────────────────
    async create(data: any): Promise<WorkOrderPg> {
        const workOrder = await WorkOrderPg.create(data);
        return workOrder;
    }

    // ── Obtener todas las órdenes de una empresa ──────────
    async findAllByCompany(companyId: number): Promise<WorkOrderPg[]> {
        const workOrders = await WorkOrderPg.findAll({
            where: { companyId},
            include: [
                {model: UserPg,
                    as: 'creadoPor',
                    attributes: ['id', 'firstName', 'firstLastName']
                },
                {model: UserPg,
                    as: 'tecnico',
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar']
                }
            ]
        });
        return workOrders;
    }

    // ── Obtener solo las órdenes asignadas a un técnico ───
    async findByTecnico(tecnicoId: number, companyId: number): Promise<WorkOrderPg[]> {
        const workOrders = await WorkOrderPg.findAll({
            where: {tecnicoId, companyId},
            include: [
                {model: UserPg,
                    as: 'creadoPor',
                    attributes: ['id', 'firstName', 'firstLastName']
                },
                {model: UserPg,
                    as: 'tecnico',
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar']
                }
            ]
        });
        return workOrders;
    }

    // ── Obtener una orden por ID ───────────────────────────
    async findById(id: number): Promise<WorkOrderPg | null> {
        const workOrder = await WorkOrderPg.findByPk(id,{
            include: [
                {model: UserPg,
                    as: 'creadoPor',
                    attributes: [ 'id', 'firstName', 'firstLastName']
                },
                {model: UserPg,
                    as: 'tecnico',
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar']
                }
            ]
        });
        return workOrder;
    }

    // ── Actualizar el estado de una orden ─────────────────
    async updateStatus(id: number, estado: string): Promise<WorkOrderPg | null> {
        await WorkOrderPg.update(
            {estado},
            {where: {id} }
        );
        return await this.findById(id);
    }

    // ── Asignar un técnico a una orden ────────────────────
    async assignTechnician(id: number, tecnicoId: number, companyId: number): Promise<WorkOrderPg | null> {
        await WorkOrderPg.update(
            {tecnicoId},
            {where: {id, companyId}}
        );
        return await this.findById(id);
    }

    // ── Eliminar una orden ────────────────────────────────
    async delete(id: number): Promise<boolean> {
        const deleted = await WorkOrderPg.destroy(
            {where: {id}}
        );
        return deleted > 0;
    }
}

export default new WorkOrderRepository();
