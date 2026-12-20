# MVP-F08 — Modelo de Datos (`material_requests` y `material_items`)

---

## 1. Diagrama de relaciones

```mermaid
erDiagram
    companies ||--o{ material_requests : "company_id"
    work_orders ||--o{ material_requests : "work_order_id"
    users ||--o{ material_requests : "solicitado_por_id / aprobado_por_id"
    material_requests ||--o{ material_items : "material_request_id"
```

---

## 2. Tabla `material_requests` (`MaterialRequest.pg.ts`)

`@Table({ tableName: 'material_requests', timestamps: true, underscored: true })`

| Columna | Tipo Sequelize | Nulo | Restricciones / Default |
|---|---|---|---|
| `id` | `INTEGER` | NO | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `companyId` | `INTEGER` | NO | FK → `companies.id` |
| `workOrderId` | `INTEGER` | NO | FK → `work_orders.id` |
| `solicitadoPorId` | `INTEGER` | NO | FK → `users.id` |
| `aprobadoPorId` | `INTEGER` | SÍ | FK → `users.id` |
| `estado` | `ENUM('solicitado','aprobado','despachado','recibido','rechazado')` | NO | Default `'solicitado'` |
| `motivoRechazo` | `TEXT` | SÍ | Obligatorio solo si `estado === 'rechazado'` |
| `notasGenerales` | `TEXT` | SÍ | Comentario de la solicitud |
| `despachadoAt` | `DATE` | SÍ | Timestamp al pasar a `despachado` |
| `recibidoAt` | `DATE` | SÍ | Timestamp al pasar a `recibido` |

---

## 3. Tabla `material_items` (`MaterialItem.pg.ts`)

`@Table({ tableName: 'material_items', timestamps: true, underscored: true })`

| Columna | Tipo Sequelize | Nulo | Restricciones / Default |
|---|---|---|---|
| `id` | `INTEGER` | NO | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `materialRequestId` | `INTEGER` | NO | FK → `material_requests.id` |
| `descripcion` | `STRING(200)` | NO | Ej. `"Cable THHN #12"` |
| `unidadMedida` | `STRING(30)` | NO | Ej. `"metro"`, `"unidad"`, `"kg"` |
| `cantidadSolicitada` | `DECIMAL(10, 2)` | NO | `> 0` |
| `cantidadAprobada` | `DECIMAL(10, 2)` | SÍ | Se llena al aprobar (`>= 0`) |
| `cantidadRecibida` | `DECIMAL(10, 2)` | SÍ | Se llena al recibir (`>= 0`) |
| `observacionesRecepcion` | `STRING(500)` | SÍ | Novedades si llegó incompleto |

---

## 4. Registro y mantenimiento

- Registrar **ambos** modelos en los dos bloques `models: [...]` de `backend/src/config/dbPostgres.ts`.
- Agregar `MaterialItemPg` y `MaterialRequestPg` al borrado en cascada de `MVP-F12` (antes de `WorkOrderPg.destroy`).
