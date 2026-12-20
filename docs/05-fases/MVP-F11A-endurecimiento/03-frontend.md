# MVP-F11A — Guía de Implementación Frontend

---

## Archivos a revisar / modificar

1. `frontend/src/contexts/AuthContexts.tsx` (exponer o leer el `accessToken` vigente en memoria).
2. `frontend/src/contexts/SocketContext.tsx` (enviar `auth: { token }` al conectar Socket.io).

---

## Paso 1: Enviar el token JWT al crear el socket

En `frontend/src/contexts/SocketContext.tsx`, hoy la conexión se abre pasando únicamente `{ withCredentials: true }`.
Modifica la inicialización de `io(...)` para enviar el `accessToken` en el campo `auth`:

```ts
const newSocket = io(API_URL, {
  withCredentials: true,
  auth: {
    token: accessToken,
  },
  transports: ['websocket', 'polling'],
});
```

---

## Paso 2: Manejar expiración / refresco del token en `SocketContext.tsx`

1. No conectes el socket hasta que `isAuthenticated && accessToken` estén disponibles.
2. Si cambia `accessToken` (por ejemplo tras un `/gosyt/refresh`), actualiza `socket.auth = { token: accessToken }` y si estaba desconectado o en `connect_error`, llama `socket.connect()`.
3. Mantén `newSocket.emit("join:company", companyId)` solo si quieres compatibilidad temporal, sabiendo que el servidor ahora une automáticamente al usuario usando el `companyId` del JWT.
4. Si `connect_error` devuelve `"Token inválido o expirado"`, intenta refrescar la sesión silenciosamente antes de reintentar (evitando bucles infinitos limitando reintentos).
