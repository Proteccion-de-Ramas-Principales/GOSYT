# 04 — Multiempresa (Multi-Tenant) y Seguridad

GOSYT es una plataforma **SaaS multiempresa**: decenas de empresas comparten la misma base de datos, pero una empresa **jamás** puede leer ni modificar información de otra.

---

## 1. Flujo de autenticación actual (`auth.service.ts` + `authMiddleware.ts`)

1. **Login (`POST /gosyt/login-users`):**
   - Valida correo y contraseña (`bcryptjs`, 10 rounds).
   - Rechaza si `user.isActive === false`, si `company.isActive === false` o si la suscripción está `expired`/`canceled`.
   - Emite:
     - **`accessToken` JWT (15 minutos)** con payload `{ id, role, companyId }`. El frontend lo guarda **en memoria** (`AuthContexts.tsx`), nunca en `localStorage`.
     - **`refreshToken` JWT (7 días)** en cookie **`HttpOnly`**, `sameSite: "strict"`, `path: "/gosyt/refresh"`, `secure` en producción.
2. **Renovación silenciosa (`POST /gosyt/refresh`):**
   - Cuando recargas la página o un request devuelve `401`, `frontend/src/services/http/request.ts` llama automáticamente a `/gosyt/refresh` con credenciales (`credentials: "include"`) y reintenta la petición.

---

## 2. Regla de aislamiento multiempresa (`companyId`)

> [!CAUTION]
> **Nunca confíes en el `companyId`, `userId` ni `role` enviados por el cliente** en `req.body`, `req.query` o `req.params`.

Aunque algunas URLs históricas conservan `:companyId` en el path (ej. `GET /gosyt/orders/company/:companyId` o `GET /gosyt/users/company/:companyId`), el controlador **ignora** el parámetro de la URL y lee exclusivamente `req.user.companyId` inyectado por `AuthenticateToken`:

```ts
// Ejemplo real en backend/src/controllers/workOrder.controller.ts
const companyId = Number(req.user.companyId);
const creadoPorId = Number(req.user.id);
```

Para **nuevas rutas** evita poner `:companyId` en la URL: obtén siempre `req.user.companyId` directo del JWT.

---

## 3. Cadena de middlewares de seguridad por ruta

```text
Request → AuthenticateToken → checkSubscription → VerifyRole(...) → Multer (si aplica) → Controller
```

| Middleware | Archivo | Qué valida | Error si falla |
|---|---|---|---|
| `AuthenticateToken` | `middlewares/authMiddleware.ts` | Firma del JWT `Authorization: Bearer <token>`, carga `req.user = { id, role, companyId }` | `401` |
| `checkSubscription` | `middlewares/checkSubscription.ts` | Que la empresa tenga suscripción vigente (`now <= expiresAt`); si venció, actualiza a `expired` | `403` |
| `VerifyRole(...roles)` | `middlewares/authMiddleware.ts` | Que `req.user.role` esté autorizado. Nota: `"supervisor"` se expande a `["supervisor", "jefe"]` | `403` |

---

## 4. Deuda de seguridad detectada (pendiente en `MVP-F11A`)

Al auditar el código actual se identificaron estas **brechas reales** que deben cerrarse en [`MVP-F11A`](../05-fases/MVP-F11A-endurecimiento/README.md) antes de abrir nuevos módulos a producción:

1. **Socket.io sin autenticación JWT (`backend/src/sockets/socketServer.ts`):**
   - Hoy no existe middleware `io.use(...)` validando el token en el handshake.
   - El cliente emite `socket.emit('join:company', companyId)` y `socket.emit('join:order', orderId)` y el servidor lo une sin verificar identidad ni permisos (cualquiera podría unirse a la sala de otra empresa).
2. **Sin `helmet` ni `express-rate-limit` (`backend/package.json`):**
   - Faltan cabeceras HTTP de seguridad y protección contra fuerza bruta en `/login-users`, `/refresh` y `/leads/*`.
3. **Límite JSON global de `25mb` (`backend/src/server.ts`):**
   - `express.json({ limit: '25mb' })` es innecesariamente grande para JSON; los archivos reales viajan con `multer` (`multipart/form-data`).
4. **Discrepancia menor UI vs Backend para rol `jefe`:**
   - El sidebar le muestra enlaces a *Facturación*, *Mejorar Plan* y *Cargar personal*, aunque el backend restringe pagos y creación individual/baja al `owner`.
