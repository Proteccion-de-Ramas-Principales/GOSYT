# MVP-F09 — Modelo de Datos (`expenses` y ampliación opcional de `work_orders`)

---

## 1. Por qué `DECIMAL(12, 2)` y nunca `FLOAT`

Los tipos `FLOAT` / `REAL` usan aritmética binaria aproximada y producen descuadres de centavos al sumar cientos de facturas. `DECIMAL(12, 2)` almacena dígitos decimales exactos hasta `9,999,999,999.99` (suficiente para montos en COP).

---

## 2. Tabla `expenses` (`Expense.pg.ts`)

`@Table({ tableName: 'expenses', timestamps: true, underscored: true })`

| Columna | Tipo Sequelize | Nulo | Restricciones / Default |
|---|---|---|---|
| `id` | `INTEGER` | NO | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `companyId` | `INTEGER` | NO | FK → `companies.id` |
| `workOrderId` | `INTEGER` | NO | FK → `work_orders.id` |
| `registradoPorId` | `INTEGER` | NO | FK → `users.id` |
| `aprobadoPorId` | `INTEGER` | SÍ | FK → `users.id` |
| `materialRequestId` | `INTEGER` | SÍ | FK → `material_requests.id` (opcional) |
| `clase` | `ENUM('gasto', 'cotizacion')` | NO | Default `'gasto'` *(requiere aprobación)* |
| `concepto` | `STRING(255)` | NO | Ej. `"Compra tubería PVC 2 pulgadas"` |
| `tipo` | `ENUM('material','transporte','alimentacion','herramienta','mano_obra','otro')` | NO | Default `'otro'` |
| `monto` | `DECIMAL(12, 2)` | NO | `> 0` |
| `moneda` | `STRING(3)` | NO | Default `'COP'` |
| `comprobanteUrl` | `STRING(500)` | SÍ | URL segura Cloudinary |
| `comprobantePublicId` | `STRING(255)` | SÍ | Para borrado en Cloudinary |
| `estado` | `ENUM('pendiente','aprobado','rechazado')` | NO | `'pendiente'` si registra técnico; `'aprobado'` si `owner`/`jefe` |
| `motivoRechazo` | `STRING(500)` | SÍ | Si `estado === 'rechazado'` |

*(Opcional según aprobación)*: agregar `costoEstimado: DECIMAL(12, 2)` (`AllowNull(true)`) en `WorkOrderPg`.

---

## 3. Mantenimiento obligatorio

- Registrar `ExpensePg` en ambos arrays `models: [...]` de `backend/src/config/dbPostgres.ts`.
- Agregar `ExpensePg` (y borrado de `comprobantePublicId` en Cloudinary) a la cascada de `MVP-F12` y al borrado de una orden en `workOrder.service.ts`.
