# 01 — Qué es GOSYT, roles y glosario

## 1. ¿Qué es GOSYT?

**GOSYT** (*Gestión de Órdenes de Servicio y Trabajos*) es una plataforma **SaaS multiempresa (multi-tenant)** para empresas de mantenimiento, instalaciones y servicios técnicos en campo.

Permite a cada empresa registrada gestionar de forma aislada:
- Sus **órdenes de trabajo (OT)** con prioridad y fecha límite (SLA).
- Su **personal operativo** (jefes/supervisores y técnicos).
- El **liderazgo por orden** (un técnico líder responsable de cerrar la orden).
- La **comunicación en tiempo real** (chat por orden y campana de notificaciones).
- Sus **planes y suscripciones** con prueba gratuita (`demo`) y pagos en Stripe.
- *(Próximas fases)* Evidencias fotográficas, materiales, costos/cotizaciones, asistencia en obra y panel SuperAdmin completo.

---

## 2. Roles reales en el sistema

En PostgreSQL (`backend/src/models/postgreSQL/User.pg.ts`) existen exactamente **4 roles**:

| Rol en BD | Quién es | Qué puede hacer hoy |
|---|---|---|
| `superadmin` | Administrador de la plataforma GOSYT | Gestiona el embudo de leads (aprobar, rechazar, eliminar). En `MVP-F12` administrará empresas, planes manuales, KPIs y destrucción en cascada. |
| `owner` | Dueño/administrador de una empresa cliente | Control total dentro de su `companyId`: crea órdenes, asigna técnicos y líderes, gestiona empleados (manual/Excel/baja), paga y mejora planes en Stripe. |
| `jefe` | Supervisor / jefe operativo de la empresa | Crea y gestiona órdenes de trabajo, asigna técnicos y líderes, sube empleados por Excel y edita datos básicos. **No** puede cobrar en Stripe, ni crear empleados individuales ni darlos de baja. |
| `tecnico` | Técnico de campo | Ve únicamente las órdenes que tiene asignadas, inicia su ejecución (`en_progreso`), chatea en sus órdenes, recibe notificaciones y edita su propio perfil. Solo puede marcar como `completada` una orden si no tiene líder o si **él es el líder**. |

> [!NOTE]
> En el backend (`backend/src/middlewares/authMiddleware.ts`), `VerifyRole("supervisor")` acepta automáticamente tanto `"supervisor"` como `"jefe"`. En la base de datos el rol real guardado es **`jefe`**.

---

## 3. Glosario del proyecto

| Término | Significado en GOSYT |
|---|---|
| **Tenant / Multiempresa** | Cada empresa cliente (`CompanyPg`). Todos sus datos (usuarios, órdenes, notificaciones, evidencias, pagos) llevan `companyId` para que una empresa nunca vea los de otra. |
| **OT (Orden de Trabajo)** | Unidad principal de trabajo (`WorkOrderPg`), con código `ORD-YYYY-XXXX`, estados (`pendiente`, `asignada`, `en_progreso`, `reabierta`, `completada`, `cancelada`) y prioridad (`baja`, `media`, `alta`). |
| **Líder de orden (`liderId`)** | Técnico designado como responsable principal de una OT. Si una OT tiene líder, solo ese técnico (o `owner`/`jefe`) puede marcarla como `completada`. |
| **SLA (Semáforo de vencimiento)** | Cálculo respecto a `fechaLimite`: `en_tiempo`, `por_vencer` (≤ 24 horas o vence hoy) y `vencida`. |
| **Lead** | Empresa interesada que solicita una demo desde la landing pública. Se guarda en MongoDB (`leads`) hasta que verifica su correo y es aprobada por `superadmin`. |
| **OTP** | Código numérico de 6 dígitos enviado por correo (vía Resend) con vigencia de 15 minutos para verificar un lead. |
| **Magic Link** | Enlace con `invitationToken` (vigencia 60 minutos, un solo uso) que recibe el lead aprobado para crear su empresa, usuario `owner` y suscripción `demo` de 20 días. |
| **Feature Flag** | Interruptor de entorno (`VITE_FEATURE_*`) en `frontend/src/config/features.ts` que permite ocultar módulos en construcción sin romper la demo en producción. |
| **Plan / Suscripción** | Niveles `demo` (20 días, máx. 8 usuarios), `basic` (\$20/mes, máx. 8), `intermediate` (\$60/mes, máx. 20) y `advanced` (\$110/mes, ilimitado). Si expira, `checkSubscription` bloquea la API con `403`. |
| **Baja lógica** | Eliminación suave de usuarios (`isActive = false`): el registro permanece para integridad histórica de órdenes, pero no puede entrar ni aparece en listados. |
