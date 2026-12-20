# Contexto Técnico Real para Pruebas UAT — GOSYT

> Documento de insumo técnico extraído directamente del código fuente del repositorio (rutas, modelos de base de datos, controladores, servicios, middlewares, vistas y componentes). No incluye funcionalidad planificada como implementada: distingue explícitamente entre lo operativo, lo controlado por feature flags y lo que aún es placeholder/legacy.

---

## 1. Datos Generales

### 1.1 Nombre Real de la Aplicación
- **Nombre comercial / título HTML (`frontend/index.html`):** `GOSYT — Gestión de Órdenes de Servicio y Trabajos`
- **Título en `README.md`:** `GOSYT — Plataforma de Gestión de Órdenes de Trabajo`
- **Paquetes (`package.json`):**
  - Raíz: `gosyt` (`v1.0.0`)
  - Frontend: `gosyt-frontend` (`v1.0.0`)
  - Backend: `backend` (`v1.0.0`)
  - Docker Compose (`docker-compose.yml`): proyecto `gosyt-prod`

### 1.2 Objetivo Funcional Real (según el código implementado)
GOSYT es una **plataforma SaaS multiempresa (multi-tenant)** orientada a empresas de servicios técnicos, instalaciones y mantenimiento, cuyo alcance actualmente construido permite:
1. **Captar y dar de alta empresas** mediante un embudo comercial con verificación de correo por código OTP (6 dígitos), revisión manual por un `superadmin` y activación por *Magic Link* que crea la empresa, su usuario `owner` y una suscripción de prueba (`demo`) de 20 días.
2. **Gestionar suscripciones y pagos en línea** con Stripe Checkout y Webhooks (planes `demo`, `basic`, `intermediate` y `advanced`) con bloqueo automático del sistema si la suscripción expira o se cancela.
3. **Administrar personal operativo** por empresa (`jefe` y `tecnico`), tanto por registro individual como por **carga masiva desde Excel/CSV**, respetando los cupos de usuarios del plan contratado y gestionando avatares en Cloudinary.
4. **Gestionar órdenes de trabajo (OT)** con aislamiento por empresa (`companyId`), numeración automática (`ORD-YYYY-XXXX`), asignación múltiple de técnicos, designación de un **Líder de Orden**, semáforo SLA de vencimiento, seguimiento de estados y actualizaciones en tiempo real vía Socket.io.
5. **Comunicar al equipo en tiempo real** mediante un **chat por orden de trabajo** (persistido en MongoDB y sincronizado por Socket.io, detrás del feature flag `VITE_FEATURE_CHAT`), además de un **centro de notificaciones** persistentes en PostgreSQL.

> **Alcance NO implementado aún en código (excluir de pruebas funcionales activas o marcar como pendiente):** subida/galería de evidencias fotográficas (el modelo `EvidencePg` existe en BD, pero no hay ruta montada y la pestaña `PhotosTab` es placeholder), Materiales (`MaterialsTab` placeholder), Costos/Gastos (`CostsTab` placeholder), Asistencia (`VITE_FEATURE_ATTENDANCE` sin vistas), sistema de tickets de soporte y destrucción multiempresa en cascada para SuperAdmin.

---

## 2. Roles Reales del Sistema

### 2.1 Roles Exactos en Base de Datos
Definidos en el ENUM de `UserPg` (`backend/src/models/postgreSQL/User.pg.ts`, en minúsculas):
- `superadmin`
- `owner`
- `jefe`
- `tecnico`

> **Nota técnica de mapeo en middlewares (`backend/src/middlewares/authMiddleware.ts`):** El middleware `VerifyRole("supervisor")` expande internamente a `["supervisor", "jefe"]`. Por lo tanto, todas las rutas protegidas con `VerifyRole("supervisor")` autorizan al rol real de base de datos **`jefe`**. Los roles `auditor`, `administrador` y `supervisor` figuran en `ROLE_PERMISSIONS` pero no existen en el ENUM de `UserPg`.

### 2.2 Cuentas Demo Sembradas Automáticamente (`backend/src/seeds/demo.seed.ts`)
Al arrancar el backend sobre PostgreSQL, si no existen, se crean automáticamente bajo la empresa **"GOSYT Demo Company"** (plan `demo`, trial de 30 días) con contraseña **`Password123`**:
- `superadmin@gosyt.com` → rol `superadmin`
- `owner@gosyt.com` → rol `owner`
- `jefe@gosyt.com` → rol `jefe`
- `tecnico@gosyt.com` → rol `tecnico`

### 2.3 Matriz de Permisos y Rutas por Rol

| Rol BD | Menú Visible en Sidebar (Frontend) | Rutas Frontend | Endpoints Backend Permitidos (`/gosyt/...`) | Restricciones Clave |
|---|---|---|---|---|
| **`superadmin`** | Órdenes de trabajo, Panel SuperAdmin, Soporte técnico *(+ Perfil en Header)* | `/dashboard/superadmin`, `/dashboard/work-orders`, `/dashboard/soporte`, `/dashboard/perfil` | `POST /login-users`, `POST /refresh`, `GET /me`, `GET /payments/plans`, `GET /superadmin/leads`, `POST /superadmin/leads/approve`, `POST /superadmin/leads/reject`, `DELETE /superadmin/leads/deleted/:id` | Acceso exclusivo al panel de aprobación/rechazo/eliminación de leads. No está incluido en `VerifyRole` de rutas operativas de empresa (`/orders/*`, `/users/*`). |
| **`owner`** | Órdenes de trabajo, Cargar personal, Ver personal, Facturación, Mejorar Plan, Soporte técnico *(+ Perfil en Header)* | `/dashboard`, `/dashboard/work-orders`, `/dashboard/created-empleado`, `/dashboard/view-employees`, `/dashboard/billing`, `/dashboard/upgrade`, `/dashboard/soporte`, `/dashboard/perfil`, `/success`, `/cancel` | Auth (`/login-users`, `/refresh`, `/me`); Suscripción (`/get-subscription`); Pagos (`POST /payments/create-checkout-session`, `GET /payments/history`, `GET /payments/plans`); Usuarios (`POST /users/register-employee`, `POST /users/bulk-upload`, `PUT /users/:id`, `GET /users/company/:companyId`, `DELETE /users/:id`); Órdenes (`POST /orders/create`, `GET /orders/company/:companyId`, `PATCH /orders/:id/assign`, `PATCH /orders/:id/status`, `DELETE /orders/delete/:id`); Chat (`GET/POST /orders/:id/messages`, `POST /orders/:id/messages/read`); Notificaciones (`/notifications/*`) | Único rol que puede comprar/mejorar planes en Stripe, ver historial de pagos, crear empleados individuales (`register-employee`), cambiar el campo `role` al editar usuarios y eliminar (baja lógica) empleados. No puede crear otro `owner`. |
| **`jefe`** *(mapeado desde `supervisor`)* | Órdenes de trabajo, Cargar personal, Ver personal, Facturación*, Mejorar Plan*, Soporte técnico *(+ Perfil en Header)* | Mismas rutas de dashboard que `owner` | Auth (`/login-users`, `/refresh`, `/me`); Suscripción (`/get-subscription`, `GET /payments/plans`); Usuarios (`POST /users/bulk-upload`, `PUT /users/:id`, `GET /users/company/:companyId`); Órdenes (`POST /orders/create`, `GET /orders/company/:companyId`, `PATCH /orders/:id/assign`, `PATCH /orders/:id/status`, `DELETE /orders/delete/:id`); Chat y Notificaciones (todos los endpoints de su empresa) | **Discrepancia UI vs Backend relevante para UAT:** el Sidebar muestra *Facturación*, *Mejorar Plan* y *Cargar personal* al `jefe`, pero en backend `POST /users/register-employee`, `DELETE /users/:id` y los pagos Stripe son exclusivos de `owner` (además `useStripe.ts` bloquea llamadas si `role !== "owner"`). Al editar usuarios, el backend ignora cambios en `role`. |
| **`tecnico`** | Órdenes de trabajo, Soporte técnico *(+ Perfil en Header)* | `/dashboard`, `/dashboard/work-orders`, `/dashboard/soporte`, `/dashboard/perfil` | Auth (`/login-users`, `/refresh`, `/me`); Perfil (`PUT /users/:id` **solo propio**); Órdenes (`GET /orders/my`, `PATCH /orders/:id/status` **solo asignadas**); Chat (`GET/POST /orders/:id/messages`, `POST /orders/:id/messages/read` **solo en órdenes asignadas**); Notificaciones (`/notifications/*`) | No puede crear, asignar, reabrir, cancelar ni eliminar órdenes. Si una orden tiene **Líder asignado (`liderId`)**, solo el líder (o un `owner`/`jefe`) puede marcarla como `completada` (`403 Forbidden` para técnicos no líderes). |

> **Nota sobre seguridad en rutas Frontend:** `PrivateRoute.tsx` solo valida si el usuario está autenticado (`isAuthenticated`), no filtra roles por URL. La segregación real de datos y acciones recae en el backend (`AuthenticateToken` + `checkSubscription` + `VerifyRole` + validaciones de servicio).

---

## 3. Módulos Construidos

### Módulo 1: Landing Pública, Captación de Leads y Onboarding Demo
- **Rutas Frontend:** `/` (`HomePage`), `/plan-demo?token=...` (`PlanDemoPage`), `*` (`NotFoundPage`).
- **Endpoints Backend:**
  - `POST /gosyt/leads/register` (público)
  - `POST /gosyt/leads/verify` (público)
  - `POST /gosyt/leads/resend-code` (público)
  - `GET /gosyt/validate-token?token=...` (público)
  - `POST /gosyt/register-owner` (público, requiere token válido)
- **Modelos:** `LeadModel` (MongoDB `leads`), `CompanyPg`, `UserPg`, `PlanPg`, `SubscriptionPg` (PostgreSQL).
- **Funcionalidades específicas:**
  - Landing con secciones informativas, comparativa de precios (`Emprendedor $20/mes`, `Profesional $60/mes`, `Empresas $110/mes`) y botones `"Solicitar Demo"` / `"Comenzar"`.
  - **Modal `"Solicitar Acceso"` (`LeadModal`):** campos `name` (requerido), `email` (requerido), `codeCountry` (select 12 países, default `+57`), `phoneNumber` (requerido), `company` (requerido). Captura metadatos de navegador y SO.
  - **Modal `"Verifica tu correo electrónico"` (`LeadConfirm`):** 6 casillas numéricas OTP con auto-foco, soporte de pegado (`Paste`) y botón `"Reenviar código"` con enfriamiento de 30 segundos.
  - **Activación `"Activa tu Demo"` (`PlanDemoPage`):** valida `?token=...` al cargar; precarga `companyName` y `email` (deshabilitado); solicita `firstName`*, `secondName`, `firstLastName`*, `secondLastName`, `password`* (mín. 6 caracteres, con toggle ver/ocultar) y `confirmPassword`*.
- **Reglas de negocio:**
  - El código OTP de 6 dígitos se envía por correo vía **Resend** y vence a los **15 minutos** de creado (`createdAt`).
  - Si un correo ya existe como lead **no verificado**, se actualiza y reenvía código; si ya está verificado, retorna `400`.
  - Verificar el OTP marca `isVerified = true`, emite evento Socket.io global `client:verified` y notifica por correo a `ADMIN_EMAIL`. El lead queda en estado `Pendiente` (no activa demo automáticamente; requiere aprobación del `superadmin`).
  - El `invitationToken` (Magic Link) generado al aprobar vence en **60 minutos** y es de un solo uso (`isRegistered: true` al completarse).
  - `POST /gosyt/register-owner` ejecuta una **transacción PostgreSQL** que crea la empresa (nombre único), el usuario `owner` (email único, contraseña hasheada con bcrypt 10 rounds) y una suscripción `trial` en plan `demo` con vencimiento a **+20 días**.

---

### Módulo 2: Autenticación, Sesión y Control de Suscripción
- **Rutas Frontend:** `/login` (`LoginPage`), `/dashboard` (`HomeDashboard`).
- **Endpoints Backend:**
  - `POST /gosyt/login-users`
  - `POST /gosyt/refresh`
  - `GET /gosyt/me` (`AuthenticateToken`)
- **Funcionalidades específicas:**
  - Formulario de inicio de sesión (`"Iniciar Demo"`): campos `email`, `password` (con botón ver/ocultar) y redirección a `/dashboard` tras 3 segundos de éxito. Si ya hay sesión activa, redirige a `/dashboard/work-orders`.
  - Restauración silenciosa de sesión al recargar la página mediante `refreshToken` y consulta de perfil (`getMe`).
  - Pantalla de bloqueo `"Suscripción Expirada"` en `/dashboard` si el plan no es vigente, con acceso directo a `/dashboard/upgrade`.
- **Reglas de negocio:**
  - `accessToken` JWT expira en **15 minutos** (payload `{ id, role, companyId }`, almacenado en memoria en frontend).
  - `refreshToken` JWT expira en **7 días**, se entrega exclusivamente en cookie `HttpOnly` (`sameSite: "strict"`, `path: "/gosyt/refresh"`, `secure` en producción).
  - El login rechaza acceso si el usuario está inactivo (`isActive: false`), si la empresa está inactiva (`company.isActive: false`), o si la suscripción está en estado `expired` o `canceled`.
  - El middleware `checkSubscription` (aplicado a usuarios, órdenes, chat y notificaciones) verifica `now > subscription.expiresAt`: si venció, actualiza automáticamente `status = 'expired'` en PostgreSQL y responde `403 Forbidden`.

---

### Módulo 3: Gestión de Órdenes de Trabajo (OT), Liderazgo y SLA
- **Rutas Frontend:** `/dashboard/work-orders` (`WorkOrdersPage`) y `/dashboard` (cuando la suscripción está activa).
- **Endpoints Backend:**
  - `POST /gosyt/orders/create` (`owner`, `jefe`)
  - `GET /gosyt/orders/company/:companyId` (`owner`, `jefe`)
  - `GET /gosyt/orders/my` (`tecnico`)
  - `PATCH /gosyt/orders/:id/assign` (`owner`, `jefe`)
  - `PATCH /gosyt/orders/:id/status` (`owner`, `jefe`, `tecnico`)
  - `DELETE /gosyt/orders/delete/:id` (`owner`, `jefe`)
- **Modelos:** `WorkOrderPg` (`work_orders`), `WorkOrderTechnicianPg` (`work_order_technicians`), `EvidencePg` (`evidences`, solo lectura incluida en consulta).
- **Funcionalidades específicas:**
  - **KPIs en cabecera:** `Total`, `Pendientes` (`pendiente` + `reabierta`), `En progreso` (`en_progreso` + `asignada`), `Completadas`, botón `"Recargar órdenes"` y botón `"Nueva orden"` (solo `owner`/`jefe`).
  - **Filtros y búsqueda en cliente:** búsqueda por `# Orden`, `título` o `descripción`; filtro por Estado (`Todos`, `Pendiente`, `Sin asignar` [valor interno `asignada`], `En progreso`, `Reabierta`, `Completada`, `Cancelada`); chips de Prioridad (`Alta`, `Media`, `Baja`); botón `"Limpiar filtros"`.
  - **Vista responsiva:** tabla (`WorkOrderTable`) en escritorio (`lg+`) y tarjetas (`WorkOrderCard`) en móvil/tablet (`< lg`).
  - **Formulario `"Nueva Orden"` (`WorkOrderForm`):** `titulo`* (máx. 120 caracteres), `descripcion`*, `prioridad` (`baja`, `media` [default], `alta`), `fechaLimite` (fecha >= hoy, opcional), checklist de técnicos activos (`tecnicoIds`) y botón `"Hacer líder"` / `"Líder asignado"` (`liderId`).
  - **Modal `"Asignar técnico"` (`AssignTechnicianForm`):** selección múltiple de técnicos activos y designación/cambio de líder.
  - **Acciones por orden (`WorkOrderRowActions`):**
    - `owner`/`jefe`: `"Ver detalle"`, `"Asignar"` / `"Gestionar técnicos"`, `"Reabrir orden"` (si está `completada` o `cancelada`), `"Cancelar orden"` (si NO está `completada` ni `cancelada`), `"Eliminar orden"` (confirmación SweetAlert2).
    - `tecnico` asignado: `"Ver detalle"`, `"Iniciar"` (si está `pendiente`, `asignada` o `reabierta` → pasa a `en_progreso`), `"Completar"` (si está `en_progreso` → pasa a `completada`).
  - **Modal de Detalle (`WorkOrderDetailModal`):** cabecera con badges de estado, prioridad y SLA; pestaña `"Resumen"` (siempre activa) y pestañas condicionales por feature flag (`Chat en Vivo`, `Evidencias Fotográficas`, `Materiales`, `Costos`).
  - **Semáforo SLA (`WorkOrderSlaBadge`):** `vencida` (rojo: `"Vencida hace Xd"`), `por_vencer` (ámbar pulsante <= 24h o mismo día: `"Vence en Xh"` / `"Vence hoy"`), `en_tiempo` (verde en modal detalle: `"Xd restantes"`). Oculto en `completada`, `cancelada` o sin `fechaLimite`.
- **Reglas de negocio:**
  - Aislamiento estricto multiempresa: el controlador toma `companyId` exclusivamente del JWT (`req.user.companyId`).
  - `numeroOrden` se autogenera con formato `ORD-YYYY-XXXX` (4 dígitos aleatorios).
  - `fechaLimite` sin hora se normaliza a las `23:59:59.999` del día indicado.
  - Si se selecciona un `liderId` que no estaba en `tecnicoIds`, el backend lo agrega automáticamente al equipo asignado.
  - Si una orden se crea con técnicos asignados, su estado inicial se fuerza a `asignada` (si no, `pendiente`). Al asignar técnicos a una orden `pendiente`, transiciona automáticamente a `asignada`.
  - **Regla de Liderazgo al completar:** un `tecnico` solo puede cambiar el estado de órdenes donde esté asignado; además, si la orden tiene `liderId`, **únicamente el líder** (o un `owner`/`jefe`) puede marcarla como `completada` (`403 Forbidden` para otros técnicos).
  - Tiempo real: crea/asigna/cambia estado emite eventos `order:created`, `order:assigned` y `order:status_changed` a la sala `company_${companyId}` y persiste notificaciones en PostgreSQL.

---

### Módulo 4: Chat en Tiempo Real por Orden de Trabajo
- **Activación:** Requiere `VITE_FEATURE_CHAT=true` en el build/entorno del frontend (por defecto `false` en `frontend/src/config/features.ts` y `docker-compose.yml`).
- **Ubicación en UI:** Pestaña `"Chat en Vivo"` dentro de `WorkOrderDetailModal` (también accesible directamente vía `/dashboard/work-orders?orderId=<id>&tab=chat`).
- **Endpoints Backend:**
  - `GET /gosyt/orders/:id/messages` (`owner`, `jefe`, `tecnico`)
  - `POST /gosyt/orders/:id/messages` (`owner`, `jefe`, `tecnico`)
  - `POST /gosyt/orders/:id/messages/read` (`owner`, `jefe`, `tecnico`)
- **Modelo:** `ChatMessage` (MongoDB `chatmessages`, texto máx. `1500` caracteres, arreglo `readBy`).
- **Funcionalidades específicas:**
  - Historial agrupado por separadores de fecha (`Hoy`, `Ayer`, fecha), identificación de emisor (avatar, nombre, rol y badge `Líder`).
  - Envío con `Enter` (`Shift+Enter` salto de línea), actualización optimista con estado `sending` y botón `"Reintentar"` en caso de fallo.
  - Indicador `"X está escribiendo..."` en tiempo real (`chat:typing`), confirmación de lectura doble check (`chat:messages_read`), botón flotante `"Mensajes nuevos"` al hacer scroll arriba y botón `"Sonido"` / `"Silenciado"`.
  - Al recibir un mensaje en una orden que el usuario no tiene abierta, suena un tono y aparece un toast interactivo de SweetAlert2 que abre directamente esa orden en la pestaña Chat, además de un badge contador en la tabla/tarjeta de la orden.
- **Reglas de negocio:**
  - Validación híbrida: verifica existencia y `companyId` de la orden en PostgreSQL antes de leer/escribir en MongoDB.
  - Si el usuario es `tecnico`, el backend bloquea con `403 Forbidden` cualquier lectura/escritura/confirmación en órdenes donde no esté asignado ni sea líder.
  - Emite `chat:message` a la sala `order_${orderId}` y `chat:new_message_alert` (extracto de 80 caracteres) a la sala `company_${companyId}`.

---

### Módulo 5: Centro de Notificaciones
- **Ubicación en UI:** Campana de notificaciones en `HeaderDashboard` (todos los roles autenticados).
- **Endpoints Backend:**
  - `GET /gosyt/notifications/my` (últimas 30 notificaciones)
  - `PATCH /gosyt/notifications/read-all`
  - `PATCH /gosyt/notifications/read/:notificationId`
  - `DELETE /gosyt/notifications/clear`
  - `POST /gosyt/notifications/notifyUsers`
- **Modelo:** `NotificationPg` (PostgreSQL `notifications`).
- **Funcionalidades específicas:**
  - Desplegable con contador de no leídas, lista de notificaciones con fecha y estado, botones `"Marcar leídas"`, `"Limpiar"`, check individual `"Marcar como leída"` y navegación al hacer clic hacia `n.link || "/dashboard/work-orders"`.
- **Reglas de negocio:**
  - Se generan automáticamente al asignar técnicos (`type: 'assigned'`) y al cambiar estado de una orden (`type: 'status'`, dirigido a `owner`, `jefe` y técnicos asignados), excluyendo siempre al usuario que ejecutó la acción (`actorId`).
  - Los mensajes de chat **no** se insertan en la campana (se muestran como toast flotante).
  - *Nota técnica:* existe `cleanupOldNotifications(days = 7)` en backend, pero no hay ningún cron job programado que lo ejecute automáticamente; además, `socketServer.ts` aún no suscribe clientes a `user-socket-${userId}` (las notificaciones en vivo en el header llegan por los listeners de `order:*`).

---

### Módulo 6: Gestión de Personal (Registro Individual, Carga Masiva Excel y Directorio)
- **Rutas Frontend:** `/dashboard/created-empleado` (`UploadEmployees`), `/dashboard/view-employees` (`ViewEmployees`).
- **Endpoints Backend:**
  - `POST /gosyt/users/register-employee` (`owner`)
  - `POST /gosyt/users/bulk-upload` (`owner`, `jefe`, `multer` campo `file`)
  - `GET /gosyt/users/company/:companyId` (`owner`, `jefe`)
  - `PUT /gosyt/users/:id` (`owner`, `jefe`, `tecnico`, `multer` campo `avatar`)
  - `DELETE /gosyt/users/:id` (`owner`)
- **Modelo:** `UserPg` (PostgreSQL `users`).
- **Funcionalidades específicas:**
  - **KPIs en `UploadEmployees`:** `Total Personal`, `Técnicos en Terreno`, `Supervisores / Jefes`.
  - **Pestaña `"Carga Masiva (Excel)"`:** botón `"Descargar plantilla oficial"` (genera `plantilla_empleados.csv` con 10 columnas y 2 filas de ejemplo), zona Drag & Drop (`.xlsx` / `.csv`), previsualización de archivo, botón `"Cancelar"` y `"Subir y Sincronizar"`.
  - **Pestaña `"Registro Manual"`:** `firstName`*, `secondName`, `firstLastName`*, `secondLastName`, `tipoDocumento` (`CC`, `CE`, `NIT`, `PP`), `cedula`*, `email`*, `telefono`, `role`* (`tecnico`, `jefe`).
  - **Directorio (`ViewEmployees`):** botón `"Mostrar Empleados"` / `"Ocultar Empleados"`, botón `"Crear Empleado"`, tarjetas con avatar, datos de contacto, botón `"Editar"` (modal `MainForm`) y botón `"Eliminar"` (confirmación SweetAlert2). *(Nota para UAT: el input `"Buscar personal:"` en `ViewEmployees` actualmente es solo visual y no filtra las tarjetas.)*
- **Reglas de negocio:**
  - **Control de cupos del plan:** antes de crear empleados (individual o masivo), el backend compara el conteo de usuarios activos de la empresa contra `plan.maxUsers` (`demo`: 8, `basic`: 8, `intermediate`: 20, `advanced`: ilimitado). En carga masiva calcula `availableSlots` y recorta los excedentes informando cuántos se omitieron.
  - **Restricción de roles:** no se puede crear un empleado con rol `owner` (solo `jefe` o `tecnico`).
  - **Contraseñas temporales:**
    - Registro individual: `"Gosyt@123"` (`mustChangePassword: true`).
    - Carga masiva Excel/CSV: `"12345678"` (`mustChangePassword: true`).
  - En carga masiva se omiten filas sin `Correo` o `Rol`, y correos ya existentes como activos en la empresa.
  - La eliminación (`DELETE /users/:id`) es **baja lógica** (`isActive = false`), por lo que el usuario deja de aparecer en listados y no puede iniciar sesión.
  - Actualizar un usuario emite `employee:updated` por Socket.io a `company_${companyId}`.

---

### Módulo 7: Perfil de Usuario}
- **Ruta Frontend:** `/dashboard/perfil` (`ProfilePage` → `UpdateDataPage`).
- **Endpoint Backend:** `PUT /gosyt/users/:id` (`owner`, `jefe`, `tecnico`, `multer` campo `avatar`).
- **Funcionalidades específicas:**
  - Visualización de avatar actual y tarjeta resumen (`Nombres`, `Apellidos`, `Cargo` — muestra `owner` como `"Administrador"`, `Email`, `Teléfono`).
  - Formulario de edición (`MainForm`): `firstName`, `secondName`, `firstLastName`, `secondLastName`, `role`, `email`, `telefono`, `password` y carga de imagen `avatar` (`png`, `jpg`, `jpeg`, `gif`, `webp`, máx. **5 MB** validado en cliente).
  - Solicita confirmación SweetAlert2 antes de enviar; si hay `avatar`, envía `FormData` y sube la imagen a **Cloudinary** (carpeta `users`).
- **Reglas de negocio:**
  - Un `tecnico` solo puede editar su propio ID (`403` si intenta editar a otro).
  - Solo `owner` puede modificar el campo `role`; para `jefe` y `tecnico` el backend descarta `data.role`.

---

### Módulo 8: Planes, Suscripciones y Facturación (Stripe)
- **Rutas Frontend:** `/dashboard/upgrade` (`UpgradePlanPage`), `/dashboard/billing` (`BillingPanel`), `/success` (`PaymentSuccess`), `/cancel` (`PaymentCancel`).
- **Endpoints Backend:**
  - `GET /gosyt/get-subscription` (`owner`, `jefe`)
  - `GET /gosyt/payments/plans` (todos los autenticados)
  - `POST /gosyt/payments/create-checkout-session` (`owner`)
  - `GET /gosyt/payments/history` (`owner`)
  - `POST /gosyt/payments/webhook` (público con verificación de firma Stripe `rawBody`)
- **Modelos:** `PlanPg`, `SubscriptionPg`, `PaymentPg` (PostgreSQL).
- **Planes sembrados (`plans.seed.ts`):**
  - `demo`: $0 USD/mes, máx. 8 usuarios (20 días trial)
  - `basic` (*Emprendedor*): $20 USD/mes, máx. 8 usuarios
  - `intermediate` (*Profesional*): $60 USD/mes, máx. 20 usuarios
  - `advanced` (*Empresarial*): $110 USD/mes, usuarios ilimitados (`null`)
- **Funcionalidades específicas:**
  - Tarjeta `SubscriptionStatus` en el Sidebar con plan actual, estado (`Prueba Gratuita`, `Suscripción Activa`, `Expirada`, `Cancelada`), días restantes y fecha de vencimiento.
  - `UpgradePlanPage`: compara los 3 planes de pago, deshabilita `"Tu plan actual"` y ofrece `"Mejorar a este plan"` (redirige a Stripe Checkout). Enlace comercial a WhatsApp (`+57 310 772 9036`) para más de 50 técnicos.
  - `BillingPanel`: tabla `"Historial de Transacciones"` (`ID Transacción`, `Plan`, `Fecha`, `Monto`, `Estado`: `Pagado`/`Pendiente`).
  - Pantallas `/success` (refresca el perfil automáticamente tras 2s para reflejar el webhook) y `/cancel` (permite reintentar en `/dashboard/billing`).
- **Reglas de negocio:**
  - Solo `owner` puede iniciar pagos y consultar historial.
  - Al crear sesión de checkout, se inserta un `PaymentPg` en estado `pending`.
  - Cuando Stripe envía el webhook `checkout.session.completed` con firma válida, el backend marca `PaymentPg` como `completed` (con `paidAt`) y actualiza `SubscriptionPg` al nuevo `planId`, estado `active` y `expiresAt = now + days`.

---

### Módulo 9: Panel SuperAdmin (Gestión de Leads Demo)
- **Ruta Frontend:** `/dashboard/superadmin` (`AdminMainPage`).
- **Endpoints Backend:**
  - `GET /gosyt/superadmin/leads` (`superadmin`)
  - `POST /gosyt/superadmin/leads/approve` (`superadmin`)
  - `POST /gosyt/superadmin/leads/reject` (`superadmin`)
  - `DELETE /gosyt/superadmin/leads/deleted/:id` (`superadmin`)
- **Modelo:** `LeadModel` (MongoDB `leads`).
- **Funcionalidades específicas:**
  - Botón `"Actualizar"` y 4 métricas: `Solicitudes totales`, `Solicitudes pendientes`, `Solicitudes aprobadas`, `Solicitudes rechazadas`.
  - Lista filtrable por pestañas (`Pendientes`, `Aprobadas`, `Rechazadas`) con actualización en tiempo real vía Socket.io (`client:verified` muestra toast y recarga lista).
  - Acciones en lista y en modal `LeadDetailModal`:
    - `Pendiente`: `"Aprobar"` / `"Aceptar"`, `"Rechazar"` (exige motivo obligatorio en textarea SweetAlert2) y `"Ver detalle"`.
    - `Rechazado` / `Aprobado`: `"Ver detalle"` y `"Eliminar"` (confirmación `"Eliminar definitivo"`).
- **Reglas de negocio:**
  - Solo se listan leads que completaron la verificación OTP (`isVerified: true`).
  - Aprobar genera `invitationToken` (32 bytes hex, vigencia 60 min) y envía el Magic Link por correo vía Resend.
  - No se puede rechazar ni eliminar un lead que ya completó su registro (`isRegistered: true`).

---

### Módulo 10: Soporte Técnico
- **Ruta Frontend:** `/dashboard/soporte` (`SupportPage`, todos los roles).
- **Endpoints Backend:** Ninguno (módulo informativo / enlaces externos).
- **Funcionalidades específicas:**
  - Acceso directo a WhatsApp (`+57 310 772 9036`), correo `soporte@gosyt.com` con botón `"Copiar"` (feedback `"Copiado"` por 2s), horario de atención (`Lunes a Sábado, 7:00 AM – 7:00 PM`) y acordeón con 4 preguntas frecuentes.

---

## 4. Flujos End-to-End para Pruebas UAT

### 4.1 Landing, Captación de Leads, Aprobación SuperAdmin y Activación de Demo
**Flujo UAT-01: Ciclo completo desde solicitud de demo hasta activación de empresa y login**
- **Precondiciones:**
  - Correo electrónico real/de prueba accesible (para recibir OTP y Magic Link vía Resend) que no exista en `leads` ni en `users`.
  - Cuenta `superadmin` disponible (`superadmin@gosyt.com` / `Password123`).
- **Pasos en la interfaz:**
  1. Abrir `/` y hacer clic en `"Solicitar Demo"`.
  2. En el modal `"Solicitar Acceso"`, completar Nombre, Correo, Código país, Número celular y Empresa; hacer clic en `"Enviar Solicitud"`.
  3. Revisar el correo recibido, copiar el código OTP de 6 dígitos, ingresarlo en `"Verifica tu correo electrónico"` y hacer clic en `"Enviar"`.
  4. En otra sesión/navegador, iniciar sesión en `/login` como `superadmin` y abrir `"Panel SuperAdmin"` (`/dashboard/superadmin`).
  5. En la pestaña `"Pendientes"`, localizar el lead recién verificado y hacer clic en `"Aprobar"`.
  6. Abrir el Magic Link recibido por correo (`/plan-demo?token=...`).
  7. Completar Nombre, Apellido, Contraseña (mín. 6 caracteres) y Confirmar contraseña; hacer clic en `"Activar mi demo"`.
  8. Al ser redirigido a `/login`, iniciar sesión con el correo y la contraseña creados.
- **Resultado esperado:**
  - El lead pasa de no verificado → verificado (`Pendiente`, visible en tiempo real en SuperAdmin con toast) → `Aprobado` (envía Magic Link válido por 60 min) → `isRegistered: true`.
  - Se crea la empresa y el usuario `owner` con suscripción `Demo` activa por 20 días.
  - El nuevo `owner` accede a `/dashboard/work-orders` y ve en el Sidebar el nombre de su empresa, rol `owner` y tarjeta de plan `Demo` (`Prueba Gratuita`, ~20 días restantes).

**Flujo UAT-02: Rechazo y eliminación de un lead en Panel SuperAdmin**
- **Precondiciones:** Existe un lead verificado en estado `Pendiente` y sesión iniciada como `superadmin`.
- **Pasos en la interfaz:**
  1. Ir a `/dashboard/superadmin`, pestaña `"Pendientes"`.
  2. Hacer clic en `"Ver detalle"` sobre el lead y luego en `"Rechazar"`.
  3. Escribir un motivo de rechazo en el modal de confirmación y confirmar.
  4. Cambiar a la pestaña `"Rechazadas"`, verificar que aparezca el lead y hacer clic en `"Eliminar"` → confirmar `"Eliminar definitivo"`.
- **Resultado esperado:** El lead cambia a `Rechazado` (actualizando contadores de métricas), no se envía Magic Link, y tras eliminarlo desaparece permanentemente de la lista y de MongoDB.

---

### 4.2 Autenticación y Control de Sesión
**Flujo UAT-03: Inicio de sesión, persistencia tras recarga y cierre de sesión**
- **Precondiciones:** Usuario activo con suscripción vigente (ej. `owner@gosyt.com` / `Password123`).
- **Pasos en la interfaz:**
  1. Navegar a `/login`, ingresar correo y contraseña, probar el icono de mostrar/ocultar contraseña y hacer clic en `"Iniciar Demo"`.
  2. Esperar redirección a `/dashboard` (carga `WorkOrdersPage`).
  3. Recargar la página (`F5`) para validar renovación silenciosa vía cookie `HttpOnly` (`POST /gosyt/refresh`).
  4. Hacer clic en `"Cerrar sesión"` en el Sidebar o menú de perfil.
  5. Intentar navegar manualmente a `/dashboard/work-orders`.
- **Resultado esperado:** El login muestra toast de éxito y redirige; tras recargar la sesión permanece activa; tras cerrar sesión, cualquier intento de acceso a `/dashboard/*` redirige automáticamente a `/login`.

---

### 4.3 Gestión de Personal (Individual y Carga Masiva)
**Flujo UAT-04: Registro manual de técnico y verificación en directorio + login**
- **Precondiciones:** Sesión iniciada como `owner` con cupo disponible en su plan (`usuarios activos < maxUsers`).
- **Pasos en la interfaz:**
  1. Ir a `"Cargar personal"` (`/dashboard/created-empleado`) y seleccionar la pestaña `"Registro Manual"`.
  2. Completar Primer Nombre, Primer Apellido, Tipo de Documento (`CC`), Cédula, Correo único, Teléfono y Rol (`tecnico`). Hacer clic en `"Registrar Empleado"`.
  3. Ir a `"Ver personal"` (`/dashboard/view-employees`) y hacer clic en `"Mostrar Empleados"`.
  4. En otra ventana incógnito, iniciar sesión en `/login` con el correo del técnico recién creado y la contraseña temporal `Gosyt@123`.
- **Resultado esperado:** El contador `Técnicos en Terreno` aumenta en 1; el empleado aparece en el directorio; el técnico logra autenticarse y solo ve en su Sidebar `"Órdenes de trabajo"` y `"Soporte técnico"`.

**Flujo UAT-05: Carga masiva desde Excel/CSV respetando límite de cupos del plan**
- **Precondiciones:** Sesión iniciada como `owner` (o `jefe`) en plan `demo`/`basic` (límite 8 usuarios activos).
- **Pasos en la interfaz:**
  1. Ir a `/dashboard/created-empleado` en la pestaña `"Carga Masiva (Excel)"`.
  2. Hacer clic en `"Descargar plantilla oficial"` (`plantilla_empleados.csv`).
  3. Editar la plantilla agregando empleados nuevos (incluyendo opcionalmente más filas que los cupos restantes del plan para probar el tope).
  4. Arrastrar o seleccionar el archivo en la zona Drag & Drop y hacer clic en `"Subir y Sincronizar"`.
- **Resultado esperado:** Se crean únicamente los usuarios que caben en `maxUsers - usuariosActuales`, se omiten correos duplicados o sobrantes informándolo en la respuesta, y los nuevos usuarios pueden iniciar sesión con contraseña temporal `12345678`.

---

### 4.4 Órdenes de Trabajo, Liderazgo de Cuadrilla y SLA
**Flujo UAT-06: Creación de orden, asignación con líder, ejecución por técnico y regla de cierre exclusivo del líder**
- **Precondiciones:** Sesión 1 como `owner` o `jefe`; Sesión 2 como `tecnico` A (será líder); Sesión 3 como `tecnico` B (acompañante, no líder).
- **Pasos en la interfaz:**
  1. En Sesión 1 (`/dashboard/work-orders`), hacer clic en `"Nueva orden"`.
  2. Llenar Título, Descripción, Prioridad `alta`, Fecha límite (mañana), marcar a Técnico A y Técnico B, y hacer clic en `"Hacer líder"` sobre Técnico A. Clic en `"Crear orden"`.
  3. Verificar en Sesión 2 y Sesión 3 que la orden aparece en tiempo real (sin recargar) con estado `asignada`, badge SLA `por_vencer` y corona dorada en Técnico A.
  4. En Sesión 3 (Técnico B, no líder), hacer clic en `"Iniciar"` → la orden pasa a `en_progreso`. Luego intentar hacer clic en `"Completar"`.
  5. En Sesión 2 (Técnico A, líder), hacer clic en `"Completar"`.
- **Resultado esperado:**
  - La orden nace con `ORD-YYYY-XXXX` y estado `asignada`.
  - Técnico B puede iniciar la orden (`en_progreso`), pero al intentar completarla recibe error de permisos (`403` — solo el líder puede completar).
  - Técnico A (líder) logra completarla (`completada`); el cambio se refleja en tiempo real en las 3 sesiones y genera notificación en la campana del `owner`/`jefe`.

**Flujo UAT-07: Filtros, reapertura, cancelación y eliminación de orden**
- **Precondiciones:** Sesión iniciada como `owner` o `jefe` con al menos una orden en estado `completada`.
- **Pasos en la interfaz:**
  1. En `/dashboard/work-orders`, filtrar por Estado `Completada` y buscar por `# Orden` o palabra del título.
  2. En el menú `⋮` de la orden completada, hacer clic en `"Reabrir orden"`.
  3. Volver a abrir el menú `⋮` y seleccionar `"Cancelar orden"`.
  4. Abrir el menú `⋮`, seleccionar `"Eliminar orden"` y confirmar en el diálogo SweetAlert2.
- **Resultado esperado:** La orden transiciona `completada` → `reabierta` → `cancelada`, los KPIs superiores se recalculan en cada paso y al eliminarla desaparece del listado y de la BD.

---

### 4.5 Chat en Tiempo Real por Orden de Trabajo
**Flujo UAT-08: Conversación en tiempo real, indicador de escritura, doble check y alerta fuera de la orden**
- **Precondiciones:** Frontend compilado/ejecutado con `VITE_FEATURE_CHAT=true`. Orden existente con Técnico A asignado. Sesión 1 (`owner`/`jefe`) y Sesión 2 (Técnico A).
- **Pasos en la interfaz:**
  1. En Sesión 1, abrir `"Ver detalle"` de la orden y cambiar a la pestaña `"Chat en Vivo"`.
  2. En Sesión 2, permanecer en el listado `/dashboard/work-orders` (sin abrir la orden).
  3. En Sesión 1, escribir un mensaje y presionar `Enter`.
  4. En Sesión 2, observar el toast flotante de nuevo mensaje y el badge numérico de no leídos en la fila/tarjeta de la orden; hacer clic en el toast para abrir el chat directamente.
  5. En Sesión 2, comenzar a escribir una respuesta (verificar `"está escribiendo..."` en Sesión 1) y enviarla.
- **Resultado esperado:** Los mensajes se persisten en MongoDB, se entregan instantáneamente vía Socket.io, el toast redirige a `?orderId=<id>&tab=chat`, y al leer los mensajes aparece el doble check de lectura en el emisor.

---

### 4.6 Notificaciones
**Flujo UAT-09: Recepción, lectura individual/masiva y limpieza de notificaciones**
- **Precondiciones:** Sesión 1 (`owner`/`jefe`) y Sesión 2 (`tecnico` asignado a una orden).
- **Pasos en la interfaz:**
  1. En Sesión 1, asignar una orden al técnico de Sesión 2.
  2. En Sesión 2, abrir la campana de notificaciones en el Header, verificar el contador y el registro de asignación, y hacer clic sobre la notificación.
  3. En Sesión 2, volver a abrir la campana y probar `"Marcar leídas"` y `"Limpiar"`.
- **Resultado esperado:** La notificación persiste en PostgreSQL, al hacer clic marca lectura y navega a `/dashboard/work-orders`, `"Marcar leídas"` lleva el contador a 0 y `"Limpiar"` vacía el historial del usuario.

---

### 4.7 Perfil de Usuario
**Flujo UAT-10: Actualización de datos personales y subida de avatar a Cloudinary**
- **Precondiciones:** Cualquier usuario autenticado (`owner`, `jefe` o `tecnico`).
- **Pasos en la interfaz:**
  1. Abrir el menú de perfil en el Header superior derecho y hacer clic en `"Configuración"` (`/dashboard/perfil`).
  2. Modificar el número de teléfono, seleccionar una imagen `.jpg`/`.png` menor a 5 MB en el campo de avatar y hacer clic en `"Actualizar Empleado"`.
  3. Confirmar en el diálogo SweetAlert2.
- **Resultado esperado:** La imagen se sube a Cloudinary (carpeta `users`), el avatar se actualiza en el perfil y el Header, y si el usuario es `tecnico` o `jefe` cualquier intento de alterar el campo `role` es ignorado por el backend.

---

### 4.8 Suscripciones y Pagos con Stripe
**Flujo UAT-11: Mejora de plan con Stripe Checkout y activación vía Webhook**
- **Precondiciones:** Sesión iniciada como `owner` en plan `demo`; entorno configurado con claves de prueba de Stripe (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`) y webhook accesible (o Stripe CLI reenviando a `/gosyt/payments/webhook`).
- **Pasos en la interfaz:**
  1. Ir a `"Mejorar Plan"` (`/dashboard/upgrade`).
  2. Seleccionar el plan `Profesional` (`intermediate`, $60/mes) y hacer clic en `"Mejorar a este plan"`.
  3. En la pasarela de Stripe Checkout, pagar con tarjeta de prueba (`4242 4242 4242 4242`).
  4. Al retornar a `/success`, esperar el refresco automático y hacer clic en `"Ir al Panel de Control"`.
  5. Navegar a `"Facturación"` (`/dashboard/billing`).
- **Resultado esperado:** El webhook `checkout.session.completed` marca el pago como `completed` y actualiza la suscripción a `active` en plan `Pro`/`intermediate`; la tarjeta del Sidebar refleja el nuevo plan y `/dashboard/billing` muestra la transacción en estado `Pagado`.

**Flujo UAT-12: Cancelación de pago en Stripe Checkout**
- **Precondiciones:** Mismas que UAT-11.
- **Pasos en la interfaz:**
  1. Desde `/dashboard/upgrade`, iniciar `"Mejorar a este plan"`.
  2. En la pantalla de Stripe Checkout, hacer clic en el botón de volver/cancelar.
- **Resultado esperado:** Redirige a `/cancel` mostrando `"Pago Cancelado"` con botones `"Volver al Dashboard"` y `"Reintentar Pago"`; la suscripción actual no se modifica y el registro de pago queda en estado `Pendiente`.

---

### 4.9 Soporte Técnico
**Flujo UAT-13: Consulta de canales de soporte y preguntas frecuentes**
- **Precondiciones:** Cualquier usuario autenticado.
- **Pasos en la interfaz:**
  1. Ir a `"Soporte técnico"` (`/dashboard/soporte`).
  2. Hacer clic en `"Copiar"` en la tarjeta de correo `soporte@gosyt.com` y desplegar las 4 preguntas frecuentes del acordeón.
- **Resultado esperado:** El botón muestra `"Copiado"` durante 2 segundos y copia el correo al portapapeles; los enlaces de WhatsApp y correo abren correctamente; las 4 preguntas se despliegan/contraen sin errores.

---

## 5. Stack y Entorno Técnico

### 5.1 Frontend (`frontend/`)
- **Core:** React `18.3.1`, TypeScript `5.9.3`, Vite `7.3.5` (puerto dev `5173`, producción servido con Nginx en puerto `80`).
- **Enrutamiento y Estado:** React Router DOM `7.16.0`, TanStack React Query `5.104.0`, Context API (`AuthContexts`, `SocketContext`).
- **UI y Estilos:** Tailwind CSS `4.3.0` (`@tailwindcss/vite`), DaisyUI `5.5.20`, Framer Motion `12.40.0`, Headless UI `2.2.10`, `@szhsin/react-menu`, SweetAlert2 `11.26.25`, Lucide React, Heroicons, React Icons.
- **Tiempo Real:** `socket.io-client` `4.8.3`.
- **Testing y Calidad:** Vitest `4.1.8`, Testing Library (`@testing-library/react`, `jest-dom`, `user-event`), `jsdom`, ESLint `9.39.4`.
- **Feature Flags en Build/Entorno:** `VITE_API_URL`, `VITE_FEATURE_CHAT` (requerido en `true` para probar Chat), `VITE_FEATURE_PHOTOS`, `VITE_FEATURE_MATERIALS`, `VITE_FEATURE_EXPENSES`, `VITE_FEATURE_ATTENDANCE` (todos `false` por defecto).

### 5.2 Backend (`backend/`)
- **Core:** Node.js (imagen Docker `node:24-alpine`, gestor `pnpm@12.5.1`), Express `4.22.2`, TypeScript `5.9.3`, puerto `4000`.
- **Seguridad y Auth:** `jsonwebtoken` `9.0.3` (JWT 15m + Refresh 7d HttpOnly), `bcryptjs` `3.0.3`, `cookie-parser`, `cors`.
- **Bases de Datos / ORM / ODM:**
  - **PostgreSQL 16** vía `pg` `8.21.0`, `sequelize` `6.37.8`, `sequelize-typescript` `2.1.6` (`sync({ alter: true })` al arranque).
  - **MongoDB 4.4** (o MongoDB Atlas SRV) vía `mongoose` `8.24.0`.
- **Tiempo Real:** `socket.io` `4.8.3` montado sobre el mismo servidor HTTP del puerto `4000`.
- **Procesamiento de Archivos:** `multer` `1.4.5-lts.2` (en memoria), `streamifier`, `xlsx` `0.18.5` (lectura de Excel/CSV).
- **Testing:** Jest `30.4.2`, `ts-jest`, Supertest `7.2.2`.

### 5.3 Servicios Externos Integrados
| Servicio | Uso Real en el Código | Variables de Entorno Clave |
|---|---|---|
| **Stripe** | Checkout Sessions (`card`) y Webhooks (`checkout.session.completed`) para activar planes | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| **Cloudinary** | Almacenamiento de avatares de usuario (`upload_stream` carpeta `users`) | `CLOUD_NAME`, `API_KEY`, `API_SECRET` |
| **Resend** | Envío de correos transaccionales (OTP 6 dígitos, alerta a admin, Magic Link de activación) vía `https://api.resend.com/emails` | `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAIL` |
| **MongoDB / Atlas** | Persistencia de `leads` y `chatmessages` | `MONGO_URI` o `USERDB`/`PASSWORDDB`/`DB_HOST`/`DB_NAME` |
| **PostgreSQL** | Persistencia relacional de empresas, usuarios, planes, suscripciones, pagos, órdenes, asignaciones y notificaciones | `DATABASE_URL` o `POSTGRES_HOST`/`PORT`/`USER`/`PASSWORD`/`DB` |

### 5.4 Infraestructura y Contenedores (`docker-compose.yml`)
- **`postgres`** (`postgres:16`, contenedor `postgres_db`, healthcheck `pg_isready`, volumen `postgres_data`).
- **`mongo`** (`mongo:4.4.29`, contenedor `mongo_db`, volumen `mongo_data`).
- **`backend`** (`backend/Dockerfile` multi-stage `node:24-alpine`, puerto `4000:4000`, depende de `postgres` y `mongo`).
- **`frontend`** (`frontend/Dockerfile` Vite + Nginx, puerto `80:80`).
- **Orígenes CORS configurados:** `FRONTEND_URL`, `http://localhost:5173`, `http://localhost:4000`, `https://gosyt.vercel.app`, staging interno (`192.168.40.150`), Tailscale (`100.102.36.67`, `https://torreserver-1.tail336f63.ts.net`).
