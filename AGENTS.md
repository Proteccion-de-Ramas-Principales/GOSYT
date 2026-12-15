# AGENTS.md — Instrucciones para asistentes de IA en GOSYT

> Punto de entrada **único** para cualquier agente de IA (Antigravity, Claude, Cursor, Copilot, etc.).
> Los humanos también pueden leerlo: resume cómo se trabaja en este repositorio.

---

## 1. Qué es GOSYT

Plataforma SaaS multiempresa para gestionar **órdenes de trabajo**: técnicos, líderes, estados, prioridades, chat por orden, evidencias fotográficas, materiales, costos y asistencia.
Público objetivo del MVP: ingenieros, jefes de mantenimiento y empresas privadas.

**Stack**

| Capa | Tecnología |
|---|---|
| Frontend | React 18, Vite 7, TypeScript, Tailwind CSS v4, DaisyUI 5, TanStack Query v5, Lucide, Vitest |
| Backend | Node.js, Express, TypeScript, Sequelize-TS (PostgreSQL 16), Mongoose (MongoDB), Socket.io, JWT + refresh token, Jest |
| Archivos | Multer (memoria) → Cloudinary |
| Infraestructura | Docker Compose, GitHub Actions (`.github/workflows/ci.yml`), pnpm workspaces |

---

## 2. Reglas obligatorias

1. **El usuario aprueba cada fase.** No implementes más allá del alcance aprobado. Aprobar una fase **no** autoriza la siguiente.
2. **Protocolo por fase** (antes → aprobación → implementación → pruebas → commit → informe → detenerse). El detalle está en la §10 y la §14 del plan maestro.
3. **Pregunta antes** de cambiar el modelo de datos, los permisos, los contratos de API, la autenticación o la infraestructura.
4. **Seguridad transversal:** el servidor determina quién es el usuario y su `companyId` a partir del JWT. Nunca confíes en el `role`, el `companyId` ni el `userId` que envía el cliente.
5. **Enseña:** explica en español, con ejemplos de GOSYT, las decisiones importantes (no cada línea trivial).
6. **Sé honesto:** distingue entre pruebas ejecutadas, revisiones de código y pruebas pendientes. No afirmes que probaste en móvil si solo revisaste el CSS.

### Git

- ❌ `git reset --hard`, `git clean -fd`, `git add .`, push o deploy sin permiso, cambiar de rama sin autorización.
- ✅ `git add <archivo>` uno por uno, commits pequeños, **en español**, con formato convencional:
  `tipo(ámbito): descripción en minúscula y sin tilde final`
  Ejemplos: `feat(chat): incorpora conversaciones por orden`, `fix(types): hace requerido el id en la interfaz Iuser`.
- Ramas: `feat/mvp-fNN-<nombre>`, `fix/<nombre>`, `docs/<nombre>`. Los PR van hacia `develop`; `main` está protegida.
- Verifica que el commit existe (`git log -1`) antes de decir que se creó.

### Prohibido

- Modificar `.env` o secretos, ejecutar migraciones destructivas o tocar datos reales.
- Crear carpetas o módulos vacíos en el **código** (en la documentación sí se permiten plantillas).
- Agregar dependencias sin justificarlas.
- Ocultar errores de compilación, lint o tests.

---

## 3. Fases: numeración oficial

| Etapa | Fases | Estado |
|---|---|---|
| 1 — Fundamentos | Antiguas Fases 1–6 (setup, auth, suscripciones, Stripe, usuarios, órdenes base) | ✅ Completada (histórica) |
| **2 — MVP por módulos** | **MVP-F0 … MVP-F12 + F11A** | 🔄 **Vigente** |
| 3 — Visión futura | IA, gamificación, GPS, PWA offline, marketplace | ❄️ Congelada |

> Si el usuario dice "Fase 7" sin prefijo, confirma si se refiere a **MVP-F7 (Fotografías)**. En los documentos antiguos, "Fase 7" significa IA.

| Fase | Módulo | Estado |
|---|---|---|
| MVP-F0 | Auditoría y plan | ✅ |
| MVP-F1 | Arquitectura objetivo, modelo de datos, feature flags | ✅ |
| MVP-F2 | Layout responsive | 🟡 Código listo (falta verificación visual real 360–1440 px) |
| MVP-F3 | Componentes de órdenes y detalle | ✅ (con placeholders para F7/F8/F9) |
| MVP-F4 | Alertas de vencimiento y notificaciones | ✅ |
| MVP-F5 | Liderazgo, permisos y actividad | ✅ |
| MVP-F6 | Chat en tiempo real | ✅ (detrás de `VITE_FEATURE_CHAT`) |
| MVP-F11A | Endurecimiento de seguridad (JWT WebSocket, Helmet, Rate Limit) | ⏳ **Siguiente recomendada** |
| MVP-F12 | SuperAdmin multiempresa, planes manuales y destrucción en cascada | ⏳ *(hoy solo tiene leads)* |
| MVP-F7 | Fotografías y documentos | 🟡 Solo modelo `EvidencePg` + Cloudinary avatares |
| MVP-F8 | Materiales | ⏳ |
| MVP-F9 | Cotizaciones, compras y gastos | ⏳ |
| MVP-F10 | Personal y asistencia | ⏳ |
| MVP-F11 | Validación integral y release | ⏳ |

**Entregas del MVP (demo en producción):** MVP 1 = F0–F3 + `MVP-F11A` + chat (`F6`) detrás de `VITE_FEATURE_CHAT`. Después: MVP 2 (`F4`, `F5`, `F12`, `F7`), MVP 3 (`F8`, `F9`) y MVP 4 (`F10`, `F11`).

---

## 4. Dónde está cada cosa

| Necesito… | Leer |
|---|---|
| Índice maestro para humanos (sin IA) | [`docs/README.md`](docs/README.md) |
| Estado real verificado contra el código | [`docs/01-estado-actual/ESTADO_PROYECTO.md`](docs/01-estado-actual/ESTADO_PROYECTO.md) |
| Roadmap oficial y orden de fases | [`docs/03-roadmap/ROADMAP.md`](docs/03-roadmap/ROADMAP.md) |
| Arquitectura (capas, BD, seguridad, sockets, flags) | [`docs/02-arquitectura/README.md`](docs/02-arquitectura/README.md) |
| Recetas paso a paso ("cómo se hace") | [`docs/04-como-se-hace/README.md`](docs/04-como-se-hace/README.md) |
| Desglose ejecutable por fase pendiente y fichas cerradas | [`docs/05-fases/README.md`](docs/05-fases/README.md) |
| Setup, Docker, CI y Stripe CLI | [`docs/00-empezar-aqui/02-instalacion-local.md`](docs/00-empezar-aqui/02-instalacion-local.md), [`docs/06-operacion/README.md`](docs/06-operacion/README.md), [`CONTRIBUTING.md`](CONTRIBUTING.md) |
| UAT y capacitación | [`docs/07-uat-y-capacitacion/README.md`](docs/07-uat-y-capacitacion/README.md) |
| Rendimiento | [`docs/performance-guide/README.md`](docs/performance-guide/README.md) |
| Plan maestro completo y protocolo | `.agents/skills/gosyt-architecture-master-plan/SKILL.md` *(local)* |
| Skills por tecnología y PRs | `.agents/skills/{backend,frontend,devops,pull-request-guide}/` *(local)* |

> `.agents/` está en `.gitignore` por decisión del equipo (`GUIA_LIDER_TECNICO.md` §1). Si esa carpeta no existe en tu entorno, este archivo y `docs/` son suficientes para orientarte.

---

## 5. Mapa del código

```text
backend/src/
  server.ts            rutas /gosyt/*, CORS, arranque de PG + socket
  config/              dbPostgres.ts (Sequelize), dbClient.ts (Mongo)
  routes/ → controllers/ → services/ → repositories/ → models/{postgreSQL,mongoDB}
  middlewares/         authMiddleware (AuthenticateToken, VerifyRole), checkSubscription
  sockets/             socketServer.ts (salas company_<id>)
  utils/               validators, httpError, responseBuilder, errorHandler
frontend/src/
  features/<dominio>/  api, components, hooks, pages, types, __tests__
  contexts/            AuthContexts.tsx
  layouts/, components/common/, hooks/, services/, utils/
```

Las rutas `*.js` en `backend/src/routes/` y los esquemas `orden.tareas.ts` y `evidencias.ts` de Mongo son **legacy y no están montados**: no los extiendas.

---

## 6. Comandos de validación

```bash
# Frontend
cd frontend && pnpm lint && pnpm build && pnpm test -- --run
# Backend
cd backend && pnpm build && pnpm test
```

Responsive: verificar en 360, 390, 768, 1024, 1280 y 1440 px cuando haya navegador disponible.

---

## 7. Identidad visual

Azul marino oscuro en la navegación · turquesa en las acciones y los elementos activos · fondos claros azulados · tarjetas blancas con bordes suaves · badges de estado y prioridad · iconos Lucide. **No** agregues librerías de UI nuevas sin aprobación.
