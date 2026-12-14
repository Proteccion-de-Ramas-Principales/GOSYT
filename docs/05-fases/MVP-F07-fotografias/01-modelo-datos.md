# MVP-F07 — Modelo de Datos (`EvidencePg`)

---

## 1. Qué existe hoy (`backend/src/models/postgreSQL/Evidence.pg.ts`)

Ya están definidas las columnas:
- `id` (PK)
- `workOrderId` (FK → `work_orders.id`, `NOT NULL`)
- `uploadedBy` (FK → `users.id`, `NOT NULL`)
- `url` (`STRING`, `NOT NULL`)
- `publicId` (`STRING`, `NOT NULL`)
- `tipo` (`ENUM('foto', 'video', 'documento')`, default `'foto'`)
- `timestamps: true`

> [!WARNING]
> El `Evidence.pg.ts` actual **no** tiene `underscored: true` en `@Table`, a diferencia de `WorkOrder.pg.ts`. Antes de alterarlo, revisa si la tabla `evidences` en desarrollo ya tiene datos; al no tener endpoints montados, normalmente está vacía y conviene mantener coherencia de nombres de columna en `repository` o agregar `underscored: true` limpiamente.

---

## 2. Campos nuevos propuestos (requieren aprobación)

| Campo | Tipo Sequelize | Nulo | Default | Propósito |
|---|---|---|---|---|
| `companyId` | `INTEGER` (FK → `companies.id`) | `NO` *(o nullable si hubiera filas viejas)* | — | Índice y filtro multiempresa directo |
| `comentario` | `STRING(500)` | `SÍ` | `null` | Nota técnica de la fotografía o documento |
| `etapa` | `ENUM('antes', 'durante', 'despues', 'general')` | `NO` | `'general'` | Ordenar evidencias por momento del trabajo |
| `mimeType` | `STRING(100)` | `SÍ` | `null` | Distinguir `application/pdf` vs `image/*` en la galería |
| `sizeBytes` | `INTEGER` | `SÍ` | `null` | Auditoría y validación de tamaño |

---

## 3. Impacto en otras fases

- **Al eliminar una orden (`workOrder.service.ts`):** antes de destruir `WorkOrderPg`, consultar `EvidencePg.findAll({ where: { workOrderId } })` y llamar `deleteImage(e.publicId)` en Cloudinary.
- **Al destruir una empresa (`MVP-F12`):** ya está contemplado borrar `EvidencePg` y sus `publicId` de Cloudinary.
