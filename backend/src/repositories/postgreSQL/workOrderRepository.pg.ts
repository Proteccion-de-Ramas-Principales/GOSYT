import { WorkOrderPg } from '../../models/postgreSQL/WorkOrder.pg';
import { UserPg } from '../../models/postgreSQL/User.pg';
import { EvidencePg } from '../../models/postgreSQL/Evidence.pg';

// ─────────────────────────────────────────────────────────
//  WorkOrderRepository
//  Capa de acceso a datos para órdenes de trabajo.
//  Responsabilidad única: ejecutar consultas SQL via Sequelize.

//  Arquitectura:
//    Controller → Service → [ESTE ARCHIVO] → WorkOrderPg
// ─────────────────────────────────────────────────────────

class WorkOrderRepository {

    // ── Crear una orden nueva ─────────────────────────────
    async create(data: Partial<WorkOrderPg>): Promise<WorkOrderPg> {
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
                },
                {
                    model: EvidencePg,
                    attributes: ['id', 'url', 'createdAt', 'uploadedBy']
                }
            ],
            order: [['createdAt', 'DESC']]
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
                },
                {
                    model: EvidencePg,
                    attributes: ['id', 'url', 'createdAt', 'uploadedBy']
                }
            ],
            order: [['createdAt', 'DESC']]
        });
        return workOrders;
    }

    // ── Obtener una orden por ID ───────────────────────────
    async findById(id: number, companyId: number): Promise<WorkOrderPg | null> {
        const workOrder = await WorkOrderPg.findOne({
            where: {id, companyId},
            include: [
                {model: UserPg,
                    as: 'creadoPor',
                    attributes: [ 'id', 'firstName', 'firstLastName']
                },
                {model: UserPg,
                    as: 'tecnico',
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar']
                },
                {
                    model: EvidencePg,
                    attributes: ['id', 'url', 'createdAt', 'uploadedBy']

                }   
            ],
            order: [['createdAt', 'DESC']]
        });
        return workOrder;
    }

    // ── Actualizar el estado de una orden ─────────────────
    async updateStatus(id: number, companyId: number, estado: string): Promise<WorkOrderPg | null> {
        await WorkOrderPg.update(
            {estado},
            {where: {id, companyId} }
        );
        return await this.findById(id, companyId);
    }

    // ── Asignar un técnico a una orden ────────────────────
    async assignTechnician(id: number, tecnicoId: number, companyId: number): Promise<WorkOrderPg | null> {
        await WorkOrderPg.update(
            {tecnicoId},
            {where: {id, companyId}}
        );
        return await this.findById(id, companyId);
    }

    // ── Eliminar una orden ────────────────────────────────
    async delete(id: number, companyId: number): Promise<boolean> {
        const deleted = await WorkOrderPg.destroy(
            {where: {id, companyId}}
        );
        return deleted > 0;
    }
}

export default new WorkOrderRepository();
