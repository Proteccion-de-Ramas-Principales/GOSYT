# Guía 02 — Servicio de Órdenes

## CONCEPTO: ¿Qué hace el Servicio?

El servicio es el "cerebro" del módulo. Recibe datos del controller, los valida, ejecuta lógica de negocio y llama al repositorio. También es donde se emiten los eventos WebSocket.

```
Controller → [SERVICIO] → Repositorio → BD
                └──────→ getIO().emit() → Navegadores
```

**Responsabilidades del servicio (no del controller ni repositorio):**
- Validar que los campos requeridos existen
- Verificar permisos de negocio (ej: ¿puede este usuario asignar a ese técnico?)
- Emitir eventos WS después de operaciones críticas

---

## ESQUELETO — Tu tarea es completar los // TODO

Crea el archivo: `backend/src/services/workOrder.service.postg.ts`

```typescript
import { BadRequest, NotFound } from '../utils/httpError';
import { responseBuilder } from '../utils/response-builder';
import workOrderRepository from '../repositories/workOrderRepository.pg';
import { getIO } from '../sockets/socketServer';

class WorkOrderService {

    // ── Crear orden de trabajo ────────────────────────────
    async createOrder(data: any, companyId: number, creadoPorId: number) {
        const { titulo, descripcion, prioridad, fechaLimite } = data;

        // TODO 1: Validar que titulo y descripcion no estén vacíos
        // Pista: usa BadRequest("mensaje") como en los servicios de usuario
        // if (!titulo || !descripcion) throw BadRequest(...)

        // TODO 2: Auto-generar el número de orden con formato ORD-YYYY-XXX
        // Pista: Date.now() o new Date().getFullYear() + Math.random()
        // const numeroOrden = ...

        // TODO 3: Crear la orden en BD a través del repositorio
        // Recuerda pasar: titulo, descripcion, prioridad, fechaLimite,
        // numeroOrden, companyId, creadoPorId
        // const order = await workOrderRepository.create({...})

        // TODO 4: Retornar con responseBuilder
        // return responseBuilder("Orden creada", order)
    }

    // ── Listar órdenes de la empresa ──────────────────────
    async getCompanyOrders(companyId: number) {
        // TODO: llama al repositorio y retorna los resultados
        // Si no hay órdenes, ¿deberías lanzar NotFound o retornar []?
        // Recuerda lo que aprendiste en la Fase 5 con getAllEmployees
    }

    // ── Obtener mis órdenes (técnico) ─────────────────────
    async getMyOrders(tecnicoId: number, companyId: number) {
        // TODO: llama al repositorio con findByTecnico
    }

    // ── Asignar técnico a una orden ───────────────────────
    async assignTechnician(orderId: number, tecnicoId: number, companyId: number) {
        // TODO 1: Verificar que la orden existe (usa findById del repositorio)
        // Si no existe → NotFound

        // TODO 2: Asignar en BD
        // const updated = await workOrderRepository.assignTechnician(...)

        // TODO 3: Emitir evento WebSocket al técnico asignado
        // El evento debe llegar SOLO al técnico (no a la sala de la empresa)
        // Pero como el técnico está en la sala de su empresa, emite a la sala
        // y el frontend filtrará si el evento es para él
        try {
            // getIO().to(`company_${companyId}`).emit('order:assigned', updated)
        } catch {
            console.warn('⚠️ WebSocket no disponible');
        }

        // TODO 4: retornar responseBuilder
    }

    // ── Cambiar estado de una orden ───────────────────────
    async updateStatus(orderId: number, estado: string, companyId: number) {
        // TODO 1: Validar que el estado es uno de los permitidos
        // ['pendiente', 'en_progreso', 'completada', 'cancelada']

        // TODO 2: Actualizar en BD

        // TODO 3: Emitir 'order:status_changed' a la sala de la empresa

        // TODO 4: retornar responseBuilder
    }

    // ── Eliminar (cancelar) orden ─────────────────────────
    async deleteOrder(orderId: number) {
        // TODO: verificar que existe, eliminar, retornar respuesta
    }
}

export default new WorkOrderService();
```

---

## Preguntas de Examen

1. ¿Por qué el emit de WebSocket está en el SERVICIO y no en el CONTROLLER ni en el REPOSITORIO?
2. ¿Qué diferencia hay entre `order:assigned` (evento para asignación) y `employee:updated` (que ya implementaste)?
3. Si el repositorio lanza una excepción, ¿el emit de WS se ejecuta o no? ¿Por qué? (Pista: revisa el orden de las líneas)
