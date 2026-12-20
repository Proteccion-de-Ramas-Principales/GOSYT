# MVP-F10 — Modelo de Datos (`attendances`)

---

## 1. Tabla `attendances` (`Attendance.pg.ts`)

`@Table({ tableName: 'attendances', timestamps: true, underscored: true })`

| Columna | Tipo Sequelize | Nulo | Restricciones / Default |
|---|---|---|---|
| `id` | `INTEGER` | NO | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `companyId` | `INTEGER` | NO | FK → `companies.id` |
| `workOrderId` | `INTEGER` | NO | FK → `work_orders.id` |
| `userId` | `INTEGER` | NO | FK → `users.id` (trabajador que asiste) |
| `registradoPorId` | `INTEGER` | NO | FK → `users.id` (quien marcó entrada) |
| `checkInAt` | `DATE` | NO | Hora exacta de entrada (UTC en BD) |
| `checkOutAt` | `DATE` | SÍ | `null` mientras la jornada esté abierta |
| `duracionMinutos` | `INTEGER` | SÍ | Calculado al cerrar (`checkOutAt - checkInAt`) |
| `novedad` | `TEXT` | SÍ | Observaciones, retrasos o permisos |

---

## 2. Índices recomendados

- `{ companyId: 1, workOrderId: 1, checkInAt: -1 }` → listar jornadas de una orden rápidamente.
- `{ companyId: 1, userId: 1, checkOutAt: 1 }` → verificar en milisegundos si el técnico tiene una jornada abierta (`checkOutAt IS NULL`).

---

## 3. Mantenimiento obligatorio

- Registrar `AttendancePg` en ambos arrays `models: [...]` de `backend/src/config/dbPostgres.ts`.
- Agregar `AttendancePg` al borrado en cascada de `MVP-F12` (antes de `WorkOrderPg.destroy` y `UserPg.destroy`).
