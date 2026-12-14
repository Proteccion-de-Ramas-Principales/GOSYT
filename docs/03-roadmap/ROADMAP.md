# 🗺️ Hoja de Ruta Oficial (Roadmap) — GOSYT

> **Única fuente de verdad** sobre las etapas, el estado de cada fase y el orden oficial de desarrollo.
> **Estado real del código:** [`../01-estado-actual/ESTADO_PROYECTO.md`](../01-estado-actual/ESTADO_PROYECTO.md)
> **Índice de carpetas de fases:** [`../05-fases/README.md`](../05-fases/README.md)

---

## 1. Las 3 etapas del proyecto

| Etapa | Alcance | Fases | Estado |
|---|---|---|---|
| **Etapa 1 — Fundamentos** | Setup SaaS, Auth JWT, Leads OTP/Magic Link, Planes y Stripe, Empleados manual/Excel, Órdenes base | Antiguas Fases 1–6 | ✅ **Completada** |
| **Etapa 2 — MVP por Módulos** | Arquitectura modular, UI responsive, Notificaciones, Líderes, Chat, Seguridad, SuperAdmin, Fotos, Materiales, Costos, Asistencia y Validación | **MVP-F0 a MVP-F12 + F11A** | 🔄 **Vigente (Foco actual)** |
| **Etapa 3 — Visión Futura** | Asistente de IA, voz, gamificación, GPS, PWA offline, marketplace | Fases 7+ antiguas (`docs/historico/requeriments.md`) | ❄️ **Congelada** |

> [!WARNING]
> **Regla anti-confusiones:** usa siempre el prefijo **`MVP-F`**. En documentos históricos, "Fase 7" significa Inteligencia Artificial; en el proyecto vigente, **`MVP-F7`** significa **Fotografías y Evidencias**.

---

## 2. Estado actual por fase (Etapa 2 — MVP)

### 2.1 Fases completadas o con base cerrada

| Fase | Módulo | Estado real | Ficha de cierre |
|---|---|---|---|
| **Etapa 1** | Base SaaS, Auth, Leads, Stripe, Usuarios/Excel | ✅ Completada | [`etapa-1-fundamentos.md`](../05-fases/completadas/etapa-1-fundamentos.md) |
| **MVP-F0** | Auditoría técnica y plan maestro | ✅ Completada | [`MVP-F00-auditoria.md`](../05-fases/completadas/MVP-F00-auditoria.md) |
| **MVP-F1** | Arquitectura objetivo, modelo de datos y feature flags | ✅ Completada | [`MVP-F01-arquitectura.md`](../05-fases/completadas/MVP-F01-arquitectura.md) |
| **MVP-F2** | Layout responsive y refactor de vista de órdenes | 🟡 Código listo *(falta verificación visual en navegador real 360–1440 px)* | [`MVP-F02-layout-responsive.md`](../05-fases/completadas/MVP-F02-layout-responsive.md) |
| **MVP-F3** | Detalle modular de orden con pestañas | ✅ Completada *(pestañas Fotos/Materiales/Costos quedan como placeholder hasta F7/F8/F9)* | [`MVP-F03-detalle-modular.md`](../05-fases/completadas/MVP-F03-detalle-modular.md) |
| **MVP-F4** | Alertas de vencimiento (SLA) y notificaciones persistentes | ✅ Completada | [`MVP-F04-notificaciones.md`](../05-fases/completadas/MVP-F04-notificaciones.md) |
| **MVP-F5** | Liderazgo por orden, permisos granulares y actividad | ✅ Completada | [`MVP-F05-liderazgo.md`](../05-fases/completadas/MVP-F05-liderazgo.md) |
| **MVP-F6** | Chat en tiempo real por orden (Mongo + Socket.io) | ✅ Completada *(detrás de `VITE_FEATURE_CHAT`)* | [`MVP-F06-chat.md`](../05-fases/completadas/MVP-F06-chat.md) |

### 2.2 Fases pendientes — Orden recomendado de ejecución

```mermaid
flowchart LR
    F11A["1. MVP-F11A<br/>Endurecimiento Seguridad<br/>(Siguiente recomendada)"] --> F12["2. MVP-F12<br/>SuperAdmin Multiempresa<br/>y Cascada"]
    F12 --> F7["3. MVP-F07<br/>Fotografías y<br/>Documentos"]
    F7 --> F8["4. MVP-F08<br/>Materiales<br/>y Despacho"]
    F8 --> F9["5. MVP-F09<br/>Cotizaciones,<br/>Compras y Costos"]
    F9 --> F10["6. MVP-F10<br/>Personal y<br/>Asistencia"]
    F10 --> F11["7. MVP-F11<br/>Validación Integral<br/>y Release"]
```

| Orden | Fase | Qué se construye | Estado real | Guía completa (para hacer sin IA) |
|---|---|---|---|---|
| **1** | **MVP-F11A** | JWT en handshake de Socket.io, aislamiento real de salas `company_`/`order_`, `helmet`, `express-rate-limit`, ajuste de límite JSON | ⏳ **Pendiente (Recomendada primero)** | [`MVP-F11A-endurecimiento`](../05-fases/MVP-F11A-endurecimiento/README.md) |
| **2** | **MVP-F12** | Panel SuperAdmin: listado/detalle empresas, control manual de planes/demo, KPIs + MRR, destrucción en cascada (PG + Mongo + Cloudinary) | ⏳ **Pendiente** *(hoy solo tiene leads)* | [`MVP-F12-superadmin`](../05-fases/MVP-F12-superadmin/README.md) |
| **3** | **MVP-F07** | Subida múltiple de evidencias por orden a Cloudinary, galería por días en `PhotosTab`, permisos y borrado | 🟡 **Solo modelo `EvidencePg`** | [`MVP-F07-fotografias`](../05-fases/MVP-F07-fotografias/README.md) |
| **4** | **MVP-F08** | Solicitud, aprobación, despacho y recepción conciliada de materiales por orden | ⏳ **Pendiente** | [`MVP-F08-materiales`](../05-fases/MVP-F08-materiales/README.md) |
| **5** | **MVP-F09** | Cotizaciones, compras, gastos (`DECIMAL` en COP) y resumen financiero por orden | ⏳ **Pendiente** | [`MVP-F09-costos`](../05-fases/MVP-F09-costos/README.md) |
| **6** | **MVP-F10** | Entrada/salida de técnicos por orden/obra, novedades de jornada, cálculo de horas y nueva pestaña Asistencia | ⏳ **Pendiente** | [`MVP-F10-asistencia`](../05-fases/MVP-F10-asistencia/README.md) |
| **7** | **MVP-F11** | Pruebas E2E, auditoría responsive 360–1440 px, accesibilidad, rendimiento, limpieza de legacy y release a `main` | ⏳ **Pendiente** | [`MVP-F11-validacion`](../05-fases/MVP-F11-validacion/README.md) |

---

## 3. Entregas del MVP (cortes de demo / producción)

- **MVP 1 (Demo Base Funcional):** `MVP-F0` a `MVP-F3` + `MVP-F6` (chat) tras `VITE_FEATURE_CHAT` + **`MVP-F11A` (endurecimiento mínimo antes de exponer a internet)**.
- **MVP 2 (Operación Diaria + Control SaaS):** `MVP-F4` + `MVP-F5` + `MVP-F12` (SuperAdmin) + `MVP-F07` (Fotografías).
- **MVP 3 (Materiales e Inversión):** `MVP-F08` + `MVP-F09`.
- **MVP 4 (Control en Campo y Cierre):** `MVP-F10` + `MVP-F11`.

---

## 4. Tabla de equivalencias (documentos históricos vs oficiales)

| Si lees en `docs/historico/`… | Equivale en el proyecto actual a… | Estado |
|---|---|---|
| *Fases 1–6 antiguas* (setup, auth, demo, Stripe, usuarios, órdenes base) | **Etapa 1 — Fundamentos** | ✅ Completada |
| *Fase 6B (Notificaciones & WhatsApp)* | **MVP-F4** (notificaciones in-app completadas; WhatsApp/Twilio fuera del alcance actual) | ✅ Base in-app |
| *Fase 6C (Materiales & Cotizaciones)* | **MVP-F08 (Materiales)** + **MVP-F09 (Costos)** | ⏳ Pendiente |
| *Fase 6D (Bulk Upsert)* | Optimización carga Excel de empleados (Etapa 1) | ✅ Completada |
| *Fase 7 antigua (IA & Analítica)* | ❄️ **Etapa 3 — Visión Futura** (no confundir con `MVP-F07` Fotos) | ❄️ Congelada |
| *Fase 8 antigua (Gamificación)* | ❄️ **Etapa 3 — Visión Futura** | ❄️ Congelada |
| *Fase 9 antigua (DevOps & Hardening)* | **MVP-F11A** (seguridad inmediata) + **MVP-F11** (validación y release) | ⏳ Pendiente |

---

## 5. Estrategia de ramas Git

- `main`: producción estable (solo merges desde `develop`).
- `develop`: rama de integración activa (destino de los Pull Requests).
- Ramas por fase: `feat/mvp-fNN-<nombre>` (ej. `feat/mvp-f11a-endurecimiento`, `feat/mvp-f12-superadmin`).
- Ramas de documentación: `docs/<nombre>`.
- Ramas de corrección: `fix/<nombre>`.
