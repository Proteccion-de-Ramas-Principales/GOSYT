# Módulo Transversal — Guía de Inicio Rápido (Onboarding por Rol)

> **Rama:** `feat/guia-onboarding`
> **Objetivo:** Guiar al usuario nuevo en sus primeros 2 minutos dentro de GOSYT mediante un modal de bienvenida con pasos accionables adaptados a su rol, sin agregar librerías externas ni sobrecargar la base de datos.

---

## 1. Alcance y Reglas de Negocio

- **Roles cubiertos:** `owner`, `jefe` y `tecnico`. (`superadmin` no ve el onboarding automático).
- **Primera visita automática:** Al ingresar al Dashboard (`DashboardLayout`), si no existe la marca local `gosyt_onboarding_seen_<userId>`, se muestra automáticamente `OnboardingGuideModal`.
- **Reapertura manual:** En la página **Soporte técnico** (`/dashboard/soporte`), el usuario siempre tiene el botón **"Ver guía rápida"** para volver a consultar los pasos cuando lo necesite.
- **Sin dependencias externas ni backend:** La preferencia se guarda en `localStorage` por `userId` (`gosyt_onboarding_seen_${user.id}`), manteniendo cero impacto en PostgreSQL/MongoDB.

---

## 2. Pasos por Rol

| Rol | Paso 1 | Paso 2 | Paso 3 | Paso 4 |
| :--- | :--- | :--- | :--- | :--- |
| **`owner` / `jefe`** | Cargar personal (`/dashboard/created-empleado`) | Crear primera orden (`/dashboard/work-orders`) | Asignar equipo, líder y usar chat | Soporte y buzón (`/dashboard/soporte`) |
| **`tecnico`** | Revisar órdenes asignadas (`/dashboard/work-orders`) | Actualizar estado de la orden | Reportar avances en el chat | Soporte técnico (`/dashboard/soporte`) |

---

## 3. Archivos del Módulo

- `frontend/src/features/dashboard/components/OnboardingGuideModal.tsx` — Modal responsive con lista de pasos por rol y navegación directa.
- `frontend/src/layouts/DashboardLayout.tsx` — Dispara el modal en la primera visita del usuario.
- `frontend/src/features/dashboard/pages/SupportPage.tsx` — Botón para reabrir la guía rápida manualmente.
- `frontend/src/features/dashboard/__tests__/OnboardingGuideModal.test.tsx` — Pruebas unitarias por rol y persistencia.
