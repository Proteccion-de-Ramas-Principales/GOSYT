# MVP-F10 — Personal y Asistencia en Obra

> **Estado:** ⏳ Pendiente *(Hoy solo existe el feature flag `VITE_FEATURE_ATTENDANCE`; no existe pestaña en `OrderDetailTabs.tsx`)*
> **Rama sugerida:** `feat/mvp-f10-asistencia` · **Depende de:** `MVP-F03`, `MVP-F05`, `MVP-F11A` · **Feature flag:** `VITE_FEATURE_ATTENDANCE` · **Estimación:** 3 días

---

## 1. Objetivo

Registrar las jornadas reales (entrada, salida, horas trabajadas y novedades) de los técnicos asignados a cada orden de trabajo, dejando la base de datos estructurada para alimentar un módulo futuro de nómina.

---

## 2. Historias de usuario

- Como **técnico asignado**, quiero marcar mi entrada y salida en una orden y reportar novedades (ej. retraso por lluvia o permiso).
- Como **líder de orden, jefe u owner**, quiero registrar la entrada/salida de los integrantes de mi cuadrilla y consultar las horas trabajadas por rango de fechas.

---

## 3. Alcance

### Entra
- Tabla `attendances` en PostgreSQL (`AttendancePg`).
- Marcación de `check-in` y `check-out` por orden y técnico, validando que no exista una jornada abierta duplicada.
- Reporte simple de horas trabajadas por técnico y rango de fechas (sin liquidar salarios).
- Nueva pestaña **`Asistencia`** en `OrderDetailTabs.tsx` + `AttendanceTab.tsx` detrás de `VITE_FEATURE_ATTENDANCE`.

### NO entra
- Liquidación de nómina, cálculo de horas extras legales, recargos nocturnos o deducciones (queda como fase futura usando esta tabla como insumo).
- Tracking GPS en tiempo real (Etapa 3 congelada).

---

## 4. Reglas de negocio y zona horaria

1. **Almacenamiento en UTC, presentación en `America/Bogota`:** la hora del servidor en PostgreSQL se guarda en UTC (`new Date()`); el frontend formatea siempre en zona horaria local / `America/Bogota` para evitar desfases de día en Docker.
2. **Permisos:**
   - `tecnico`: solo puede registrar/cerrar su **propia** asistencia en órdenes donde esté asignado.
   - `tecnico` que es **`liderId` de la orden**, `jefe` u `owner`: pueden registrar/cerrar asistencia para cualquier técnico asignado a esa orden.
3. **Prevención de doble entrada abierta:** un técnico no puede hacer `check-in` si ya tiene un registro abierto (`checkOutAt === null`).
4. **Duración:** al hacer `check-out`, validar `checkOutAt > checkInAt` y calcular `duracionMinutos = Math.round((checkOut - checkIn) / 60000)`.

---

## 5. Decisiones que requieren aprobación antes de implementar

> [!IMPORTANT] Requiere aprobación antes de implementar
> 1. **¿Un técnico puede tener una jornada abierta por empresa o una por orden?** Se recomienda **una jornada abierta global por técnico** (`checkOutAt IS NULL` para `userId` en toda la empresa): un técnico no puede estar físicamente trabajando en dos obras distintas al mismo segundo.
> 2. **¿Hora del servidor o editable?** Para evitar alteraciones de horario por técnicos, el `check-in` y `check-out` de técnicos debería usar siempre la **hora del servidor**; solo `owner`/`jefe` podrían corregir manualmente horas pasadas (con registro en `novedad`).
> 3. **Vista del reporte por rango de fechas:** decidir si el reporte por fechas vive dentro de `ViewEmployees` o como una pestaña/sección de reporte en `/dashboard/work-orders`.

---

## 6. Sub-fases sugeridas

- **Sub-fase A (Backend):** modelo `AttendancePg`, repositorio, servicio (validación doble entrada + cálculo de horas + reporte), controlador, rutas y actualización cascada `MVP-F12`.
- **Sub-fase B (Frontend):** añadir `"asistencia"` a `OrderDetailTabs.tsx`, construir `AttendanceTab.tsx`, resumen de horas y tests.
