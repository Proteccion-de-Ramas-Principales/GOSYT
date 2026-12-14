# MVP-F04 — Alertas de Vencimiento (SLA) y Notificaciones

> **Estado:** ✅ Completada

---

## 1. Qué se construyó

1. **Cálculo de SLA:** `backend/src/utils/slaCalculator.ts` y `frontend/src/features/work-orders/utils/sla.ts` + componente `WorkOrderSlaBadge.tsx` (`en_tiempo`, `por_vencer` ≤ 24h, `vencida`).
2. **Notificaciones persistentes en PostgreSQL:**
   - Modelo `NotificationPg` (`notifications`), repositorio y `notification.service.ts`.
   - Endpoints en `backend/src/routes/notification.routes.ts` (`/gosyt/notifications/my`, `read-all`, `read/:notificationId`, `clear`, `notifyUsers`).
   - Generación automática al asignar técnicos y al cambiar estado de órdenes (excluyendo al actor).
3. **Campana interactiva en Header:** `frontend/src/features/notifications/` + lectura individual/masiva y borrado en BD, con navegación hacia `/dashboard/work-orders?orderId=<id>`.

---

## 2. Pendientes menores conocidos

- `cleanupOldNotifications(7)` existe en `notification.service.ts`, pero ningún cron periódico lo ejecuta aún (se conecta en `MVP-F11`).
- `socketServer.ts` no une aún los clientes a `user-socket-${userId}` (se conecta en `MVP-F11A`).
