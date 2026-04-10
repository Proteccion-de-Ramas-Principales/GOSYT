import { WorkOrderPg } from '../../models/postgreSQL/WorkOrder.pg';
import { UserPg } from '../../models/postgreSQL/User.pg';
import { EvidencePg } from '../../models/postgreSQL/Evidence.pg';

class WorkOrderRepository {

    // ── Crear una orden nueva ─────────────────────────────
    async create(data: any): Promise<WorkOrderPg> {
        // Extraemos tecnicoIds para manejarlos por separado (N:M)
        const { tecnicoIds, ...orderData } = data;
        const workOrder = await WorkOrderPg.create(orderData);
        
        // Si vienen técnicos, los vinculamos via la tabla de unión
        if (tecnicoIds && Array.isArray(tecnicoIds)) {
            await (workOrder as any).setTecnicos(tecnicoIds);
        }

        const expanded = await this.findById(workOrder.id, workOrder.companyId);
        return expanded || workOrder;
    }

    // ── Obtener todas las órdenes de una empresa ──────────
    async findAllByCompany(companyId: number): Promise<WorkOrderPg[]> {
        return await WorkOrderPg.findAll({
            where: { companyId },
            include: [
                { model: UserPg, as: 'creadoPor', 
                   attributes: ['id', 'firstName', 'firstLastName', 'avatar'] 
                },
                { model: UserPg, as: 'tecnicos', 
                   attributes: ['id', 'firstName', 'firstLastName', 'avatar'] 
                },
                { model: EvidencePg, 
                   attributes: ['id', 'url', 'createdAt'] 
                }
            ],
            order: [['createdAt', 'DESC']]
        });
    }

    // ── Obtener órdenes donde un técnico específico participa ──
    async findByTecnico(tecnicoId: number, companyId: number): Promise<WorkOrderPg[]> {
        // En Sequelize, para filtrar por una relación N:M se usa el include con 'where'
        return await WorkOrderPg.findAll({
            where: { companyId },
            include: [
                { model: UserPg, as: 'creadoPor', attributes: ['id', 'firstName', 'firstLastName'] },
                { 
                    model: UserPg, 
                     as: 'tecnicos', 
                     where: { id: tecnicoId }, 
                     attributes: ['id', 'firstName', 'firstLastName', 'avatar'] 
                },
                { model: EvidencePg, 
                    attributes: ['id', 'url'] 
                }
            ],
            order: [['createdAt', 'DESC']]
        });
    }

    // ── Obtener una orden por ID ───────────────────────────
    async findById(id: number, companyId: number): Promise<WorkOrderPg | null> {
        return await WorkOrderPg.findOne({
            where: { id, companyId },
            include: [
                { model: UserPg, as: 'creadoPor', 
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar'] 

                },
                { model: UserPg as any, as: 'tecnicos', 
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar'] 
                },
                { model: EvidencePg, 
                    attributes: ['id', 'url', 'createdAt'] 
                }
            ]
        });
    }

    // ── Actualizar el estado de una orden ─────────────────
    async updateStatus(id: number, companyId: number, estado: string): Promise<WorkOrderPg | null> {
        await WorkOrderPg.update(
            { estado }, 
            { where: { id, companyId }}
        );
        return await this.findById(id, companyId);
    }

    // ── Asignar múltiples técnicos a una orden ──────────────
    async assignTechnicians(id: number, tecnicoIds: number[], companyId: number): Promise<WorkOrderPg | null> {
        const workOrder = await WorkOrderPg.findOne({ where: { id, companyId } });
        if (workOrder) {
            await (workOrder as any).setTecnicos(tecnicoIds);
        }
        return await this.findById(id, companyId);
    }

    // ── Eliminar una orden ────────────────────────────────
    async delete(id: number, companyId: number): Promise<boolean> {
        const deleted = await WorkOrderPg.destroy({ where: { id, companyId } });
        return deleted > 0;
    }
}

export default new WorkOrderRepository();
