# 06 — Feature Flags (`VITE_FEATURE_*`)

Los **Feature Flags** permiten integrar módulos nuevos en `develop` y desplegar la demo en producción sin mostrar pantallas a medio terminar.

---

## 1. Dónde viven

Archivo único: `frontend/src/config/features.ts`

```ts
export const FEATURES: FeatureFlags = {
  WORK_ORDERS: true,
  EMPLOYEES: true,
  SUBSCRIPTIONS: true,

  CHAT: import.meta.env.VITE_FEATURE_CHAT === 'true',
  PHOTOS: import.meta.env.VITE_FEATURE_PHOTOS === 'true',
  MATERIALS: import.meta.env.VITE_FEATURE_MATERIALS === 'true',
  EXPENSES: import.meta.env.VITE_FEATURE_EXPENSES === 'true',
  ATTENDANCE: import.meta.env.VITE_FEATURE_ATTENDANCE === 'true',
};
```

Para consultar un flag en cualquier componente React usa siempre:
```ts
import { isFeatureEnabled } from "@/config/features";

if (isFeatureEnabled("PHOTOS")) { ... }
```

---

## 2. Cómo activar un módulo

### En desarrollo local (`frontend/.env`)
```env
VITE_FEATURE_CHAT=true
VITE_FEATURE_PHOTOS=true
```
Reinicia `pnpm run dev` en `frontend` para que Vite tome el cambio.

### En producción con Docker (`docker-compose.yml`)
Como Vite compila archivos estáticos, los flags se pasan como **`args` de build** en `docker-compose.yml` (o en variables de Vercel). Si cambias un flag en producción, debes reconstruir la imagen del frontend (`docker compose up -d --build frontend`).

---

## 3. Cómo agregar un flag nuevo (cuando una fase lo requiera)

1. Añadir la propiedad booleana a `FeatureFlags` y al objeto `FEATURES` en `frontend/src/config/features.ts`.
2. Añadir la variable `VITE_FEATURE_<NOMBRE>=false` en `frontend/.env.example`.
3. Añadir el `arg` en `docker-compose.yml` (`frontend.build.args`) y `ARG` + `ENV` en `frontend/Dockerfile` si aplica.
4. En los tests de Vitest que monten `OrderDetailTabs` o el componente protegido, recordar mockear `@/config/features` (ver ejemplo en `frontend/src/features/work-orders/__tests__/WorkOrderDetailModal.test.tsx`).
