# MVP-F12 — Panel SuperAdmin: Multiempresa, Planes Manuales y Destrucción en Cascada

> **Estado:** ⏳ Pendiente *(Hoy `superAdmin.routes.ts` únicamente gestiona leads; falta el 100 % de este módulo)*
> **Rama sugerida:** `feat/mvp-f12-superadmin` · **Depende de:** `MVP-F11A` (recomendado) · **Estimación:** 4–5 días

---

## 1. Objetivo

Convertir `/dashboard/superadmin` en un centro real de control SaaS multiempresa: consultar empresas y su uso, asignar o extender planes manualmente sin Stripe, monitorear KPIs globales (MRR) y ejecutar la eliminación total en cascada (PostgreSQL + MongoDB + Cloudinary) con confirmación de seguridad.

---

## 2. Historias de usuario

- Como **superadmin**, quiero ver todas las empresas registradas con su estado, plan, usuarios activos y órdenes para dar soporte comercial.
- Como **superadmin**, quiero asignar un plan (`basic`, `intermediate`, `advanced`) o extender días de `demo` manualmente a una empresa que pagó por transferencia o es de cortesía.
- Como **superadmin**, quiero suspender o reactivar una empresa (`isActive = false/true`) si incumple términos o solicita pausa.
- Como **superadmin**, quiero eliminar por completo una empresa de prueba o cancelada sin dejar registros huérfanos en PostgreSQL, MongoDB ni Cloudinary.

---

## 3. Alcance

### Entra
- **Sub-fase A:** Listado paginado/filtrable de empresas (búsqueda por nombre, filtro activa/demo/suspendida/expirada) y modal o vista de detalle (usuarios, órdenes, suscripción, historial de pagos).
- **Sub-fase B:** Gestión manual de suscripción (cambiar `planId`, cambiar `status`, extender `expiresAt` en N días o fecha exacta) y suspender/reactivar empresa (`CompanyPg.isActive`).
- **Sub-fase C:** KPIs globales en cabecera: total empresas, activas vs demo vs suspendidas, MRR estimado y distribución por plan.
- **Sub-fase D:** Destrucción total en cascada (transacción ACID en PostgreSQL + limpieza en MongoDB + borrado en Cloudinary) con modal que exige escribir el nombre exacto de la empresa y log de auditoría.
- **Sub-fase E:** Subsanación de Leads y rechazo con comentario visible: solicitar corrección al lead guardando el comentario, enviándolo por Gmail (Resend) y enlace de WhatsApp (`wa.me`) para que corrija datos o suba un documento quedando `Pendiente`; y al rechazar definitivo, guardar/mostrar motivo de bloqueo antes de eliminar si todos los datos son falsos.

### NO entra
- Impersonación (entrar "como" un usuario de la empresa cliente) — fuera de alcance por seguridad.
- Reembolsos automáticos en Stripe desde este panel.

---

## 4. Reglas de negocio y seguridad

1. **Acceso exclusivo `superadmin`:** todas las rutas llevan `AuthenticateToken` y `VerifyRole('superadmin')`. **No** llevan `checkSubscription`, porque la empresa del propio `superadmin` ("GOSYT Demo Company" o interna) nunca debe bloquear la administración global.
2. **Protección de la empresa propia:** impedir que el `superadmin` elimine o suspenda la empresa a la que pertenece su propio usuario (`companyId === req.user.companyId`), para evitar auto-bloqueo.
3. **Orden de destrucción (PostgreSQL primero):** nunca borrar en MongoDB antes del commit en PostgreSQL; si falla la transacción PG, no se pierde nada ni en PG ni en Mongo. Si falla Mongo/Cloudinary tras el commit PG, registrar el error para limpieza diferida y reportar advertencia al `superadmin`.
4. **Cálculo del MRR:** suma de `Plan.priceMonthly` de suscripciones con `status === 'active'` (excluye `trial`/`demo`, `expired` y `canceled`).

---

## 5. Decisiones aprobadas para implementar

> [!NOTE] Aprobado por el usuario (2026-12-16)
> 1. **Registro de auditoría (`superadmin_audit_logs` en MongoDB):** se guarda registro de cambios manuales de plan, suspensiones y destrucción de empresas (`actorId`, `companyName`, `motivo`, `fecha`).
> 2. **Leads al destruir empresa:** al destruir una empresa en Sub-fase D, se elimina/desvincula el `Lead` de MongoDB cuyo correo coincide con el `owner` para permitirle volver a solicitar demo en el futuro.
> 3. **Confirmación de borrado en backend:** `DELETE /gosyt/superadmin/companies/:id` exige `{ confirmName: "..." }` con coincidencia exacta antes de ejecutar la cascada.
> 4. **Subsanación y rechazo de Leads (Sub-fase E):** opción de solicitar corrección (comentario + Gmail + WhatsApp + link `/corregir-solicitud?token=...` + subida de documento a Cloudinary) y rechazo definitivo con motivo visible.

---

## 6. Sub-fases recomendadas (cada una cierra con su PR o commit)

- **Sub-fase A:** Listado, buscador, filtros y detalle de empresas (`GET /companies`, `GET /companies/:id`).
- **Sub-fase B:** Asignación manual de plan/extensión demo y suspender/reactivar (`PATCH /companies/:id/subscription`, `PATCH /companies/:id/status`).
- **Sub-fase C:** KPIs globales y MRR (`GET /metrics` + tarjetas `MetricCard`).
- **Sub-fase D:** Destrucción total en cascada (`DELETE /companies/:id`) + modal de confirmación crítica.
- **Sub-fase E:** Subsanación de leads (comentario + Gmail/WhatsApp + corrección/documento) y rechazo definitivo con motivo.
