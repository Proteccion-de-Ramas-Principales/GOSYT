# MVP-F11A — Modelo de Datos y Contratos de Sesión

Esta fase **no crea ni modifica tablas** en PostgreSQL ni colecciones en MongoDB.

---

## 1. Datos utilizados (ya existentes)

- **Payload del `accessToken` JWT** (emitido en `backend/src/services/postgreSQL/auth.service.ts`):
  ```ts
  interface SocketUserPayload {
    id: number;
    role: 'superadmin' | 'owner' | 'jefe' | 'tecnico';
    companyId: number;
  }
  ```
- **Verificación de usuario activo:** opcionalmente consultar `UserPg.findByPk(payload.id)` en el handshake si se quiere rechazar de inmediato a usuarios dados de baja lógica antes de que expire su token de 15 min.
- **Verificación de `join:order`:** consulta en PostgreSQL a `WorkOrderPg` + `WorkOrderTechnicianPg` vía `workOrderRepository.findById(orderId, companyId)`.

---

## 2. Salas Socket.io después de `MVP-F11A`

| Sala | Quién entra (asignado por el servidor) |
|---|---|
| `company_${user.companyId}` | Todo usuario autenticado (`owner`, `jefe`, `tecnico`) |
| `user-socket-${user.id}` | Todo usuario autenticado (conecta por fin `notification.service.ts`) |
| `superadmin_global` | Solo `user.role === 'superadmin'` |
| `order_${orderId}` | Solo si `join:order` pasa validación de empresa y asignación |
