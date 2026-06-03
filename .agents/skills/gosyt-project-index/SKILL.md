---
name: gosyt-project-index
description: Índice principal de GOSYT. Úsalo como punto de entrada para entender el proyecto y luego consulta la skill específica del área en que vas a trabajar.
---

# GOSYT — Índice de Skills y Estado del Proyecto

GOSYT es un SaaS de gestión de órdenes de trabajo **multiempresa** orientado al sector de servicios técnicos de campo.

---

## Estado Actual del Proyecto

> **Fase actual: 6 — Órdenes de Trabajo** (inicio)
>
> Las fases 1–5 están completas. WebSockets implementados anticipadamente (necesarios para Fase 6).

---

## Roadmap de Fases

| Fase | Descripción | Estado |
|------|-------------|--------|
| 1 | Fundamentos y Setup | ✅ Completo |
| 2 | Autenticación y Roles (JWT, Owner/Jefe/Técnico) | ✅ Completo |
| 3 | Suscripciones y Demo de 20 días | ✅ Completo |
| 4 | Proceso de Pago con Stripe + Webhooks | ✅ Completo |
| 5 | Gestión de Usuarios (CRUD + bulk upload Excel) | ✅ Completo |
| **6** | **Órdenes de Trabajo + Chat en tiempo real** | 🔄 En progreso |
| 6D | Plantillas Excel Dinámicas (Carga Masiva) | ⏳ Pendiente |
| 7 | IA + Analítica (Dashboard, AI Assistant, Predicción) | ⏳ Pendiente |
| 8 | Gamificación y Rankings de Técnicos | ⏳ Pendiente |
| 9 | DevOps, Producción y CI/CD Avanzado (Docker, Vercel, Coolify) | ⏳ Pendiente |
| 10 | Aplicación Móvil Nativa (React Native / Expo) | ⏳ Pendiente |
| 11+ | Portal Cliente, Activos fijos, Contratos recurrentes | ⏳ Futuro |

---

## Lo que hay hecho en cada fase (detalle)

### ✅ Fase 1 — Fundamentos
- Estructura de carpetas con separación de capas (Controller → Service → Repository)
- TypeScript en frontend y backend
- Docker para desarrollo (docker-compose, hot reload)
- PostgreSQL + MongoDB conectados

### ✅ Fase 2 — Auth y Roles
- Registro de empresa + owner
- JWT con middleware de roles: `owner`, `jefe`, `tecnico`
- Login, logout, perfil propio
- Protección de rutas (`AuthenticateToken`, `VerifyRole`, `checkSubscription`)

### ✅ Fase 3 — Suscripciones
- Demo gratuita de 20 días con bloqueo automático
- Middleware `checkSubscription` valida acceso según plan y fecha
- Pantalla de renovación/upgrade (`UpgradePlanPage.tsx`)
- Panel de suscripción (`BillingPanel.tsx`, `SubscriptionStatus.tsx`)

### ✅ Fase 4 — Pagos
- Stripe integrado: checkout, webhooks
- Rutas: `payment.routes.ts`, servicio: `payment.service.postg.ts`
- Pantallas: `PaymentSuccess`, `PaymentCancel`

### ✅ Fase 5 — Gestión de Usuarios
- CRUD completo de empleados (crear, editar, eliminar, listar)
- Carga masiva por Excel (`bulk-upload`, `bulkUpload.service.ts`)
- Avatar con Cloudinary (`multer.memoryStorage`)
- Frontend: `ViewEmployees.tsx`, `UploadEmployees.tsx`, `ProfilePage.tsx`
- WebSockets para sincronización en tiempo real (owner ve cambios de técnicos sin recargar)

### 🔄 Fase 6 — Órdenes de Trabajo (PRÓXIMA)

**Lo que ya existe (estructura base, heredada de versión anterior):**
- Modelo MongoDB `orden.tareas.ts` con campos: `numeroOrden`, `descripcion`, `remitente`, `destinarioEmail`, `estado`, `prioridad`, `comentarios`
- Modelo MongoDB `message.ts` y `evidencias.ts`
- Rutas `orden.Tarea.routes.js`, `message.routes.js`, `evidence.routes.js` — **100% comentadas** (no activas)
- Página `HomeDashboard.tsx` — vacía (solo estructura)

**Lo que FALTA construir en Fase 6:**
- [ ] Migrar modelo de órdenes a **PostgreSQL** (multiempresa relacional)
- [ ] API REST: crear, asignar, actualizar estado, listar órdenes
- [ ] Frontend: página de órdenes, formulario de creación y asignación
- [ ] Chat en tiempo real por orden usando **Socket.io** (ya instalado ✅)
- [ ] Evidencias: subir fotos/archivos por orden (Cloudinary)
- [ ] Control de carga de técnicos (cuántas órdenes activas tiene cada uno)
- [ ] Notificaciones al técnico cuando le asignan una orden (`order:assigned`)

---

## Guía de Skills por Área

Antes de trabajar en cualquier módulo, lee la skill correspondiente:

### Backend
- `.agents/skills/backend/backend-architecture/SKILL.md` → Arquitectura en capas
- `.agents/skills/backend/database-postgres/SKILL.md` → Sequelize, modelos, seeds
- `.agents/skills/backend/security-auth/SKILL.md` → JWT, roles, middleware chain

### Frontend
- `.agents/skills/frontend/react-architecture/SKILL.md` → React + TypeScript, hooks, estructura

### WebSockets / Tiempo Real ← **NUEVO**
- `.agents/skills/gosyt-websockets/SKILL.md` → Arquitectura de rooms, cómo agregar eventos
- `.agents/skills/gosyt-websockets/COMO-FUNCIONA-WEBSOCKET.md` → Flujo completo + leer DevTools

### DevOps
- `.agents/skills/devops/docker-setup/SKILL.md` → Contenedores, comandos frecuentes
- `.agents/skills/devops/git-flow/SKILL.md` → Ramas y commits semánticos

### Escalabilidad
- `.agents/skills/gosyt-scaling-saas/SKILL.md` → Troubleshooting de picos de usuarios
- `IMPLEMENTACION_SAAS.md` → Roadmap completo + guía de escalabilidad

---

## Normas del Proyecto (del archivo IMPLEMENTACION_SAAS.md)

1. El agente explica conceptos **antes** de escribir código.
2. El alumno (Stiven) razona e implementa por su cuenta las partes de práctica.
3. El agente NO inserta código sin instrucción explícita o sección designada.
4. El agente hace preguntas de examen en cada fase.
5. Cada feature tiene su rama `feature/*` con commits atómicos y semánticos.
6. Arquitectura en capas estricta: `Controller → Service → Repository`. Ninguna capa salta a otra.

---

## Stack Tecnológico Activo

| Área | Tecnología |
|---|---|
| Frontend | React + TypeScript + Vite + TailwindCSS |
| Backend HTTP | Node.js + Express + TypeScript |
| Backend WS | Socket.io (rooms por company_id) |
| BD Relacional | PostgreSQL + Sequelize |
| BD No Relacional | MongoDB + Mongoose |
| Auth | JWT stateless (localStorage) |
| Archivos | Multer + Cloudinary |
| Pagos | Stripe (checkout + webhooks) |
| Contenedores | Docker + docker-compose |
| CI/CD | GitHub Actions (Fase 8) |
