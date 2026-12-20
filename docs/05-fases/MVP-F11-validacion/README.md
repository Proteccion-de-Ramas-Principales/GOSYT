# MVP-F11 — Validación Integral, Limpieza y Release a Producción

> **Estado:** ⏳ Pendiente *(Fase final de cierre antes de promover `develop` a `main`)*
> **Rama sugerida:** `feat/mvp-f11-validacion` · **Depende de:** `MVP-F11A`, `MVP-F12`, `MVP-F07`, `MVP-F08`, `MVP-F09`, `MVP-F10` · **Estimación:** 2–3 días

---

## 1. Objetivo

Certificar la calidad integral del MVP completo antes de liberar a producción (`main`): pruebas E2E de todos los flujos, auditoría responsive en 6 resoluciones, accesibilidad, rendimiento, activación de `cleanupOldNotifications`, limpieza de código legacy y verificación del despliegue Docker en producción.

---

## 2. Alcance

### Entra
- Ejecución completa de los flujos UAT (`UAT-01` a `UAT-13` + nuevos flujos de `F07`, `F08`, `F09`, `F10`, `F12`).
- Auditoría visual responsive en `360`, `390`, `768`, `1024`, `1280` y `1440` px.
- Revisión de rendimiento según [`docs/performance-guide/README.md`](../../performance-guide/README.md) (índices, paginación, lazy loading, limpieza de eventos Socket).
- Programación del job periódico de `cleanupOldNotifications` en backend y corrección de discrepancias menores UI/Backend (ej. enlaces visibles para `jefe` en Sidebar).
- Limpieza de archivos legacy, temporales y scripts huérfanos.
- Verificación de build y arranque con `docker-compose.yml` de producción.

### NO entra
- Funcionalidades de Etapa 3 (`docs/historico/requeriments.md`: IA, GPS, PWA offline, marketplace).

---

## 3. Decisiones que requieren aprobación antes de implementar

> [!IMPORTANT] Requiere aprobación antes de implementar
> 1. **Borrado definitivo de código legacy:** confirmar antes de eliminar `backend/src/routes/*.js`, modelos/repositorios Mongo legacy (`company.model.ts`, `evidencias.ts`, `orden.tareas.ts`, etc.) y temporales (`test_*.ts`, `uploads/tmp-*`, `temp_develop_auth.tsx`, `scratch_list_issues.js`).
> 2. **Sidebar para rol `jefe`:** decidir si se ocultan en Sidebar los enlaces *Facturación* y *Mejorar Plan* al rol `jefe` (ya que en backend están restringidos al `owner`) y en `ViewEmployees` activar el filtro real del input `"Buscar personal:"`.
> 3. **Feature flags en producción:** confirmar qué flags (`VITE_FEATURE_CHAT`, `PHOTOS`, `MATERIALS`, `EXPENSES`, `ATTENDANCE`) quedarán en `true` en el release a `main`.

---

## 4. Sub-fases sugeridas

- **Sub-fase A (Limpieza + ajustes finales):** limpiar legacy, arreglar `backend/.env.example`, conectar cron de `cleanupOldNotifications`, alinear Sidebar de `jefe` y buscador de `ViewEmployees`.
- **Sub-fase B (Auditoría E2E, Responsive y Rendimiento):** ejecutar pruebas en las 6 resoluciones, revisar índices/paginación y probar Docker producción.
- **Sub-fase C (Release):** merge a `develop`, verificación de CI en verde y PR final `develop → main`.
