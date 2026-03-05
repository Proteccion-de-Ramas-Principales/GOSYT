---
name: security-auth
description: Reglas de seguridad, autenticación JWT y manejo de roles en GOSYT. Aplica esta skill al modificar middlewares, rutas protegidas o lógica de login/registro.
---

# Seguridad y Autenticación — GOSYT

## Middleware Chain Obligatorio

Todas las rutas protegidas de negocio **DEBEN** respetar este orden exacto:

```
AuthenticateToken  →  checkSubscription  →  VerifyRole(...)  →  Controller
```

**¿Por qué este orden?**

1. `AuthenticateToken` decodifica el JWT y adjunta `req.user` (con `companyId`, `role`, etc.)
2. `checkSubscription` necesita el `companyId` de `req.user` → **DEBE ir después de `AuthenticateToken`**
3. `VerifyRole` autoriza el rol del usuario → **DEBE ir después de ambos**
4. El Controller nunca debe ejecutarse si algún middleware falla

### Excepción: El endpoint `/subscription/status`

Este endpoint **NO lleva `checkSubscription`** porque un usuario con suscripción expirada necesita poder consultar su estado para saber cómo renovar.

```ts
subscriptionRoutes.get("/status", AuthenticateToken, controller.getStatus);
```

## Roles del Sistema

| Rol        | Permisos                                  |
| ---------- | ----------------------------------------- |
| `owner`    | Administrador total de su empresa         |
| `jefe`     | Gestión de órdenes y técnicos             |
| `empleado` | Visualizar y actualizar órdenes asignadas |

## JWT

- El token se firma con `JWT_SECRET` de las variables de entorno.
- El payload incluye: `id`, `companyId`, `role`.
- El middleware `AuthenticateToken` adjunta el payload decodificado a `req.user`.
- **NUNCA** devolver contraseñas hasheadas en la respuesta de un endpoint.

## Contraseñas

- Siempre hashear con `bcryptjs` usando un `saltRounds` de **10** como mínimo.
- En ningún `SELECT` de Sequelize incluir el campo `password` en los `attributes` de la respuesta al cliente.

## Errores HTTP Estándar

Usar siempre las funciones de `utils/httpError.ts`:

```ts
throw Unauthorized("Token inválido");
throw Forbidden("Sin permisos para esta acción");
throw NotFound("Recurso no encontrado");
throw BadRequest("Datos de entrada inválidos");
```
