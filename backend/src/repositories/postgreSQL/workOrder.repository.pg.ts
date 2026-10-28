import { WorkOrderPg } from '../../models/postgreSQL/WorkOrder.pg';
import { UserPg } from '../../models/postgreSQL/User.pg';
import { EvidencePg } from '../../models/postgreSQL/Evidence.pg';

// Tipos fuertemente tipados para los datos de persistencia de órdenes
export interface CreateWorkOrderData {
    titulo: string;
    numeroOrden: string;
    descripcion: string;
    prioridad: 'baja' | 'media' | 'alta';
    estado?: 'pendiente' | 'asignada' | 'en_progreso' | 'reabierta' | 'completada' | 'cancelada';    
    fechaLimite?: Date | null;
    companyId: number;
    creadoPorId: number;
    liderId?: number | null;
    tecnicoIds?: number[];
}

export interface UpdateWorkOrderData {
    titulo?: string;
    descripcion?: string;
    prioridad?: 'baja' | 'media' | 'alta';
    estado?: 'pendiente' | 'asignada' | 'en_progreso' | 'reabierta' | 'completada' | 'cancelada';
    fechaLimite?: Date | null;
    liderId?: number | null;
}


// Repository: WorkOrder (PostgreSQL)
// Responsabilidad única: Ejecutar consultas SQL / Sequelize.
// No contiene reglas de negocio ni decisiones condicionales.

class WorkOrderRepository {

    // Query: Insertar orden nueva y relacionar técnicos si vienen definidos
    async create(data: CreateWorkOrderData): Promise<WorkOrderPg> {
        const { tecnicoIds, ...orderData } = data;
        const workOrder = await WorkOrderPg.create(orderData as Partial<WorkOrderPg>);

        if (tecnicoIds && Array.isArray(tecnicoIds) && tecnicoIds.length > 0) {
            await workOrder.setTecnicos(tecnicoIds);
        }

        const expanded = await this.findById(workOrder.id, workOrder.companyId);
        return expanded || workOrder;
    }

    // Query: Obtener todas las órdenes de una empresa
    async findAllByCompany(companyId: number): Promise<WorkOrderPg[]> {
        return await WorkOrderPg.findAll({
            where: { companyId },
            include: [
                {
                    model: UserPg,
                    as: 'creadoPor',
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar', 'role']
                },
                {
                    model: UserPg,
                    as: 'lider',
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar', 'role']
                },
                {
                    model: UserPg,
                    as: 'tecnicos',
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar', 'role']
                },
                {
                    model: EvidencePg,
                    attributes: ['id', 'url', 'createdAt']
                }
            ],
            order: [['createdAt', 'DESC']]
        });
    }

    // Query: Obtener órdenes donde un técnico específico participa
    async findByTecnico(tecnicoId: number, companyId: number): Promise<WorkOrderPg[]> {
        return await WorkOrderPg.findAll({
            where: { companyId },
            include: [
                {
                    model: UserPg,
                    as: 'creadoPor',
                    attributes: ['id', 'firstName', 'firstLastName']
                },
                {
                    model: UserPg,
                    as: 'lider',
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar', 'role']
                },
                {
                    model: UserPg,
                    as: 'tecnicos',
                    where: { id: tecnicoId },
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar']
                },
                {
                    model: EvidencePg,
                    attributes: ['id', 'url']
                }
            ],
            order: [['createdAt', 'DESC']]
        });
    }

    // Query: Obtener una orden por ID y empresa con todas sus relaciones
    async findById(id: number, companyId: number): Promise<WorkOrderPg | null> {
        return await WorkOrderPg.findOne({
            where: { id, companyId },
            include: [
                {
                    model: UserPg,
                    as: 'creadoPor',
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar']
                },
                {
                    model: UserPg,
                    as: 'lider',
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar', 'role']
                },
                {
                    model: UserPg,
                    as: 'tecnicos',
                    attributes: ['id', 'firstName', 'firstLastName', 'avatar']
                },
                {
                    model: EvidencePg as unknown as typeof EvidencePg,
                    as: 'evidencias',
                    attributes: ['id', 'url', 'createdAt']
                }
            ]
        });
    }

    // Query: Actualización pura de campos en la tabla work_orders
    async update(id: number, companyId: number, data: UpdateWorkOrderData): Promise<WorkOrderPg | null> {
        await WorkOrderPg.update(data, { where: { id, companyId } });
        return await this.findById(id, companyId);
    }

    // Query: Actualizar el estado de una orden (wrapper específico sobre update)
    async updateStatus(id: number, companyId: number, estado: string): Promise<WorkOrderPg | null> {
        return await this.update(id, companyId, {
            estado: estado as 'pendiente' | 'asignada' | 'en_progreso' | 'reabierta' | 'completada' | 'cancelada'
        });
    }

    // Query: Actualizar los vínculos de técnicos en la tabla de unión N:M
    async assignTechnicians(id: number, companyId: number, tecnicoIds: number[]): Promise<void> {
        const workOrder = await WorkOrderPg.findOne({ where: { id, companyId } });
        if (workOrder) {
            await workOrder.setTecnicos(tecnicoIds);
        }
    }

    // Query: Eliminar una orden por ID y empresa
    async delete(id: number, companyId: number): Promise<boolean> {
        const deleted = await WorkOrderPg.destroy({ where: { id, companyId } });
        return deleted > 0;
    }
}

export const workOrderRepository = new WorkOrderRepository();
