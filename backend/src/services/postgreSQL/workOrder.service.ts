import { BadRequest, NotFound, Forbidden } from '../../utils/httpError';
import { responseBuilder } from '../../utils/responseBuilder';
import { workOrderRepository } from '../../repositories/postgreSQL/workOrder.repository.pg';
import { validateRequiredFields } from '../../utils/validators';
import { getIO } from '../../sockets/socketServer';
import { companyRepositoryPg } from '../../repositories/postgreSQL/company.repository.pg';
import { normalizeLimitDate } from '../../utils/slaCalculator';
import { UserPg } from '../../models/postgreSQL/User.pg';
import { notificationService } from './notification.service';


// Data Transfer Object (DTO) para la creación de órdenes
// Tipado estricto sin uso de 'any' para garantizar seguridad en tiempo de compilación.

export type WorkOrderStatus = 'pendiente' | 'asignada' | 'en_progreso' | 'reabierta' | 'completada' | 'cancelada';
export type WorkOrderPriority = 'baja' | 'media' | 'alta';

export interface CreateWorkOrderDTO {
    titulo: string;
    descripcion: string;
    prioridad?: WorkOrderPriority;
    estado?: WorkOrderStatus;
    fechaLimite?: string | Date | null;
    tecnicoIds?: number[];
    liderId?: number | null;
}

// Estados válidos del ciclo de vida de una orden de trabajo
const ESTADOS_VALIDOS: WorkOrderStatus[] = [
    'pendiente', 
    'asignada', 
    'en_progreso', 
    'reabierta', 
    'completada', 
    'cancelada'
];


// Service: WorkOrderService
// Responsabilidad: Capa de Lógica de Negocio y Orquestación.

class WorkOrderService {

    // Crear orden de trabajo con lógica de asignación y fecha normalizada
    async createOrder(data: CreateWorkOrderDTO, companyId: number, creadoPorId: number) {
        // 1. Validación de campos requeridos
        const { titulo, descripcion, prioridad, estado, fechaLimite, tecnicoIds, liderId } = data;
        validateRequiredFields({ titulo, descripcion }, ['titulo', 'descripcion']);

        // 2. Generar número de orden (ORD-YYYY-XXXX)
        const year = new Date().getFullYear();
        const random = Math.floor(Math.random() * 9000) + 1000;
        const numeroOrden = `ORD-${year}-${random}`;

        // 3. Normalizar fecha límite si se proporciona
        const normalizedFechaLimite = fechaLimite ? normalizeLimitDate(fechaLimite) : null;

        // 4. Regla de negocio de liderazgo: si hay líder, debe pertenecer al equipo de técnicos
        const finalTecnicoIds: number[] = Array.isArray(tecnicoIds) ? [...tecnicoIds] : [];
        const parsedLiderId = liderId ? Number(liderId) : null;
        if (parsedLiderId && !finalTecnicoIds.includes(parsedLiderId)) {
            finalTecnicoIds.push(parsedLiderId);
        }

        // 5. Regla de estado inicial: si nace con técnicos asignados, su estado es 'asignada'
        const initialEstado: WorkOrderStatus = finalTecnicoIds.length > 0 
            ? 'asignada' 
            : (estado || 'pendiente');

        // 6. Guardar orden en BD llamando al repositorio
        const orderData = {
            titulo,
            numeroOrden,
            descripcion,
            prioridad: prioridad || 'media',
            estado: initialEstado,
            fechaLimite: normalizedFechaLimite,
            companyId,
            creadoPorId,
            liderId: parsedLiderId,
            tecnicoIds: finalTecnicoIds,
        };

        const order = await workOrderRepository.create(orderData);

        // 7. Emitir evento WebSocket a la sala de la empresa
        try {
            getIO().to(`company_${companyId}`).emit('order:created', order);
        } catch {
            console.warn('⚠️ WebSocket no disponible al crear orden');
        }

        // 8. Retornar respuesta formateada
        return responseBuilder(
            true,
            "Orden creada Exitosamente", 
            { workOrder: order }
        );
    }

    // Listar todas las órdenes de la empresa
    async getCompanyOrders(companyId: number) {
        const existCompany = await companyRepositoryPg.findById(companyId);
        if (!existCompany) throw NotFound("No se encontro la empresa");

        const orders = await workOrderRepository.findAllByCompany(companyId);

        return orders.length > 0
            ? responseBuilder(true, "Ordenes encontradas", { workOrder: orders })
            : responseBuilder(true, "No se encontraron ordenes", { workOrder: [] });
    }

    // Listar órdenes asignadas al técnico autenticado
    async getMyOrders(tecnicoId: number, companyId: number) {
        if (!tecnicoId) throw NotFound("No se encontro el tecnico");
        if (!companyId) throw NotFound("No se encontro la empresa");

        const orders = await workOrderRepository.findByTecnico(tecnicoId, companyId);

        return orders.length > 0
            ? responseBuilder(true, "Ordenes encontradas", { workOrder: orders })
            : responseBuilder(true, "No se encontraron ordenes", { workOrder: [] });
    }

    // Asignar equipo de técnicos y líder de orden (MVP-F5)
    async assignTechnicians(
        orderId: number, 
        tecnicoIds: number[], 
        companyId: number, 
        actorId?: number, 
        liderId?: number | null
    ) {
        // 1. Verificar existencia de la orden y la empresa
        const existOrder = await workOrderRepository.findById(orderId, companyId);
        const existCompany = await companyRepositoryPg.findById(companyId);

        if (!existOrder) throw NotFound("No se encontro la orden");
        if (!existCompany) throw NotFound("No se encontro la empresa");

        // 2. Regla de negocio: Asegurar que si hay líder designado, esté incluido en los técnicos
        const finalTecnicoIds: number[] = Array.isArray(tecnicoIds) ? [...tecnicoIds] : [];
        const parsedLiderId = liderId !== undefined 
            ? (liderId ? Number(liderId) : null) 
            : existOrder.liderId;

        if (parsedLiderId && !finalTecnicoIds.includes(parsedLiderId)) {
            finalTecnicoIds.push(parsedLiderId);
        }

        // 3. Actualizar vínculos de técnicos en la tabla de asociación N:M
        await workOrderRepository.assignTechnicians(orderId, companyId, finalTecnicoIds);

        // 4. Determinar actualizaciones sobre la orden (liderId y estado)
        const updateData: { liderId?: number | null; estado?: WorkOrderStatus } = {};

        if (liderId !== undefined) {
            updateData.liderId = parsedLiderId;
        }

        // Regla de transición: de 'pendiente' a 'asignada' al recibir técnicos
        if (existOrder.estado === 'pendiente' && finalTecnicoIds.length > 0) {
            updateData.estado = 'asignada';
        }

        // 5. Si hay cambios en campos de la orden, persistir vía repositorio
        if (Object.keys(updateData).length > 0) {
            await workOrderRepository.update(orderId, companyId, updateData);
        }

        // 6. Cargar la orden actualizada con todas sus asociaciones
        const updatedOrder = await workOrderRepository.findById(orderId, companyId);

        // 7. Emitir evento WebSocket
        try {
            getIO().to(`company_${companyId}`).emit('order:assigned', { order: updatedOrder, actorId });
        } catch {
            console.warn('⚠️ WebSocket no disponible al asignar técnicos');
        }

        // 8. Persistir notificaciones en PostgreSQL para los técnicos asignados
        try {
            if (updatedOrder && finalTecnicoIds.length > 0) {
                await notificationService.notifyUsers(
                    companyId,
                    {
                        type: 'assigned',
                        title: 'Nueva Orden Asignada',
                        message: `Te han asignado la orden ${updatedOrder.numeroOrden}: ${updatedOrder.titulo}`,
                        link: `/dashboard/work-orders?orderId=${updatedOrder.id}`,
                    },
                    [],
                    finalTecnicoIds,
                    actorId
                );
            }
        } catch (err) {
            console.warn('⚠️ Error al persistir notificaciones de asignación:', err);
        }

        return responseBuilder(
            true,
            "Orden actualizada exitosamente",
            { workOrder: updatedOrder }
        );
    }

    // Cambiar estado de orden con validación granular de permisos de rol (MVP-F5)
    async updateStatus(
        orderId: number, 
        estado: string, 
        companyId: number, 
        actorId?: number, 
        actorRole?: string
    ) {
        // 1. Validar que la orden y la empresa existen
        const existOrder = await workOrderRepository.findById(orderId, companyId);
        const existCompany = await companyRepositoryPg.findById(companyId);

        if (!existOrder) throw NotFound("No se encontro la orden");
        if (!existCompany) throw NotFound("No se encontro la empresa");

        // 2. Validar que el nuevo estado es parte del ciclo de vida admitido
        const nuevoEstado = estado as WorkOrderStatus;
        if (!ESTADOS_VALIDOS.includes(nuevoEstado)) {
            throw BadRequest(`Estado invalido. valores permitidos: ${ESTADOS_VALIDOS.join(', ')}`);
        }

        // 3. Matriz de permisos para rol 'tecnico' (MVP-F5)
        if (actorRole === 'tecnico' && actorId) {
            const isAssigned = existOrder.tecnicos?.some((t: UserPg) => t.id === actorId) || existOrder.liderId === actorId;
            if (!isAssigned) {
                throw Forbidden("No estás asignado a esta orden de trabajo");
            }

            // Si la orden cuenta con un líder asignado, solo el líder puede darla por completada
            if (nuevoEstado === 'completada' && existOrder.liderId && existOrder.liderId !== actorId) {
                throw Forbidden("Solo el líder de la orden o un supervisor puede marcar la orden como completada");
            }
        }

        // 4. Actualizar estado mediante consulta de actualización en repositorio
        const updatedOrder = await workOrderRepository.updateStatus(orderId, companyId, nuevoEstado);

        // 5. Emitir evento WebSocket a la sala de la empresa
        try {
            getIO().to(`company_${companyId}`).emit('order:status_changed', { order: updatedOrder, actorId });
        } catch {
            console.warn('⚠️ WebSocket no disponible al actualizar estado');
        }

        // 6. Persistir notificación de cambio de estado en PostgreSQL para directivos y técnicos asignados
        try {
            if (updatedOrder) {
                const assignedTechIds = updatedOrder.tecnicos?.map((t: any) => Number(t.id)) || [];
                await notificationService.notifyUsers(
                    companyId,
                    {
                        type: 'status',
                        title: 'Cambio de Estado',
                        message: `La orden ${updatedOrder.numeroOrden} cambió a ${updatedOrder.estado}`,
                        link: `/dashboard/work-orders?orderId=${updatedOrder.id}`,
                    },
                    ['owner', 'jefe'],
                    assignedTechIds,
                    actorId
                );
            }
        } catch (err) {
            console.warn('⚠️ Error al persistir notificaciones de estado:', err);
        }

        return responseBuilder(
            true,
            "Orden actualizada exitosamente", 
            { workOrder: updatedOrder } 
        );
    }

    // Eliminar orden
    async deleteOrder(orderId: number, companyId: number) {
        const existOrder = await workOrderRepository.findById(orderId, companyId);
        if (!existOrder) throw NotFound("No se encontro la orden");

        const orderDeleted = await workOrderRepository.delete(orderId, companyId);
        if (!orderDeleted) throw NotFound("No se encontro la orden");

        return responseBuilder(
            true,
            "Orden eliminada exitosamente"
        );
    }
}

export default new WorkOrderService();
