# 📚 Seguridad en GOSYT — Aprendizaje y Panorama General

## ¿Por qué la seguridad es parte del código, no un extra?

Cada usuario de GOSYT confía en que  sus datos (empleados, pagos, órdenes) están protegidos.
Un solo error de seguridad puede:

- Exponer datos de todos los clientes de la plataforma (es SaaS multiempresa)
- Dar acceso a datos de otras empresas
- Permitir que un atacante haga pagos falsos
- Destruir la reputación del producto

---

## Las 3 Capas de Seguridad en GOSYT

```
┌─────────────────────────────────────────────────────────┐
│  Capa 1: Red y Servidor                                 │
│  HTTPS, CORS restringido, Rate Limiting, Helmet         │
├─────────────────────────────────────────────────────────┤
│  Capa 2: Aplicación (Backend)                          │
│  JWT bien configurado, validación de inputs,           │
│  bcrypt, SQL parameterizado, roles y permisos          │
├─────────────────────────────────────────────────────────┤
│  Capa 3: Cliente (Frontend)                            │
│  Dónde guardamos el token, XSS prevention,            │
│  no exponer datos sensibles en estado global          │
└─────────────────────────────────────────────────────────┘
```

---

## OWASP Top 10 — Aplicado a GOSYT

> **OWASP** (Open Web Application Security Project) publica la lista de los
> 10 ataques más comunes en aplicaciones web. Aquí están los que más aplican a GOSYT:

| # | Vulnerabilidad | Riesgo en GOSYT | Se cubre en |
|---|---------------|----------------|-------------|
| A01 | Broken Access Control | Técnico accede a órdenes de otra empresa | `01-backend-guia.md` |
| A02 | Cryptographic Failures | Token JWT nunca expira, contraseña en texto plano | `01-backend-guia.md` |
| A03 | Injection (SQL/NoSQL) | `?companyId=1 OR 1=1` en una query | `01-backend-guia.md` |
| A04 | Insecure Design | Cualquiera puede llamar a `/webhook` | `01-backend-guia.md` |
| A05 | Security Misconfiguration | CORS abierto a `*`, logs con passwords | `01-backend-guia.md` |
| A07 | Auth Failures | JWT sin expiración, passwords débiles | `01-backend-guia.md` |
| A09 | Logging Failures | No hay registro de quién accedió a qué | `04-auditoria-guia.md` |

---

## El Problema de `localStorage` — Explicado Simple

Actualmente GOSYT guarda el JWT en `localStorage`. Hay que entender el riesgo:

```
localStorage:
✅ Simple de implementar
✅ Persiste entre sesiones (el usuario no pierde sesión al cerrar pestaña)
❌ Vulnerable a XSS: si alguien inyecta código JS malicioso en tu página,
   puede hacer: localStorage.getItem('token') y robarlo

Cookie HttpOnly:
✅ El token está en una cookie que JavaScript NO puede leer
✅ Inmune a XSS
❌ Más complejo de implementar (requiere CORS configurado con credentials)
❌ Vulnerable a CSRF (necesitas token CSRF también)
```

### ¿Qué hacer en GOSYT?

> **Recomendación para el MVP → mantener localStorage con protección XSS fuerte.**
> **En Fase 9 (DevOps) → migrar a HttpOnly cookies.**

La razón: proteger contra XSS en el frontend (ver `02-frontend-guia.md`)
hace que el riesgo de localStorage sea muy bajo para un MVP.

---

## Herramientas de Seguridad a Instalar

```bash
# Backend — todas estas van en producción (NO --save-dev):
npm install helmet             # Cabeceras HTTP de seguridad
npm install express-rate-limit # Limitar peticiones por IP
npm install zod                # Validación de inputs con schema tipado
# (alternativa a zod: express-validator)

# Frontend — ya incluido en React:
# DOMPurify para sanitizar HTML (solo si usas dangerouslySetInnerHTML):
npm install dompurify
npm install --save-dev @types/dompurify
```

---

## Concepto Clave: Defensa en Profundidad

No confiar en UNA sola medida de seguridad. Cada capa protege si la anterior falla:

```
Request del cliente
    ↓ Rate limiting (bloquea bots y fuerza bruta)
    ↓ CORS (bloquea orígenes no autorizados)
    ↓ Helmet (cabeceras de seguridad)
    ↓ AuthenticateToken (verifica JWT)
    ↓ VerifyRole (verifica permisos)
    ↓ Validación Zod (verifica que los datos son correctos)
    ↓ Sequelize parameterizado (previene SQL injection)
    ↓ lógica de negocio (companyId del token, no del body)
```

Si el atacante pasa una capa, hay 7 más que lo detienen.
