# 🗺️ GOSYT — Hoja de Ruta Completa y Guía de Implementación

## Estado Actual del Proyecto

| Fase  | Nombre                            | Estado         | Rama Git              |
| ----- | --------------------------------- | -------------- | --------------------- |
| 1     | Setup + TypeScript + Docker       | ✅ Completo    | `main`                |
| 2     | Autenticación + JWT + Roles       | ✅ Completo    | `main`                |
| 3     | Suscripciones + Demo 20 días      | ✅ Completo    | `main`                |
| 4     | Stripe + Webhooks + Panel de pago | ✅ Completo    | `main`                |
| 5     | CRUD Usuarios + Bulk Upload       | ✅ Completo    | `main`                |
| **6** | **Órdenes de Trabajo + Chat**     | 🔄 En progreso | `feature/work-orders` |

---

## Secuencia de Implementación Recomendada

> **Principio:** Terminar una fase completamente (backend + frontend + tests) antes de iniciar la siguiente.
> Nunca mezclar dos fases en la misma rama.

```
Fase 6 (actual)
  └── 6a. Seguridad base (Helmet, CORS, Rate Limit) ← HACER PRIMERO
  └── 6b. Modelos de BD: WorkOrder + Evidence + ChatMessage
  └── 6c. API REST de órdenes (CRUD completo)
  └── 6d. Chat en tiempo real (Socket.io rooms por orden)
  └── 6e. Evidencias (Cloudinary)
  └── 6f. Mini-dashboard de stats (conteos por estado) + drill-down
  └── 6g. Tests + merge a develop

Fase 6B (Notificaciones y WhatsApp — Campanita en tiempo real)
Fase 6C (Solicitud de Materiales de inventario o nuevas cotizaciones)
Fase 3b (avisos de suscripción — MVP crítico antes de producción)
Fase 5b (bulk upsert — completar carga masiva)
Fase 7 (IA + Analítica)
Fase 8 (Gamificación)
Fase 9 (DevOps + Tests E2E + CI/CD)
   └── Prácticas de Escalabilidad (Memoria, Redis, Load Balancing)
Fase 4b (Métodos de pago adicionales — MercadoPago, PayPal)
```

---

## Paso a Paso por Fase — Sin Saltarse Nada

### ✅ FASE 6 — Órdenes + Chat (ACTUAL)

**Guías disponibles:** `practica-fase6/` (00 al 05)

```
Paso 1 — Seguridad mínima antes de seguir (30 min)
   → npm install helmet express-rate-limit zod
   → Configurar en index.ts: helmet(), cors restrictivo, authLimiter en login
   → Crear validate.ts middleware
   → Verificar que JWT tiene expiresIn: '8h'

Paso 2 — Modelos de BD
   → Crear WorkOrder.pg.ts (con ENUM de estados)
   → Crear Evidence.pg.ts
   → Crear ChatMessage.ts (MongoDB)
   → Registrar en dbPostgres.ts
   → Levantar Docker → verificar que las tablas se crean (logs de Sequelize)

Paso 3 — Backend: órdenes
   → workOrderRepository.pg.ts (ya tiene esqueleto en 01-repositorio-guia.md)
   → workOrder.service.ts (ya tiene esqueleto en 02-servicio-guia.md)
   → workOrder.controller.ts (ya tiene esqueleto en 03-controller-guia.md)
   → workOrder.routes.ts → registrar en index / app.ts
   → Probar con Postman: POST /gosyt/orders

Paso 4 — Backend: chat en tiempo real
   → chatRepository.mongo.ts (guardar/leer mensajes)
   → chat.service.ts
   → chatSocket.ts (eventos: order:join, chat:send-message, chat:message)
   → Integrar en socketServer.ts
   → Probar con dos ventanas del navegador

Paso 5 — Backend: stats del dashboard
   → Agregar getStatsByCompany() en workOrderRepository
   → Agregar GET /orders/stats en rutas (ANTES de /:id)

Paso 6 — Frontend
   → WorkOrdersPage.tsx (lista con filtro drill-down)
   → OrderStatsPanel.tsx (tarjetas clicables)
   → useOrderStats.ts + useOrderChat.ts
   → OrderDetailPage.tsx (chat + evidencias)
   → ChatPanel.tsx + EvidenceUpload.tsx
   → Rutas en App.tsx

Paso 7 — Tests
   → workOrder.service.test.ts (unitarios)
   → workOrder.routes.test.ts (integración)
   → chat.socket.test.ts (Socket.io)
   → Cypress: orders-flow.cy.ts

Paso 8 — Merge
   → git push feature/work-orders
   → PR a develop → revisar → merge
   → Crear siguiente rama
```

---

### Fase 6B — Notificaciones In-App y WhatsApp

**Guías:** `practica-fase6b-notificaciones/` (00 al 02)

```
Paso 1 → Crear cuenta en Twilio y activar Sandbox WhatsApp
Paso 2 → Configurar variables en .env (TWILIO_ACCOUNT_SID, etc)
Paso 3 → Modelo Notification.pg.ts (BD)
Paso 4 → whatsapp.service.ts (Para enviar SMS/WhatsApp)
Paso 5 → notification.service.ts (Guarda BD, emite Socket user_X, llama WhatsApp)
Paso 6 → Interceptar en workOrder.service.ts la asignación y completion para notificar
Paso 7 → Configurar AuthContexts.tsx (Frontend) para unirse a Socket room "user_X"
Paso 8 → useNotifications.ts (Hook estado global contador)
Paso 9 → NotificationBell.tsx (Campanita Header + Dropdown)
Paso 10 → Tests + merge
```

---

### Fase 6C — Solicitud de Materiales (Cotizaciones e Inventario)

**Guías:** `practica-fase6c-materiales/` (00 al 02)

```
Paso 1 → Leer la teoría de la relación 1 a Muchos y la lógica del ciclo de vida (00-aprendizaje).
Paso 2 → Crear Modelo MaterialRequest.pg.ts vinculado a WorkOrder.pg.ts.
Paso 3 → Crear materialRequest.service.ts con validaciones Strict-Role.
Paso 4 → Integrar WebSockets para alertar al Jefe (material:new_request) y al Técnico (material:status_updated).
Paso 5 → Frontend: Actualizar WorkOrderCard con badgets (Pendientes/En Tránsito).
Paso 6 → Crear MaterialRequestModal.tsx con formularios para Cotizaciones del técnico.
Paso 7 → Pruebas de integración E2E + Merge.
```

---

### Fase 3b — Avisos de Suscripción

**Guía:** `practica-fase3b-avisos-suscripcion/00-guia.md`

```
Paso 1 → npm install resend (backend)
Paso 2 → Agregar RESEND_API_KEY al .env
Paso 3 → email.service.ts (3 métodos: expiry warning, expired, welcome)
Paso 4 → findExpiringIn(days) + findExpiredToday() en subscriptionRepository
Paso 5 → subscriptionAlertJob.ts (cron '0 8 * * *')
Paso 6 → Llamar startSubscriptionAlertJob() desde index.ts
Paso 7 → useSubscriptionAlerts.ts (frontend — sin fetch, puro cálculo)
Paso 8 → SubscriptionAlertBanner.tsx (3 colores de urgencia + botón X)
Paso 9 → Integrar banner en DashboardLayout.tsx
Paso 10 → Tests + merge
```

---

### Fase 5b — Bulk Upsert

**Guía:** `practica-fase5b-bulk-upsert/00-guia.md`

```
Paso 1 → updateByEmail() en userRepository.pg.ts
Paso 2 → findEmailsInCompany() en userRepository.pg.ts
Paso 3 → Modificar bulkUpload.service.ts: separar toCreate / toUpdate
Paso 4 → Verificar que passwordHash no está en el update
Paso 5 → Actualizar mensaje de retorno con 3 contadores
Paso 6 → Tests (4 unitarios) + merge
```

---

### Fase 7 — IA y Analítica

**Guías:** `practica-fase7/` (00 al 05)

```
Paso 1 → npm install openai node-cron (backend)
          npm install recharts react-markdown (frontend)
Paso 2 → OPENAI_API_KEY + OPENAI_MODEL en .env
Paso 3 → Modelos: AiQuery (MongoDB) + Alert (PostgreSQL)
Paso 4 → analyticsRepository.pg.ts (queries de KPIs y stats)
Paso 5 → ai.service.ts (buildContext + query + getHistory)
Paso 6 → analytics.service.ts (getKpis + detectOverload + getAlerts)
Paso 7 → predictionJob.ts (cron cada 6 horas) + inicializar en index.ts
Paso 8 → Controllers + routes para /ai y /analytics
Paso 9 → Frontend: useAnalytics.ts + useAiChat.ts
Paso 10 → Componentes: KpiCard, OrdersChart, TechnicianLoadBar, AlertBanner
Paso 11 → AnalyticsDashboard.tsx + ChatAI.tsx
Paso 12 → Tests + merge
```

---

### Fase 8 — Gamificación

**Guías:** `practica-fase8/` (00 al 03)

```
Paso 1 → Modelos: Badge + TechnicianBadge + PointLog (PostgreSQL)
Paso 2 → badges.seed.ts + ejecutar al arrancar
Paso 3 → gamificationRepository.pg.ts
Paso 4 → gamification.service.ts (calculatePoints + checkAndAwardBadges + rewardForOrder)
Paso 5 → Integrar rewardForOrder() en workOrder.service.ts al completar una orden
Paso 6 → gamification.controller.ts + routes
Paso 7 → Emitir: gamification:points, gamification:badge-unlocked
Paso 8 → Frontend: useGamification.ts + componentes + páginas
Paso 9 → Tests + merge
```

---

### Fase 9 — DevOps + Testing + CI/CD

**Guías:** `practica-fase9/` (00 al 02)

```
Paso 1 → Configurar jest.config.ts (umbral 70% cobertura)
Paso 2 → globalSetup.ts + globalTeardown.ts + testTokens.ts
Paso 3 → BD de test separada (gosyt_test_db en docker-compose o local)
Paso 4 → Implementar todos los tests de integración de cada fase
Paso 5 → Configurar Cypress (cypress.config.ts + commands.ts con cy.login())
Paso 6 → Implementar tests E2E
Paso 7 → Dockerfiles de producción (multi-stage) para backend y frontend
Paso 8 → docker-compose.prod.yml
Paso 9 → .github/workflows/ci.yml (lint + tests + build)
Paso 10 → .github/workflows/deploy.yml (push a main → deploy)
Paso 11 → Configurar secrets en GitHub (DOCKERHUB_TOKEN, servidor SSH)
Paso 12 → Verificar que el pipeline pasa en todas las ramas
```

---

## Estrategia de Ramas Git

### Flujo Visual

```
main ──────────────────────────────────────────────→ (producción)
  └── develop ──────────────────────────────────────→ (integración)
        ├── feature/work-orders        (Fase 6 — actual)
        ├── feature/subscription-alerts (Fase 3b)
        ├── feature/bulk-upsert         (Fase 5b)
        ├── feature/ai-analytics        (Fase 7)
        ├── feature/gamification        (Fase 8)
        ├── feature/devops-quality      (Fase 9)
        └── feature/payment-methods     (Fase 4b)
```

### Comandos Git por Fase

```bash
# ── Antes de empezar cada fase ───────────────────────────────────────
git checkout develop
git pull origin develop               # asegurarte de tener lo último
git checkout -b feature/nombre-fase   # crear la rama de la fase

# ── Durante el desarrollo ────────────────────────────────────────────
git add .
git commit -m "feat(fase6): descripción clara del cambio"
git push origin feature/nombre-fase   # para no perder trabajo

# Convención de commits:
# feat(fase6): nueva funcionalidad
# fix(fase6): corrección de bug
# docs(fase6): cambio en documentación
# test(fase6): agregar o modificar tests
# refactor: mejorar código sin cambiar comportamiento

# ── Al terminar la fase ──────────────────────────────────────────────
git checkout develop
git merge feature/nombre-fase         # o hacer PR en GitHub

# ── Solo cuando develop está estable y probado → main ────────────────
git checkout main
git merge develop
git tag v1.2.0                        # versión semántica
git push origin main --tags
```

### Ramas a Crear en Orden

```bash
# Fase 6 — ya existe, continúa:
# feature/work-orders (actual)

# Al terminar fase 6, crear:
git checkout -b feature/notifications-whatsapp # Fase 6B
git checkout -b feature/material-requests      # Fase 6C
git checkout -b feature/subscription-alerts   # Fase 3b
git checkout -b feature/bulk-upsert           # Fase 5b
git checkout -b feature/ai-analytics          # Fase 7
git checkout -b feature/gamification          # Fase 8
git checkout -b feature/devops-quality        # Fase 9 (Inc. Escalabilidad)
git checkout -b feature/payment-methods       # Fase 4b
```

> **Tip:** Nunca codifiques directo en `main` ni en `develop`.
> Todo va en una `feature/` branch → merge a develop → merge a main.

---

## ¿El Docker cambia entre fases?

### Respuesta corta: **No para desarrollo. Sí solo en Fase 9 para producción.**

### Detalle por fase:

| Fase               | ¿Cambia docker-compose.dev.yml? | ¿Por qué?                                               |
| ------------------ | ------------------------------- | ------------------------------------------------------- |
| 6 (Órdenes + Chat) | ❌ No                           | Socket.io ya está instalado, Mongo y Postgres ya corren |
| 3b (Avisos)        | ❌ No                           | Solo npm install resend + nuevo código                  |
| 5b (Bulk Upsert)   | ❌ No                           | Solo lógica en servicios existentes                     |
| 7 (IA)             | ❌ No                           | Solo npm install openai node-cron                       |
| 8 (Gamificación)   | ❌ No                           | Solo modelos nuevos en la misma BD                      |
| **9 (DevOps)**     | ✅ **Sí**                       | Se crean Dockerfiles de producción nuevos               |
| 4b (Pagos)         | ❌ No                           | Solo npm install mercadopago                            |

### Lo único que cambia en desarrollo cuando instalas un paquete:

```bash
# Cuando haces npm install dentro de Docker, debes reconstruir:
docker-compose -f docker-compose.dev.yml up --build

# El --build vuelve a instalar las dependencias dentro del contenedor
# Solo necesario la primera vez que agregas un paquete nuevo a package.json
# Las siguientes veces que levantes Docker con el paquete ya instalado, no necesitas --build
```

### En Fase 9 — Lo que SÍ se agrega:

```
GOSYT/
├── backend/
│   └── Dockerfile          ← NUEVO (multi-stage, para producción)
├── frontend/
│   └── Dockerfile          ← NUEVO (multi-stage, para producción)
├── docker-compose.dev.yml  ← SIN CAMBIOS (ya tiene CHOKIDAR_INTERVAL=1000)
└── docker-compose.prod.yml ← NUEVO (usa las imágenes de Docker Hub)
```

El `docker-compose.dev.yml` que tienes ahora **funciona para todas las fases de desarrollo** sin modificación.

---

## Puntos Críticos para Minimizar Errores

### Antes de empezar cada fase

```
[ ] Leer completo el 00-aprendizaje.md de la fase → entender ANTES de codificar
[ ] Verificar que la rama anterior ya tiene merge a develop
[ ] Hacer pull de develop antes de crear la nueva rama
[ ] Levantar Docker y verificar que todo funciona (npm run dev)
```

### Durante el desarrollo

```
[ ] Backend primero, frontend después (el frontend depende del backend)
[ ] Probar cada endpoint con Postman/Thunder Client antes de hacer el frontend
[ ] Hacer commit pequeños y frecuentes (cada feature terminada = 1 commit)
[ ] Si instalas npm install X → correr docker-compose up --build
[ ] Verificar en los logs de Docker que no hay errores de Sequelize al arrancar
```

### Antes del merge a develop

```
[ ] npm test (todos los tests pasan)
[ ] No hay console.log de datos sensibles (passwords, tokens)
[ ] Los endpoints nuevos están detrás de AuthenticateToken + VerifyRole
[ ] El companyId en todos los controllers viene de req.user, no del body
[ ] Sin .env ni archivos de BD en el commit (git status —clean)
```

---

## Resumen de Guías Disponibles

```
.agents/fases-practices/
├── practica-escalabilidad/             ← FASE 9: Memoria, Redis, PgBouncer, NGINX
├── practica-fase3b-avisos-suscripcion/ ← Avisos de vencimiento + email
├── practica-fase4b-pagos/              ← MercadoPago + PayPal
├── practica-fase5b-bulk-upsert/        ← Actualizar usuarios existentes
├── practica-fase6/                     ← Órdenes + Chat (ACTUAL)
│   ├── 01-repositorio-guia.md
│   ├── 02-servicio-guia.md
│   ├── 03-controller-guia.md
│   └── 04-frontend-guia.md
├── practica-fase6b-notificaciones/     ← FASE 6B: Campanita In-App + WhatsApp
├── practica-fase6c-materiales/         ← FASE 6C: Solicitud de Materiales en Órdenes
├── practica-fase7/                     ← IA + Analítica
├── practica-fase8/                     ← Gamificación + Rankings
├── practica-fase9/                     ← DevOps + CI/CD + Tests E2E
└── practica-seguridad/                 ← Seguridad Fases 1-9
    ├── 00-aprendizaje.md              ← OWASP + localStorage análisis
    ├── 01-backend-guia.md             ← Helmet, rate limit, Zod, JWT
    ├── 02-frontend-guia.md            ← XSS, env vars, RoleGuard
    └── 03-estado-auditoria-guia.md    ← Context, Socket auth, AuditLog
```
