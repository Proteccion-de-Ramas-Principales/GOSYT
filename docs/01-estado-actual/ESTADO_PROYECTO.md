# 📊 Estado Real del Proyecto — GOSYT

> **Verificado contra el código en rama:** `fix/mantenimiento-ui-general` (base de `docs/reorganizacion-fases`, último commit de código `35b73e5d`)
> **Propósito:** Inventario fiel de lo que **sí existe y funciona hoy**, lo que está **parcial o detrás de feature flags**, y la **deuda técnica/seguridad** detectada.

---

## 1. Resumen ejecutivo

| Área | Estado actual |
|---|---|
| **Etapa 1 (Fundamentos SaaS)** | ✅ **Operativa**: Landing + Leads OTP + Magic Link, Auth JWT (`15m`) + Refresh (`7d` HttpOnly), Planes y Checkout/Webhooks Stripe, CRUD empleados + carga masiva Excel/CSV, Perfil + Avatar Cloudinary. |
| **Órdenes de trabajo, SLA, Liderazgo y Notificaciones (`MVP-F2`–`F5`)** | ✅ **Operativas**: Dashboard responsive, filtros, modal modular (`OrderDetailTabs`), líder de cuadrilla 👑, semáforo SLA, campana de notificaciones persistente en PostgreSQL. *(Falta verificación visual formal en navegador real para cerrar `MVP-F2`.)* |
| **Chat en tiempo real por orden (`MVP-F6`)** | ✅ **Operativo** detrás de `VITE_FEATURE_CHAT` (`false` por defecto en `docker-compose.yml` y `.env.example`): MongoDB + Socket.io, typing, doble check de lectura y toasts. |
| **Endurecimiento de seguridad (`MVP-F11A`)** | 🔴 **Pendiente (crítico)**: Socket.io sin validación JWT en el handshake; sin `helmet` ni `express-rate-limit` instalados. |
| **Panel SuperAdmin multiempresa (`MVP-F12`)** | 🟡 **Solo leads**: `superAdmin.routes.ts` únicamente lista/aprueba/rechaza/elimina leads. **0 %** de gestión de empresas, planes manuales, KPIs MRR o destrucción en cascada. |
| **Fotografías y evidencias (`MVP-F7`)** | 🟡 **Solo modelo**: `EvidencePg` existe en PostgreSQL; no hay rutas TS montadas (`evidence.routes.js` es legacy sin montar, `evidence.controller.ts` está comentado) y `PhotosTab.tsx` es un placeholder. |
| **Materiales (`MVP-F8`), Costos (`MVP-F9`), Asistencia (`MVP-F10`)** | ⏳ **Pendientes**: solo existen feature flags (`VITE_FEATURE_*`) y placeholders en `MaterialsTab.tsx` y `CostsTab.tsx`; para Asistencia ni siquiera existe pestaña en `OrderDetailTabs.tsx`. |

---

## 2. Backend — Inventario real (`backend/src/`)

### 2.1 Rutas montadas en `backend/src/server.ts`

| Prefijo / Archivo de rutas | Endpoints reales | Roles / Seguridad | Estado |
|---|---|---|---|
| `routes/lead.routes.ts` (`/gosyt/leads`) | `POST /register`, `POST /verify`, `POST /resend-code` | Públicos | ✅ Operativo |
| `routes/auth.routes.ts` (`/gosyt`) | `GET /validate-token`, `POST /register-owner`, `POST /login-users`, `POST /refresh`, `GET /me` | Públicos salvo `GET /me` (`AuthenticateToken`) | ✅ Operativo |
| `routes/subscription.routes.ts` (`/gosyt`) | `GET /get-subscription` | `AuthenticateToken`, `VerifyRole("owner", "supervisor")` | ✅ Operativo |
| `routes/payment.routes.ts` (`/gosyt`) | `POST /payments/create-checkout-session` (`owner`), `GET /payments/history` (`owner`), `GET /payments/plans` (autenticados), `POST /payments/webhook` (firma Stripe `rawBody`) | JWT + firma Stripe en webhook | ✅ Operativo |
| `routes/user.routes.ts` (`/gosyt/users`) | `POST /register-employee` (`owner`), `POST /bulk-upload` (`owner`, `supervisor`, multer), `PUT /:id` (`owner`, `supervisor`, `tecnico`, multer `avatar`), `GET /company/:companyId` (`owner`, `supervisor`), `DELETE /:id` (`owner`, baja lógica) | `AuthenticateToken` + `checkSubscription` + `VerifyRole` | ✅ Operativo |
| `routes/workOrder.routes.ts` (`/gosyt/orders`) | `POST /create`, `GET /company/:companyId`, `GET /my` (`tecnico`), `PATCH /:id/assign`, `PATCH /:id/status`, `DELETE /delete/:id`, + Chat (`GET / POST /:id/messages`, `POST /:id/messages/read`) | `AuthenticateToken` + `checkSubscription` + `VerifyRole` | ✅ Operativo |
| `routes/notification.routes.ts` (`/gosyt/notifications`) | `POST /notifyUsers`, `GET /my`, `PATCH /read-all`, `PATCH /read/:notificationId`, `DELETE /clear` | `AuthenticateToken` + `checkSubscription` + `VerifyRole` | ✅ Operativo |
| `routes/superAdmin.routes.ts` (`/gosyt/superadmin`) | `GET /leads`, `POST /leads/approve`, `POST /leads/reject`, `DELETE /leads/deleted/:id` | `AuthenticateToken` + `VerifyRole("superadmin")` | 🟡 Solo leads (falta todo `MVP-F12`) |

> [!NOTE]
> `VerifyRole("supervisor")` autoriza internamente a los roles `"supervisor"` y **`"jefe"`** (`backend/src/middlewares/authMiddleware.ts`).

### 2.2 Modelos en PostgreSQL (`backend/src/models/postgreSQL/`)

Registrados en `backend/src/config/dbPostgres.ts` (sincronizados con `sequelize.sync({ alter: true })`, sin carpeta de migraciones):

1. `Company.pg.ts` (`companies`)
2. `User.pg.ts` (`users` — roles ENUM: `superadmin`, `owner`, `jefe`, `tecnico`)
3. `Plan.pg.ts` (`plans` — `demo`, `basic`, `intermediate`, `advanced`)
4. `Subscription.pg.ts` (`subscriptions`)
5. `Payment.pg.ts` (`payments`)
6. `WorkOrder.pg.ts` (`work_orders`)
7. `WorkOrderTechnician.pg.ts` (`work_order_technicians`)
8. `Evidence.pg.ts` (`evidences` — ⚠️ modelo creado, sin endpoints TS activos)
9. `Notification.pg.ts` (`notifications`)

### 2.3 Modelos en MongoDB (`backend/src/models/mongoDB/`)

- **Activos:** `lead.model.ts` (`leads`), `message.ts` (`chatmessages` usados por `chatMessage.service.ts`).
- **Legacy sin uso activo:** `company.model.ts`, `evidencias.ts`, `orden.tareas.ts` (y sus repositorios `companyRepository.ts`, `userRepository.ts`, `ordenes.tareas.ts`, `repositories/mongoDB/message.ts`).

### 2.4 Rutas y scripts legacy o de diagnóstico

- `backend/src/routes/*.js` (`empleado.routes.js`, `evidence.routes.js`, `orden.tarea.routes.js`, `registre.login.demo.routes.js`) **no están montados** en `server.ts`.
- `backend/src/controllers/evidence.controller.ts` tiene todo su código comentado.
- `backend/src/test_*.ts` y `backend/src/uploads/tmp-*` son restos de pruebas manuales de desarrollo.

---

## 3. Frontend — Inventario real (`frontend/src/`)

### 3.1 Módulos por dominio (`frontend/src/features/`)

| Feature | Rutas / Páginas | Estado |
|---|---|---|
| `lead` | Landing `/`, modal OTP, activación `/plan-demo` | ✅ Operativo |
| `auth` | `/login` | ✅ Operativo |
| `dashboard` | Layout responsive (`NavMobile`, sidebar, campana de notificaciones, tarjeta de suscripción), `/dashboard`, `/dashboard/soporte` | ✅ Operativo |
| `work-orders` | `/dashboard/work-orders`: KPIs, filtros, tabla/tarjetas, `WorkOrderForm`, `AssignTechnicianForm`, `WorkOrderDetailModal` + `OrderDetailTabs` (`OverviewTab`, `ChatTab`, placeholders `PhotosTab`, `MaterialsTab`, `CostsTab`) | ✅ Base + Chat · 🟡 F2 por verificar en navegadores reales |
| `notifications` | Campana en header, lectura individual/total, limpieza BD | ✅ Operativo |
| `employees` | `/dashboard/created-empleado` (manual + Excel/CSV), `/dashboard/view-employees` | ✅ Operativo *(nota: input de búsqueda en `ViewEmployees` actualmente es solo visual)* |
| `profile` | `/dashboard/perfil` (edición + avatar Cloudinary) | ✅ Operativo |
| `subscriptions` | `/dashboard/upgrade`, `/dashboard/billing`, `/success`, `/cancel` | ✅ Operativo |
| `dashboard-superAdmin` | `/dashboard/superadmin` (métricas y gestión de leads) | 🟡 Solo leads |

### 3.2 Feature flags (`frontend/src/config/features.ts`)

| Flag | Variable `.env` | Default | Estado real detrás del flag |
|---|---|---|---|
| `WORK_ORDERS`, `EMPLOYEES`, `SUBSCRIPTIONS` | *(siempre `true`)* | `true` | Estables |
| `CHAT` | `VITE_FEATURE_CHAT` | `false` | ✅ Implementado (`ChatTab.tsx`) |
| `PHOTOS` | `VITE_FEATURE_PHOTOS` | `false` | ⚠️ Placeholder (`PhotosTab.tsx`) |
| `MATERIALS` | `VITE_FEATURE_MATERIALS` | `false` | ⚠️ Placeholder (`MaterialsTab.tsx`) |
| `EXPENSES` | `VITE_FEATURE_EXPENSES` | `false` | ⚠️ Placeholder (`CostsTab.tsx`) |
| `ATTENDANCE` | `VITE_FEATURE_ATTENDANCE` | `false` | ❌ Sin componentes aún |

---

## 4. Pruebas automatizadas existentes

- **Backend (Jest + Supertest):** `11` archivos de test en `backend/src/__tests__/` (`services/`: `auth.refresh`, `auth.services`, `chatMessage.service`, `notification.service`, `user.service`, `workOrder.service`; `integration/`: `auth.login`, `payment.webhook`, `user.getAll`; utilidades: `validators`, `validators.ejercicios`).
- **Frontend (Vitest + Testing Library):** `10` archivos de test en `frontend/src/` (incluyendo `ChatTab.test.tsx`, `LeadershipAndPermissions.test.tsx`, `WorkOrderDetailModal.test.tsx`, `WorkOrdersResponsive.test.tsx`, `useAuthApi.test.ts` y pruebas de features).

---

## 5. Deuda técnica y brechas de seguridad detectadas

1. **Socket.io sin autenticación JWT (`backend/src/sockets/socketServer.ts`):** `io.on('connection')` no verifica token en el handshake y confía en el `companyId` enviado por el cliente en `join:company` (y en `orderId` de `join:order`). **Prioridad máxima (`MVP-F11A`).**
2. **Sin `helmet` ni `express-rate-limit` (`backend/package.json`):** no hay cabeceras de seguridad HTTP ni limitación de intentos en `/login-users`, `/refresh` o `/leads/*`. **Incluido en `MVP-F11A`.**
3. **`express.json({ limit: '25mb' })` en `server.ts`:** límite global muy alto para peticiones JSON comunes. **Ajustar en `MVP-F11A`.**
4. **Discrepancia Sidebar vs Backend para rol `jefe`:** el sidebar muestra *Facturación*, *Mejorar Plan* y *Cargar personal* al `jefe`, aunque las rutas de pagos y registro individual/baja en backend son solo de `owner`.
5. **Limpieza automática de notificaciones:** `cleanupOldNotifications(7)` existe en `notification.service.ts`, pero ningún job periódico lo invoca (ver `MVP-F11`).
6. **`socketServer.ts` vs `user-socket-${userId}`:** la campana de notificaciones se actualiza en vivo escuchando eventos `order:*` de `company_${companyId}`, no por sala individual de usuario.
7. **Limpieza de repositorio:** existen `backend/.env.example` con restos de conflicto de merge, `backend/src/routes/*.js`, modelos Mongo legacy, `backend/src/test_*.ts` y `backend/src/uploads/tmp-*`, además de `temp_develop_auth.tsx` y `scratch_list_issues.js` en la raíz (se limpian en `MVP-F11`).
