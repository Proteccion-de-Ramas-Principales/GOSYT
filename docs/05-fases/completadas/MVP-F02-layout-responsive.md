# MVP-F02 — Layout Responsive y Vista de Órdenes

> **Estado:** 🟡 Código integrado en `develop` *(Pendiente verificación visual en navegadores reales a 360–1440 px)*

---

## 1. Qué se construyó

- Navegación responsive con Drawer móvil (`NavMobile.tsx`) y `DashboardLayout`.
- Cabecera con métricas operativas (`WorkOrderHeader.tsx`).
- Buscador con debounce y filtros táctiles por estado y prioridad (`WorkOrderFilters.tsx`).
- Vista dual adaptable: tabla en escritorio (`WorkOrderTable.tsx`) y tarjetas en móvil/tablet (`WorkOrderCard.tsx`), con skeletons (`WorkOrderSkeletons.tsx`) y acciones por orden (`WorkOrderRowActions.tsx`).
- Integrado en `develop` (PR #53 y #54).

---

## 2. Pendiente conocido

- Ejecutar la matriz de verificación visual en navegador real en `360`, `390`, `768`, `1024`, `1280` y `1440` px (incluida en [`../MVP-F11-validacion/03-frontend.md`](../MVP-F11-validacion/03-frontend.md)).
