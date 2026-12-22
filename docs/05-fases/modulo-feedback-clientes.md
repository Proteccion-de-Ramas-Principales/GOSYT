# 💬 Módulo Transversal — Buzón de Feedback de Clientes

> **Rama:** `feat/feedback-clientes` (desde `develop`)  
> **Objetivo:** Permitir que las empresas usuarias envíen sugerencias, solicitudes de nuevas funciones o reportes directamente desde GOSYT (además de WhatsApp), almacenarlos en MongoDB para gestionarlos desde el panel SuperAdmin, responderles por correo electrónico (Resend) y eliminarlos cuando corresponda.

---

## 1. Arquitectura y Modelo de Datos (MongoDB)

**Archivo:** `backend/src/models/mongoDB/feedback.model.ts`

| Campo | Tipo | Descripción |
|---|---|---|
| `companyId` | `number` | ID de la empresa (siempre tomado del JWT en servidor) |
| `companyName` | `string` | Nombre de la empresa |
| `userId` | `number` | ID del usuario autenticado (tomado del JWT) |
| `userName` | `string` | Nombre completo del usuario |
| `userEmail` | `string` | Correo del usuario (para poder responderle vía Resend) |
| `category` | `'nueva_funcion' \| 'mejora' \| 'error' \| 'otro'` | Tipo de feedback |
| `subject` | `string` | Asunto breve (máx. 120 caracteres) |
| `message` | `string` | Detalle de la sugerencia o reporte (máx. 2000 caracteres) |
| `status` | `'pendiente' \| 'en_revision' \| 'implementado' \| 'descartado'` | Estado de gestión |
| `superAdminReply` | `string \| null` | Respuesta enviada al cliente |
| `repliedAt` | `Date \| null` | Fecha de respuesta |
| `createdAt` / `updatedAt` | `Date` | Timestamps automáticos |

---

## 2. Reglas de Seguridad

1. **Identidad en servidor:** `companyId`, `userId` y `userEmail` se extraen del JWT (`req.user`) y de PostgreSQL si falta nombre/empresa — nunca se confía en el body enviado por el cliente.
2. **Permisos:**
   - Enviar feedback: cualquier usuario autenticado (`AuthenticateToken`), con `rate limit` para evitar spam.
   - Listar, responder y eliminar feedback: exclusivamente `AuthenticateToken` + `VerifyRole("superadmin")`.
3. **XSS en correo:** cualquier texto del usuario o respuesta del SuperAdmin se escapa con `escapeHtml` antes de enviarse en la plantilla de `EmailService`.

---

## 3. Contratos de API

### Cliente autenticado (`/gosyt/feedback`)
- `POST /gosyt/feedback`: crea un nuevo feedback (`category`, `subject`, `message`).

### SuperAdmin (`/gosyt/superadmin/feedback`)
- `GET /gosyt/superadmin/feedback`: lista feedbacks (filtrable por `status` y `category`, ordenados del más reciente al más antiguo).
- `PATCH /gosyt/superadmin/feedback/:id/reply`: guarda `status` y `superAdminReply`, y envía correo de respuesta al usuario vía Resend (opcionalmente sin romper si el correo falla, indicando estado).
- `DELETE /gosyt/superadmin/feedback/:id`: elimina permanentemente el registro de MongoDB.

---

## 4. Interfaz de Usuario (Frontend)

1. **Vista Cliente (`/dashboard/soporte` — `SupportPage.tsx`):**
   - Tarjeta **Buzón de Feedback y Sugerencias** con selector de categoría, asunto, mensaje y botón enviar (TanStack Query mutation + toast de confirmación).
   - Mantiene el enlace directo a **WhatsApp** para contacto rápido.
2. **Panel SuperAdmin (`AdminMainPage.tsx`):**
   - Nueva pestaña **Feedback** junto a *Leads* y *Empresas*.
   - Listado con badge de categoría, estado, empresa, fecha, y acciones: **Ver / Responder** (modal con cambio de estado + envío de correo al cliente) y **Eliminar** (con confirmación).

---

## 5. Criterio de Aceptación y Pruebas

- **Backend Jest:** pruebas unitarias de `feedback.service.ts` (creación con validación de campos, respuesta con envío de correo y eliminación).
- **Frontend Vitest:** pruebas de componente para el modal/listado de Feedback en SuperAdmin y el formulario en `SupportPage`.
- `tsc`, `eslint .` y `vite build` sin errores.
