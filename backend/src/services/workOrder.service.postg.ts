import { BadRequest, NotFound } from '../utils/httpError';
import { responseBuilder } from '../utils/response-builder';
import workOrderRepository from '../repositories/postgreSQL/workOrderRepository.pg';
import { validateRequiredFields } from '../utils/validators';
import { getIO } from '../sockets/socketServer';
import { WorkOrderPg } from '../models/postgreSQL/WorkOrder.pg';
import companyRepositoryPg from '../repositories/postgreSQL/companyRepository.pg';

// ─────────────────────────────────────────────────────────
//  WorkOrderService
//
//  Lógica de negocio para órdenes de trabajo.
//  Valida, transforma y delega al repositorio.
//  También emite eventos WebSocket tras operaciones críticas.
//
//  Arquitectura:
//    Controller → [ESTE ARCHIVO] → Repository → BD
//                              └──→ getIO().emit() → Sockets
// ─────────────────────────────────────────────────────────

// Estados válidos para el ciclo de vida de una orden
const ESTADOS_VALIDOS = ['pendiente', 'en_progreso', 'asignada', 'reabierta', 'completada', 'cancelada'];

//Funcion para construir respuestas de ordenes
const responsesBuilder = ( message: string, order: WorkOrderPg | WorkOrderPg[] | null) => {
    return responseBuilder(
        message,
        null,
        null,
        null,
        null,
        order,
    );
}

//Clase para manejar la logica de negocio de las ordenes
class WorkOrderService {

    // ── Crear orden ───────────────────────────────────────
    async createOrder(data: any, companyId: number, creadoPorId: number) {
        //1: Desestructuracion de data y validacion de campos requeridos
        const { titulo, descripcion, prioridad, estado, fechaLimite, tecnicoIds } = data;

        validateRequiredFields({titulo, descripcion}, ['titulo', 'descripcion']);
        
        //2: Generar numero de orden por defecto 
        const year = new Date().getFullYear();
        const random = Math.floor(Math.random()*9000) + 1000;
        const numeroOrden = 'ORD-' + year + '-' + random; 
        
        //3: Construir objeto de orden
        const orderData = {
            titulo,
            numeroOrden,
            descripcion,
            prioridad,
            estado: (tecnicoIds && tecnicoIds.length > 0) ? 'asignada' : (estado || 'pendiente'),
            fechaLimite,
            companyId,
            creadoPorId,
            tecnicoIds: tecnicoIds || [], // Array de IDs
        }

        //4: Crear orden en la base de datos
        const order = await workOrderRepository.create(orderData)
        
        //5: Emitir evento Websocket a la sala de la empresa
        try {
            getIO().to(`company_${companyId}`).emit('order:created', order);
        } catch (error) {
            console.warn(' webSocket no disponible')
        }

        //6: Retornar orden creada
        return responsesBuilder("Orden creada Exitosamente", order);
    }

    // ── Listar órdenes de la empresa ──────────────────────
    async getCompanyOrders(companyId: number) {

        //1: Validar que la empresa existe
        const existCompany = await companyRepositoryPg.findById(companyId);
        if(!existCompany) throw NotFound("No se encontro la empresa");
        
        //2: Obtener ordenes de la empresa
        const orders = await workOrderRepository.findAllByCompany(companyId);
        
        //3: Retornar ordenes
        return orders.length > 0 
        ? responsesBuilder("Ordenes encontradas", orders) 
        : responsesBuilder("No se encontraron ordenes", []);
    }

    // ── Ver solo las órdenes del técnico autenticado ──────
    async getMyOrders(tecnicoId: number, companyId: number) {

        // 1: Validar si existe tecnico y empresa
        if(!tecnicoId) throw NotFound("No se encontro el tecnico");
        if(!companyId) throw NotFound("No se encontro la empresa");
        
        // 2: Obtener ordenes del técnico seleccionado (ahora busca en N:M)
        const orders = await workOrderRepository.findByTecnico(tecnicoId, companyId);
        
        //3: Retornar ordenes
        return orders.length > 0 
        ? responsesBuilder("Ordenes encontradas", orders)
        : responsesBuilder("No se encontraron ordenes", []);
    }

    // ── Asignar técnicos (Múltiples) ───────────────────────
    async assignTechnicians(orderId: number, tecnicoIds: number[], companyId: number, actorId?: number) {

        // 1: verificar que la orden y empresa existen
        const existOrder = await workOrderRepository.findById(orderId, companyId)
        const existCompany = await companyRepositoryPg.findById(companyId);

        if(!existOrder) throw NotFound("No se encontro la orden");
        if(!existCompany) throw NotFound("No se encontro la empresa");

        // 2: Asignar técnicos en BD (ahora recibe un array)
        const updated = await workOrderRepository.assignTechnicians(orderId, tecnicoIds, companyId);

        // 2.1: Si la orden estaba "pendiente", cambiar automáticamente a "asignada"
        if (updated && updated.estado === 'pendiente' && tecnicoIds.length > 0) {
            await workOrderRepository.updateStatus(orderId, companyId, 'asignada');
            updated.estado = 'asignada';
        }

        // 3: Emitir evento WebSocket a la sala de la empresa
        try {
            getIO().to(`company_${companyId}`).emit('order:assigned', { order: updated, actorId });
        } catch {
            console.warn('⚠️ WebSocket no disponible');
        }

        // 4: Retornar con responseBuilder
        return responsesBuilder("Orden actualizada exitosamente", updated);
    } 

    // ── Cambiar estado ────────────────────────────────────
    async updateStatus(orderId: number, estado: string, companyId: number, actorId?: number) {
        // 1: Validar que orden y empresa existen
        const existOrder = await workOrderRepository.findById(orderId, companyId);
        const existCompany = await companyRepositoryPg.findById(companyId);

        if(!existOrder) throw NotFound("No se encontro la orden");
        if(!existCompany) throw NotFound("No se encontro la empresa");
        
        // 2: Validar que el estado es valido
        if(!ESTADOS_VALIDOS.includes(estado)) throw BadRequest("Estado invalido. valores permitidos:" + ESTADOS_VALIDOS.join(", "));

        // 3: Actualizar en BD
        const updated = await workOrderRepository.updateStatus(orderId, companyId, estado);

        // 4: Emitir evento 'order:status_changed' a la sala de la empresa
        try {
              getIO().to(`company_${companyId}`).emit('order:status_changed', { order: updated, actorId });
        } catch {
            console.warn('⚠️ WebSocket no disponible');
        }

        // 5: Retornar con responseBuilder
        return responsesBuilder("Orden actualizada exitosamente", updated);
    }

    // ── Eliminar orden ────────────────────────────────────
    async deleteOrder(orderId: number, companyId: number) {
        // 1: Verificar que existe la orden
        const existOrder = await workOrderRepository.findById(orderId, companyId);
        if(!existOrder) throw NotFound("No se encontro la orden");

        // 2: Eliminar con repositorio.delete(orderId)
        const orderDeleted = await workOrderRepository.delete(orderId, companyId);
        if(!orderDeleted) throw NotFound("No se encontro la orden");

        return responseBuilder("Orden eliminada exitosamente");
    }
} 

export default new WorkOrderService();
