# MVP-F03 — Componentes de Órdenes y Detalle Modular

> **Estado:** ✅ Completada *(Las pestañas Fotos, Materiales y Costos quedaron como placeholders controlados por feature flags hasta F7/F8/F9)*

---

## 1. Qué se construyó

- Extracción del detalle de orden desde `WorkOrdersPage.tsx` hacia `frontend/src/features/work-orders/components/detail/`:
  - `WorkOrderDetailModal.tsx` (contenedor y permisos por rol).
  - `OrderDetailTabs.tsx` (barra de pestañas controlada por `isFeatureEnabled`).
  - `tabs/OverviewTab.tsx` (información general, creador, equipo asignado y acciones).
  - Placeholders desacoplados: `ChatTab.tsx` (luego implementado en `MVP-F06`), `PhotosTab.tsx` (`MVP-F07`), `MaterialsTab.tsx` (`MVP-F08`) y `CostsTab.tsx` (`MVP-F09`).
- Infraestructura base de pruebas unitarias AAA en `workOrder.service.test.ts` (Jest) y `WorkOrderDetailModal.test.tsx` (Vitest).
