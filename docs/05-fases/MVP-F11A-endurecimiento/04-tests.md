# MVP-F11A — Casos de Prueba Obligatorios

---

## 1. Backend (Jest + Supertest / Socket.io client)

Crear `backend/src/__tests__/integration/security.hardening.test.ts` (y pruebas unitarias de salas si extraes los handlers):

| ID | Caso | Resultado esperado |
|---|---|---|
| `SEC-01` | Conectar Socket.io sin `auth.token` | Rechaza handshake (`connect_error` con `Token requerido`) |
| `SEC-02` | Conectar Socket.io con token expirado o manipulado | Rechaza handshake (`Token inválido o expirado`) |
| `SEC-03` | Usuario de empresa 1 conectado emite `join:company` con `companyId = 2` | El socket **no** queda unido a `company_2` |
| `SEC-04` | Usuario de empresa 1 emite `join:order` con `orderId` de empresa 2 | El socket **no** queda unido a `order_<id>` |
| `SEC-05` | Técnico de empresa 1 no asignado a orden X emite `join:order(X)` | El socket **no** queda unido a `order_<X>` |
| `SEC-06` | Técnico asignado o `owner`/`jefe` de empresa 1 emite `join:order(X)` | El socket sí se une a `order_<X>` |
| `SEC-07` | Petición HTTP normal revisando headers | Incluye cabeceras de `helmet` (ej. `x-content-type-options: nosniff`) |
| `SEC-08` | Superar umbral en `/gosyt/login-users` | Responde `429 Too Many Requests` |
| `SEC-09` | Enviar payload JSON > 1 MB a ruta normal | Responde `413 Payload Too Large` |
| `SEC-10` | Webhook de Stripe (`/gosyt/payments/webhook`) sigue funcionando tras cambios de `server.ts` | Pasa `payment.webhook.test.ts` sin regresiones |

---

## 2. Frontend (Vitest)

| ID | Caso | Resultado esperado |
|---|---|---|
| `FE-SEC-01` | Montar `SocketProvider` sin `accessToken` | No llama a `io(...)` |
| `FE-SEC-02` | Montar `SocketProvider` con `accessToken` válido | Llama a `io(...)` con `auth: { token }` |
