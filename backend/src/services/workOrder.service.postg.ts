import { BadRequest, NotFound } from '../utils/httpError';
import { responseBuilder } from '../utils/response-builder';
import workOrderRepository from '../repositories/workOrderRepository.pg';
import { getIO } from '../sockets/socketServer';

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
const ESTADOS_VALIDOS = ['pendiente', 'en_progreso', 'completada', 'cancelada'];

class WorkOrderService {

    // ── Crear orden ───────────────────────────────────────
    async createOrder(data: any, companyId: number, creadoPorId: number) {
        const { titulo, descripcion, prioridad, fechaLimite, tecnicoId } = data;

        // TODO 1: Validar que titulo y descripcion existan
        // Si falta alguno → throw BadRequest("mensaje descriptivo")
        // Pista: mira cómo validateRequiredFields funciona en user.services.postg.ts
        // O usa un if sencillo: if (!titulo || !descripcion) throw BadRequest(...)

        // TODO 2: Auto-generar numeroOrden con formato "ORD-YYYY-XXXXX"
        // YYYY = año actual, XXXXX = número aleatorio de 5 dígitos
        // Ejemplo resultado: "ORD-2024-48291"
        // Pista: new Date().getFullYear() y Math.floor(Math.random() * 90000) + 10000
        const numeroOrden = ''; // ← reemplaza este string vacío

        // TODO 3: Crear la orden en BD via repositorio
        // Pasa: { titulo, descripcion, prioridad, fechaLimite, numeroOrden, companyId, creadoPorId, tecnicoId }
        // Recuerda: tecnicoId puede ser undefined/null (la orden puede crearse sin asignar)
        const order = null; // ← reemplaza con la llamada al repositorio

        // TODO 4: Retornar con responseBuilder
        // return responseBuilder("Orden creada exitosamente", order)
        throw new Error('TODO: implementar createOrder');
    }

    // ── Listar órdenes de la empresa ──────────────────────
    async getCompanyOrders(companyId: number) {
        // TODO: llama al repositorio y retorna el resultado directamente
        // ¿Deberías lanzar NotFound si no hay órdenes o retornar []?
        // Reflexiona: una empresa NUEVA no tiene órdenes. ¿Es un error o un estado válido?
        throw new Error('TODO: implementar getCompanyOrders');
    }

    // ── Ver solo las órdenes del técnico autenticado ──────
    async getMyOrders(tecnicoId: number, companyId: number) {
        // TODO: llama al repositorio con findByTecnico(tecnicoId, companyId)
        throw new Error('TODO: implementar getMyOrders');
    }

    // ── Asignar técnico ───────────────────────────────────
    async assignTechnician(orderId: number, tecnicoId: number, companyId: number) {
        // TODO 1: Verificar que la orden existe con repositorio.findById(orderId)
        // Si no existe → throw NotFound("Orden no encontrada")

        // TODO 2: Asignar técnico en BD
        // const updated = await workOrderRepository.assignTechnician(orderId, tecnicoId)

        // TODO 3: Emitir evento WebSocket a la sala de la empresa
        // El técnico está en la sala "company_X", recibirá el evento
        // y el frontend filtrará si es para él
        try {
            // getIO().to(`company_${companyId}`).emit('order:assigned', updated)
        } catch {
            console.warn('⚠️ WebSocket no disponible');
        }

        // TODO 4: Retornar con responseBuilder
        throw new Error('TODO: implementar assignTechnician');
    }

    // ── Cambiar estado ────────────────────────────────────
    async updateStatus(orderId: number, estado: string, companyId: number) {
        // TODO 1: Validar que el estado recibido está en ESTADOS_VALIDOS
        // Pista: ESTADOS_VALIDOS.includes(estado)
        // Si no está → throw BadRequest("Estado inválido. Valores permitidos: ...")

        // TODO 2: Actualizar en BD
        // const updated = await workOrderRepository.updateStatus(orderId, estado)

        // TODO 3: Emitir evento 'order:status_changed' a la sala de la empresa
        try {
            // getIO().to(`company_${companyId}`).emit('order:status_changed', updated)
        } catch {
            console.warn('⚠️ WebSocket no disponible');
        }

        // TODO 4: Retornar con responseBuilder
        throw new Error('TODO: implementar updateStatus');
    }

    // ── Eliminar orden ────────────────────────────────────
    async deleteOrder(orderId: number) {
        // TODO 1: Verificar que existe
        // TODO 2: Eliminar con repositorio.delete(orderId)
        // TODO 3: Si deleted es false → throw NotFound
        // TODO 4: Retornar con responseBuilder("Orden eliminada", { id: orderId })
        throw new Error('TODO: implementar deleteOrder');
    }
}

export default new WorkOrderService();
