# MVP-F05 — Liderazgo, Permisos y Actividad

> **Estado:** ✅ Completada

---

## 1. Qué se construyó

1. **Modelo y asignación de Líder:** columna nullable `liderId` en `WorkOrderPg` (`work_orders`) y tabla pivote `WorkOrderTechnicianPg` (`work_order_technicians`). Si al asignar `liderId` no estaba incluido en `tecnicoIds`, el backend lo agrega automáticamente.
2. **Regla de autorización al completar:** si una orden tiene `liderId`, un `tecnico` que **no** sea el líder recibe `403 Forbidden` al intentar marcarla como `completada`; solo el líder, `jefe` u `owner` pueden completarla.
3. **UI diferenciada:** corona/insignia de Líder 👑 en `WorkOrderForm`, `AssignTechnicianForm`, `WorkOrderTable`, `WorkOrderCard` y `WorkOrderDetailModal`.
4. **Tests:** `LeadershipAndPermissions.test.tsx` en frontend y casos de liderazgo en `workOrder.service.test.ts`.
