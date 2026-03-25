# 01 — Seguridad Backend: Guía y TODOs (Fases 1-9)

## A. Helmet — Cabeceras HTTP de Seguridad

> **¿Qué hace?** Express por defecto envía cabeceras que revelan información
> del servidor (versión de Express, etc.) y no configuran políticas de seguridad.
> Helmet agrega las cabeceras correctas automáticamente.

### 📄 `backend/src/index.ts` o `app.ts` — TODO

```typescript
import helmet from 'helmet';

// TODO: Agregar helmet como primer middleware (antes de las rutas):
app.use(helmet());

// Helmet configura automáticamente:
// - X-Content-Type-Options: nosniff       ← evita MIME sniffing
// - X-Frame-Options: DENY                 ← evita clickjacking (iframes)
// - Strict-Transport-Security             ← fuerza HTTPS
// - X-XSS-Protection                     ← XSS básico en browsers viejos
// - Content-Security-Policy              ← bloquea scripts externos no autorizados
```

---

## B. CORS — Solo orígenes autorizados

### 📄 `backend/src/index.ts` — TODO

```typescript
import cors from 'cors';

// TODO: Reemplazar el CORS abierto por uno restringido:

// ❌ MALO — acepta cualquier origen:
// app.use(cors());

// ✅ CORRECTO — solo acepta el frontend de GOSYT:
const allowedOrigins = [
    process.env.FRONTEND_URL!,                    // http://localhost:5173 en dev
    'https://app.gosyt.com',                      // dominio de producción
];

app.use(cors({
    origin: (origin, callback) => {
        // Permite requests sin origin (Postman, scripts server-side)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS: Origen no permitido: ${origin}`));
        }
    },
    credentials: true,    // Necesario si algún día migras a cookies HttpOnly
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}));

// TODO: Agregar FRONTEND_URL al .env:
// FRONTEND_URL=http://localhost:5173
```

---

## C. Rate Limiting — Prevenir fuerza bruta y abuso de API

### 📄 `backend/src/middlewares/rateLimiter.ts` — CREAR

```typescript
import rateLimit from 'express-rate-limit';

// Limitador general: 100 peticiones por IP cada 15 minutos
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,  // 15 minutos
    max: 100,
    message: { error: 'Demasiadas peticiones. Intenta en 15 minutos.' },
    standardHeaders: true,
    legacyHeaders: false,
});

// TODO: Limitador estricto para auth (previene fuerza bruta de passwords):
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,   // solo 10 intentos de login por IP cada 15 minutos
    message: { error: 'Demasiados intentos. Cuenta protegida por 15 minutos.' },
});

// TODO: Limitador para la IA (previene abuso de OpenAI):
export const aiLimiter = rateLimit({
    windowMs: 60 * 1000,   // 1 minuto
    max: 5,                // 5 preguntas por minuto por IP
    message: { error: 'Límite de preguntas alcanzado. Espera un momento.' },
});
```

### En `index.ts` / rutas

```typescript
// TODO:
app.use('/gosyt', generalLimiter);                       // todas las rutas
app.use('/gosyt/login', authLimiter);                    // solo login
app.use('/gosyt/register-owner', authLimiter);           // y registro
app.use('/gosyt/ai', aiLimiter);                         // rutas de IA
```

---

## D. Validación de Inputs con Zod

> **¿Por qué?** Si un atacante envía `{ email: null, password: [] }` tu código puede crashear.
> Zod valida el shape y los tipos del body ANTES de que llegue al servicio.

### 📄 `backend/src/validators/user.schema.ts` — CREAR

```typescript
import { z } from 'zod';

// TODO: Schema para crear usuario:
export const createUserSchema = z.object({
    nombre: z.string().min(2).max(100),
    email: z.string().email(),
    role: z.enum(['jefe', 'tecnico']),   // owner no se crea así
    telefono: z.string().optional(),
});

// TODO: Schema para login:
export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});

// TODO: Schema para crear orden:
export const createOrderSchema = z.object({
    titulo: z.string().min(3).max(200),
    descripcion: z.string().optional(),
    prioridad: z.enum(['baja', 'media', 'alta', 'urgente']).default('media'),
    tecnicoId: z.number().int().positive().optional(),
    fechaLimite: z.string().datetime().optional(),
});
```

### 📄 `backend/src/middlewares/validate.ts` — CREAR

```typescript
import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

// TODO: Middleware genérico de validación:
export const validate = (schema: ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                error: 'Datos inválidos',
                details: result.error.flatten().fieldErrors
            });
        }
        req.body = result.data;   // body limpio y tipado
        next();
    };
};

// Uso en rutas:
// router.post('/users', AuthenticateToken, validate(createUserSchema), userController.create)
```

---

## E. JWT — Configuración Segura

### 📄 `backend/src/middlewares/authMiddleware.ts` — REVISAR Y TODO

```typescript
// TODO 1: Verificar que el JWT tiene tiempo de expiración:
// jwt.sign(payload, SECRET, { expiresIn: '8h' })
// ❌ SIN expiresIn → el token vale para siempre si es robado

// TODO 2: El JWT_SECRET debe ser suficientemente largo y aleatorio:
// ❌ JWT_SECRET=gosyt123 → muy fácil de adivinar
// ✅ JWT_SECRET=a8f5f167f44f4964e6c998dee827110c8fcd4e3...  (32+ caracteres random)
// Generar con: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

// TODO 3: En el payload del JWT, NUNCA incluir datos sensibles:
// ❌ { id, email, passwordHash, creditCard }  → si alguien decodifica el JWT, lo ve todo
// ✅ { id, role, companyId }                  → solo lo necesario para autorizar

// TODO 4: Validar que el usuario aún existe al verificar el token:
// Si un usuario es eliminado, su token aún puede ser válido hasta que expire.
// En handleWebhook y rutas críticas, verificar que el userId del token existe en BD.
```

---

## F. Prevención de SQL Injection

> **Buena noticia:** Sequelize usa **queries parametrizadas** automáticamente.
> El riesgo principal es cuando construyes queries con string concatenation.

```typescript
// ❌ PELIGROSO — nunca hagas esto:
const users = await sequelize.query(`SELECT * FROM users WHERE email = '${email}'`);
// Si email = "'; DROP TABLE users; --" → desastroso

// ✅ SEGURO — Sequelize lo hace automáticamente:
const user = await UserPg.findOne({ where: { email } });
// Sequelize convierte esto a: SELECT * FROM users WHERE email = $1
// Y pasa email como parámetro separado → imposible inyectar SQL

// TODO: Revisar si hay algún uso de sequelize.query() con interpolación de string
// Si existe → reemplazar con replacements o Sequelize Model methods
```

---

## G. Contraseñas — bcrypt bien configurado

```typescript
// TODO: Verificar que el salt rounds sea suficiente:
// ❌ bcrypt.hash(password, 1)  → muy rápido de romper
// ✅ bcrypt.hash(password, 12) → 12 rounds es el estándar actual

// TODO: Nunca loguear passwords, ni en desarrollo:
// ❌ console.log('Login attempt:', { email, password })
// ✅ console.log('Login attempt:', { email })
```

---

## H. Variables de Entorno — Nunca exponer secretos

```typescript
// TODO: Verificar que estas variables NUNCA están hardcodeadas en el código:
// - JWT_SECRET
// - DB_PASSWORD
// - STRIPE_SECRET_KEY
// - OPENAI_API_KEY
// - CLOUDINARY_SECRET
// - RESEND_API_KEY

// TODO: Agregar al .gitignore (verificar que ya está):
// .env
// .env.local
// .env.production

// TODO: Para producción, usar variables de entorno del servidor (AWS, Render, etc.)
// NUNCA subir el .env a GitHub
```

---

## I. Aislamiento Multiempresa — La Regla de Oro

> Este es el riesgo más crítico en un SaaS: que una empresa vea datos de otra.

```typescript
// TODO: REGLA OBLIGATORIA en cada controller y service:
// El companyId SIEMPRE viene del token JWT, NUNCA del body o params del request

// ❌ PELIGROSO:
const orders = await workOrderRepository.findAll({ companyId: req.body.companyId });
// → Atacante puede enviar el companyId de otra empresa

// ✅ CORRECTO:
const orders = await workOrderRepository.findAll({ companyId: req.user.companyId });
// → companyId viene del JWT verificado, no lo puede falsificar el cliente

// TODO: Revisar TODOS los controllers y verificar que usan req.user.companyId
// y no req.body.companyId o req.params.companyId para filtrar datos
```

---

## Checklist de Seguridad Backend — TODOs Concretos

### Inmediatos (MVP antes de producción)
- [ ] Instalar y configurar `helmet`
- [ ] Configurar `cors` con `allowedOrigins` (no usar `*`)
- [ ] Instalar `express-rate-limit` y aplicar `authLimiter` en login/registro
- [ ] Crear `validate.ts` middleware con Zod
- [ ] Crear schemas Zod para: login, createUser, createOrder, bulkUpload
- [ ] Verificar que JWT tiene `expiresIn: '8h'`
- [ ] Verificar que `JWT_SECRET` tiene 32+ caracteres aleatorios
- [ ] Verificar que bcrypt usa 12 rounds
- [ ] Auditar todos los controllers: `companyId` siempre de `req.user`
- [ ] Verificar que `.env` está en `.gitignore`

### Fase 6 (Órdenes)
- [ ] Verificar que un técnico no puede ver/modificar órdenes de otras empresas
- [ ] Rate limit en el endpoint de subida de evidencias (multer)

### Fase 7 (IA)
- [ ] `aiLimiter`: máximo 5 preguntas/minuto por IP
- [ ] Validar que `userMessage` no supera 500 caracteres (evitar abusar de tokens de OpenAI)

### Fases 8-9 (Gamificación + DevOps)
- [ ] Agregar tests de seguridad (intentos de acceso cross-company)
- [ ] Escaneo de dependencias vulnerables: `npm audit`
- [ ] Configurar `npm audit` en el pipeline CI/CD
