# 📂 Fases del Proyecto (MVP-F0 a MVP-F12) — GOSYT

Aquí está el desglose ejecutable de todo el MVP.
- Las **fases completadas** tienen una ficha resumen para entender rápido qué existe, dónde vive y qué quedó pendiente.
- Las **fases pendientes** están desglosadas en **6 archivos** cada una para que puedas programarlas tú solo sin ayuda de IA.

---

## 1. Orden recomendado de las fases pendientes

| Orden | Fase | Estado | Enlace |
|---|---|---|---|
| **1** | **MVP-F12 — Panel SuperAdmin multiempresa y cascada** | ⏳ **Siguiente** *(hoy solo leads)* | [`MVP-F12-superadmin/README.md`](./MVP-F12-superadmin/README.md) |
| **2** | **MVP-F07 — Fotografías y evidencias de obra** | 🟡 Solo modelo `EvidencePg` | [`MVP-F07-fotografias/README.md`](./MVP-F07-fotografias/README.md) |
| **3** | **MVP-F08 — Solicitudes y recepción de materiales** | ⏳ Pendiente | [`MVP-F08-materiales/README.md`](./MVP-F08-materiales/README.md) |
| **4** | **MVP-F09 — Cotizaciones, compras y gastos** | ⏳ Pendiente | [`MVP-F09-costos/README.md`](./MVP-F09-costos/README.md) |
| **5** | **MVP-F10 — Personal y asistencia en obra** | ⏳ Pendiente | [`MVP-F10-asistencia/README.md`](./MVP-F10-asistencia/README.md) |
| **6** | **MVP-F11 — Validación integral y release a `main`** | ⏳ Pendiente *(cierre)* | [`MVP-F11-validacion/README.md`](./MVP-F11-validacion/README.md) |

---

## 2. Fases completadas (fichas de referencia)

Consulta [`completadas/README.md`](./completadas/README.md) para ver:
- Etapa 1 — Fundamentos SaaS
- `MVP-F0` — Auditoría inicial
- `MVP-F1` — Arquitectura objetivo, modelo de datos y feature flags
- `MVP-F2` — Layout responsive *(pendiente verificación visual real)*
- `MVP-F3` — Detalle modular de orden *(con placeholders para F7/F8/F9)*
- `MVP-F4` — Alertas SLA y notificaciones
- `MVP-F5` — Liderazgo por orden y permisos
- `MVP-F6` — Chat en tiempo real por orden
- `MVP-F11A` — Endurecimiento de seguridad (JWT WebSocket, Helmet, Rate Limit)

---

## 3. Módulos transversales

- [`modulo-feedback-clientes.md`](./modulo-feedback-clientes.md) — Buzón de sugerencias/feedback en MongoDB, envío desde Soporte y gestión + respuesta por correo desde SuperAdmin (`feat/feedback-clientes`).
- [`modulo-guia-onboarding.md`](./modulo-guia-onboarding.md) — Guía de inicio rápido (Onboarding por rol) en primera visita y reapertura desde Soporte (`feat/guia-onboarding`).

---

## 4. Cómo usar la plantilla si creas una fase nueva

Revisa [`_plantilla/README.md`](./_plantilla/README.md) antes de agregar cualquier módulo nuevo al MVP.
