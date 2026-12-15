# MVP-F12 — Guía de Implementación Frontend

Intégrate directamente dentro de `frontend/src/features/dashboard-superAdmin/` respetando su diseño actual (`AdminMainPage.tsx` + `MetricCard.tsx` + API pura `superAdmin.api.ts`).

---

## Archivos a crear o modificar

1. `frontend/src/features/dashboard-superAdmin/types/superAdminCompany.types.ts` *(nuevo)* — interfaces de métricas, empresa en listado, detalle y payloads.
2. `frontend/src/features/dashboard-superAdmin/api/superAdminCompanies.api.ts` *(nuevo)* — funciones puras con `request()` (igual que `superAdmin.api.ts`).
3. `frontend/src/lib/queryKeys.ts` — añadir `superAdminKeys` (`metrics`, `companies`, `companyDetail(id)`).
4. `frontend/src/features/dashboard-superAdmin/hooks/TanStack-Query/`:
   - `useSuperAdminMetricsQuery.ts`
   - `useSuperAdminCompaniesQuery.ts`
   - `useSuperAdminCompanyDetailQuery.ts`
   - `useUpdateCompanyPlanMutation.ts`
   - `useToggleCompanyStatusMutation.ts`
   - `useDestroyCompanyMutation.ts`
5. `frontend/src/features/dashboard-superAdmin/components/`:
   - `CompaniesSection.tsx` (buscador, filtros por estado, tabla desktop y tarjetas mobile)
   - `CompanyDetailModal.tsx` (info dueño, consumo de cupos `usersCount / maxUsers`, formulario de plan manual / extensión demo, toggle suspender/reactivar)
   - `DestroyCompanyModal.tsx` (modal rojo crítico: muestra resumen de qué se destruirá y exige escribir exactamente `company.companyName` para habilitar el botón)
6. `frontend/src/features/dashboard-superAdmin/page/AdminMainPage.tsx`:
   - Agregar pestañas superiores o selector de vista: **`Solicitudes (Leads)`** | **`Empresas y Suscripciones`**.
   - Mantener intacta la sección de Leads existente.

---

## Reglas de UX y diseño

- Reutiliza `MetricCard` para las tarjetas de KPIs globales (Total Empresas, Activas, Demo, MRR Estimado).
- Muestra el cupo visual con barra o badge (`6 / 8 usuarios` o `15 / Ilimitado`).
- En `DestroyCompanyModal.tsx`, el botón **"Eliminar empresa definitivamente"** debe permanecer `disabled` hasta que `inputValue === company.companyName` (comparación exacta) y deshabilitarse mientras `isPending` es `true`.
- Responsive obligatorio: tabla en `hidden lg:block` y tarjetas en `lg:hidden` (mismo patrón que `WorkOrdersPage`).
