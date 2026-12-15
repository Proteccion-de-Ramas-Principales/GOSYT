# 🏗️ Arquitectura de GOSYT

Esta sección explica **cómo está construido GOSYT por dentro**, usando como referencia las piezas reales del código. Léela antes de modificar el backend, el frontend o el esquema de datos.

---

## Documentos de esta carpeta

| Archivo | Qué explica |
|---|---|
| [`01-backend-capas.md`](./01-backend-capas.md) | Arquitectura en capas (`routes → controllers → services → repositories → models`), errores HTTP y formato de respuesta |
| [`02-frontend-features.md`](./02-frontend-features.md) | Organización por `features/<dominio>`, `useApiExecutor`, TanStack Query, `queryKeys` y contextos |
| [`03-modelo-datos.md`](./03-modelo-datos.md) | Diagrama ER de PostgreSQL y colecciones de MongoDB **actuales** + tablas aprobadas para fases futuras |
| [`04-multiempresa-y-seguridad.md`](./04-multiempresa-y-seguridad.md) | JWT + Refresh Token, aislamiento por `companyId`, roles reales, `checkSubscription` y brechas pendientes (`MVP-F11A`) |
| [`05-tiempo-real-socketio.md`](./05-tiempo-real-socketio.md) | Salas (`company_<id>`, `order_<id>`) y tabla completa de eventos Socket.io existentes |
| [`06-feature-flags.md`](./06-feature-flags.md) | Cómo funcionan los interruptores `VITE_FEATURE_*` en desarrollo y producción |
