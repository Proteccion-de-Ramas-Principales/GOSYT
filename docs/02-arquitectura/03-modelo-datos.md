# 03 — Modelo de Datos (Actual vs Futuro)

GOSYT utiliza **persistencia políglota**:
- **PostgreSQL 16 (Sequelize-TS):** datos transaccionales, relacionales y multiempresa con integridad referencial.
- **MongoDB 4.4 (Mongoose):** leads comerciales y mensajería de chat de alto volumen.
- **Cloudinary:** binarios (avatares hoy; fotografías y comprobantes en `MVP-F07` y `MVP-F09`).

---

## 1. Qué EXISTE hoy en PostgreSQL (verificado en `backend/src/models/postgreSQL/`)

```mermaid
erDiagram
    companies ||--o{ users : "company_id"
    companies ||--o{ subscriptions : "company_id"
    plans ||--o{ subscriptions : "plan_id"
    companies ||--o{ payments : "company_id"
    plans ||--o{ payments : "plan_id"
    companies ||--o{ work_orders : "company_id"
    users ||--o{ work_orders : "creado_por_id"
    users ||--o{ work_orders : "lider_id (nullable)"
    work_orders ||--o{ work_order_technicians : "work_order_id"
    users ||--o{ work_order_technicians : "user_id"
    work_orders ||--o{ evidences : "work_order_id (modelo listo, sin rutas)"
    users ||--o{ evidences : "uploaded_by"
    users ||--o{ notifications : "user_id"
```

### Detalle de tablas activas hoy

| Tabla (`Modelo`) | Campos clave | Notas |
|---|---|---|
| `companies` (`CompanyPg`) | `id`, `companyName` (unique), `trialExpiresAt`, `isActive` | Multi-tenant raíz |
| `users` (`UserPg`) | `id`, `firstName`, `secondName`, `firstLastName`, `secondLastName`, `cedula`, `tipoDocumento`, `email` (unique), `passwordHash`, `role` (`superadmin`, `owner`, `jefe`, `tecnico`), `telefono`, `avatar`, `avatarPublicId`, `isActive`, `mustChangePassword`, `companyId` | Baja lógica con `isActive = false` |
| `plans` (`PlanPg`) | `id`, `name` (`demo`, `basic`, `intermediate`, `advanced`), `priceMonthly` (`DECIMAL(10,2)`), `maxUsers` (`nullable`) | Sembrado por `plans.seed.ts` |
| `subscriptions` (`SubscriptionPg`) | `id`, `status` (`trial`, `active`, `expired`, `canceled`), `expiresAt`, `companyId`, `planId` | Validada por `checkSubscription` |
| `payments` (`PaymentPg`) | `id`, `companyId`, `planId`, `stripeSessionId`, `amount` (`DECIMAL(10,2)`), `currency` (`usd`, `cop`), `status` (`pending`, `completed`, `failed`), `paidAt` | Webhooks Stripe |
| `work_orders` (`WorkOrderPg`) | `id`, `numeroOrden` (`ORD-YYYY-XXXX`), `titulo`, `descripcion`, `estado` (`pendiente`, `asignada`, `en_progreso`, `reabierta`, `completada`, `cancelada`), `prioridad` (`baja`, `media`, `alta`), `companyId`, `creadoPorId`, `liderId` (nullable), `fechaLimite` (nullable) | `underscored: true` |
| `work_order_technicians` (`WorkOrderTechnicianPg`) | `workOrderId`, `userId` | Tabla pivote M:N |
| `evidences` (`EvidencePg`) | `id`, `workOrderId`, `uploadedBy`, `url`, `publicId`, `tipo` (`foto`, `video`, `documento`) | ⚠️ **Existe el modelo, pero aún no tiene rutas/endpoints ni `companyId`** (`MVP-F07`) |
| `notifications` (`NotificationPg`) | `id`, `userId`, `type`, `title`, `message`, `link`, `isRead` | `underscored: true` |

---

## 2. Qué EXISTE hoy en MongoDB (`backend/src/models/mongoDB/`)

### Colecciones activas
1. **`leads` (`LeadModel`, `lead.model.ts`):**
   - `name`, `email` (unique), `codeCountry`, `phoneNumber`, `company`, `isVerified`, `verificationCode`, `status` (`Pendiente`, `Aprobado`, `Rechazado`), `rejectionReason`, `invitationToken`, `invitationExpiration`, `isRegistered`, `createdAt`.
2. **`chatmessages` (`ChatMessage`, `message.ts`):**
   - `orderId` (FK lógica a `work_orders.id`), `companyId` (indexado), `userId`, `userName`, `userRole`, `userAvatar`, `text` (máx. 1500), `readBy` (`number[]`), `timestamps`.
   - Índice compuesto: `{ orderId: 1, createdAt: 1 }`.

### Colecciones/esquemas legacy sin uso
- `company.model.ts`, `evidencias.ts`, `orden.tareas.ts` (se eliminarán en `MVP-F11`).

---

## 3. Tablas y colecciones FUTURAS (aprobadas en diseño de `MVP-F1`, aún NO creadas en código)

> [!NOTE]
> Estas tablas **todavía no existen en `backend/src/models/`**. Se implementarán en sus respectivas fases, y las decisiones finas de campos nuevos están marcadas para aprobación en cada guía de fase.

```mermaid
erDiagram
    work_orders ||--o{ material_requests : "MVP-F08 (no existe)"
    material_requests ||--o{ material_items : "MVP-F08 (no existe)"
    work_orders ||--o{ expenses : "MVP-F09 (no existe)"
    work_orders ||--o{ attendances : "MVP-F10 (no existe)"
    work_orders ||..o{ order_timeline_logs_mongo : "auditoria futura"
```

| Fase | Tabla / Colección futura | Campos previstos en el diseño de `MVP-F1` |
|---|---|---|
| **MVP-F07** | Ampliación de `evidences` | `comentario`, `companyId`, `etapa` (`antes`, `durante`, `despues`), metadatos de archivo |
| **MVP-F08** | `material_requests` y `material_items` | Cabecera: `work_order_id`, `company_id`, `solicitado_por_id`, `aprobado_por_id`, `estado` (`solicitado`, `aprobado`, `despachado`, `recibido`, `rechazado`), `motivo_rechazo`. Detalle: `material_request_id`, `descripcion`, `unidad_medida`, `cantidad_solicitada`, `cantidad_aprobada`, `cantidad_recibida`, `observaciones_recepcion` |
| **MVP-F09** | `expenses` | `work_order_id`, `company_id`, `registrado_por_id`, `concepto`, `tipo` (`material`, `transporte`, `alimentacion`, `otro` / cotización), `monto` (`DECIMAL(12,2)`), `moneda` (`COP`), `comprobante_url`, `estado` (`pendiente`, `aprobado`, `rechazado`) |
| **MVP-F10** | `attendances` | `work_order_id`, `company_id`, `user_id`, `check_in_at`, `check_out_at`, `registrado_por_id`, `novedad` |
| **Opcional / Futuro** | `OrderTimelineLog` (MongoDB) | Auditoría JSON con `orderId`, `companyId`, `userId`, `accion`, `detalle`, `snapshotAnterior`, `snapshotNuevo` |

---

## 4. Regla de integridad entre PostgreSQL y MongoDB

- **No existen transacciones distribuidas ACID entre Postgres y Mongo.**
- **Patrón obligatorio:** toda operación crítica se confirma primero en **PostgreSQL**. Solo después de que Postgres confirma el commit, se escribe en MongoDB o se emiten eventos Socket.io.
- **Defensa contra IDOR:** antes de consultar MongoDB (ej. chat de una orden) o Cloudinary, el servicio siempre verifica en PostgreSQL que el recurso (`orderId`) pertenezca al `companyId` del JWT del usuario.
