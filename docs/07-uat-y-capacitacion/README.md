# 🧪 UAT, Capacitación y Pruebas de Aceptación — GOSYT

Esta carpeta reúne los documentos de **capacitación de usuarios** y **pruebas de aceptación del cliente (UAT)** basados estrictamente en las funcionalidades actualmente operativas del repositorio.

---

## Documentos disponibles

| Archivo | Propósito |
|---|---|
| [`contexto_uat.md`](./contexto_uat.md) | **Insumo técnico real extraído del código**: roles exactos, matriz de permisos (incluyendo discrepancias UI vs Backend), cuentas demo sembradas, endpoints, 13 flujos End-to-End de prueba UAT y stack técnico |
| [`PLAN_CAPACITACION_Y_UAT.md`](./PLAN_CAPACITACION_Y_UAT.md) | **Plan formal de capacitación y aceptación del cliente** (módulos de entrenamiento por rol y guiones de aceptación UAT) |

---

## Credenciales demo para pruebas rápidas

Al arrancar el backend sobre PostgreSQL, el seed automático (`backend/src/seeds/demo.seed.ts`) crea la empresa **"GOSYT Demo Company"** con estos usuarios (contraseña para todos: `Password123`):

- `superadmin@gosyt.com` → rol `superadmin`
- `owner@gosyt.com` → rol `owner`
- `jefe@gosyt.com` → rol `jefe`
- `tecnico@gosyt.com` → rol `tecnico`

> [!NOTE]
> Para probar el **Chat en Tiempo Real (`MVP-F6`)**, asegúrate de arrancar el frontend con `VITE_FEATURE_CHAT=true`. Las pestañas de Fotografías, Materiales y Costos están desactivadas por defecto (ver [`06-feature-flags.md`](../02-arquitectura/06-feature-flags.md)).
