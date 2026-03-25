# 03 — Seguridad de Estado y Auditoría (Fases 1-9)

## A. Manejo Seguro del Estado Global (React Context)

### ¿Qué hay en el estado global de GOSYT ahora?

```typescript
// AuthContexts.tsx — estado global actual:
const [user, setUser] = useState<IUser | null>(null);
const [subscription, setSubscription] = useState<ISubscription | null>(null);
const [company, setCompany] = useState<ICompany | null>(null);
```

### Reglas de Seguridad para el Contexto

```typescript
// REGLA 1: Nunca poner datos sensibles en el contexto
// ❌ MAL: { ...user, passwordHash: '...' }
// ✅ BIEN: { id, nombre, email, role, companyId }

// TODO: Verificar que refreshProfile() solo guarda lo que necesita:
const refreshProfile = async () => {
    const res = await api.get('/me');
    const { passwordHash, ...safeUser } = res.data.user;  // ← excluir passwordHash
    setUser(safeUser);
};

// REGLA 2: Limpiar el contexto al hacer logout
// TODO: En logout():
setUser(null);
setSubscription(null);
setCompany(null);
clearSession();  // también limpia localStorage

// REGLA 3: No exponer el contexto a componentes que no lo necesitan
// Solo envolver con <AuthProvider> a los componentes que necesitan acceso
```

---

## B. Prevención de Memory Leaks con Datos Sensibles

```typescript
// Un "memory leak" en seguridad es cuando datos sensibles quedan en memoria
// más tiempo del necesario.

// TODO: En hooks que cargan datos sensibles, limpiar en el cleanup:
useEffect(() => {
    let isMounted = true;
    
    fetchOrders().then(data => {
        if (isMounted) setOrders(data);
    });
    
    return () => {
        isMounted = false;
        // TODO: Si tienes datos ultra-sensibles en estado local, limpiarlos:
        // setOrders([]);  ← al desmontar el componente
    };
}, []);

// Más importante: no guardar en estado cosas que no necesitas mostrar:
// ❌ const [paymentMethod, setPaymentMethod] = useState(creditCardNumber);
// ✅ Stripe maneja el número de tarjeta, tú solo recibes el paymentMethodId
```

---

## C. Socket.io — Seguridad en Tiempo Real

```typescript
// TODO: Verificar la autenticación en el handshake de Socket.io:

// En socketServer.ts, agregar middleware de auth:
io.use((socket, next) => {
    // TODO: Extraer el token del handshake:
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('No autorizado'));
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!);
        socket.data.user = decoded;   // disponible en todos los eventos
        next();
    } catch (err) {
        next(new Error('Token inválido'));
    }
});

// Frontend: enviar el token al conectar:
// const socket = io(SOCKET_URL, {
//     auth: { token: localStorage.getItem('token') }
// });

// REGLA: Al recibir eventos, verificar que companyId del socket.data.user
// coincide con el companyId del recurso solicitado:
socket.on('order:join', (orderId) => {
    // TODO: Verificar que la orden pertenece a la empresa del usuario:
    // const order = await workOrderRepository.findById(orderId);
    // if (order.companyId !== socket.data.user.companyId) return;
    socket.join(`order_${orderId}`);
});
```

---

## D. Auditoría y Trazabilidad (Fase 8-9)

> Necesitas saber QUÉ cambió, QUIÉN lo cambió y CUÁNDO.
> Esto es requerido en cualquier sistema de gestión empresarial serio.

### Modelo de Auditoría en MongoDB

```typescript
// TODO: Crear backend/src/models/mongo/AuditLog.ts
// Usar MongoDB porque los logs crecen mucho y no tienen relaciones complejas

interface IAuditLog {
    action: string;           // 'order.created', 'user.deleted', 'subscription.updated'
    entityType: string;       // 'WorkOrder', 'User', 'Subscription'
    entityId: number;         // ID del recurso afectado
    userId: number;           // Quién hizo la acción
    companyId: number;         // Empresa afectada
    oldValue?: object;        // Estado anterior (solo para updates)
    newValue?: object;        // Estado nuevo
    ip: string;               // IP del request
    createdAt: Date;
}
```

### Middleware de Auditoría

```typescript
// TODO: Crear backend/src/middlewares/audit.ts
// Uso: agregar como middleware en rutas críticas:
// router.delete('/users/:id', AuthenticateToken, audit('user.deleted'), userController.delete)

export const audit = (action: string) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        // Guardar referencia a res.json original
        const originalJson = res.json.bind(res);
        
        res.json = (data) => {
            // Solo auditar si fue una respuesta exitosa (2xx)
            if (res.statusCode >= 200 && res.statusCode < 300) {
                AuditLogModel.create({
                    action,
                    entityType: action.split('.')[0],
                    entityId: req.params.id,
                    userId: req.user?.id,
                    companyId: req.user?.companyId,
                    ip: req.ip,
                    createdAt: new Date()
                }).catch(console.error);  // no bloquear la respuesta
            }
            return originalJson(data);
        };
        
        next();
    };
};
```

---

## E. Checklist de Variables de Entorno — Auditoría Completa

```env
# TODO: Verificar que TODAS estas variables están en .env y en .gitignore:

# ── Base de datos ──────────────────────────────
DATABASE_URL=postgresql://...
MONGODB_URI=mongodb://...

# ── Autenticación ──────────────────────────────
JWT_SECRET=<32+ caracteres random>
# Generar: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# ── Pagos ──────────────────────────────────────
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
MERCADOPAGO_ACCESS_TOKEN=APP_USR-...
PAYPAL_CLIENT_SECRET=...

# ── Servicios externos ─────────────────────────
CLOUDINARY_SECRET=...
OPENAI_API_KEY=sk-proj-...
RESEND_API_KEY=re_...

# ── Frontend URLs (NO son secretos, pero controlan CORS) ──
FRONTEND_URL=https://app.gosyt.com

# ── NUNCA deben estar en el código fuente ──────
# Si ANY de estas variables está hardcodeada en un archivo .ts → riesgo crítico
```

---

## F. Resumen: Checklist de Seguridad de Estado

### Estado Global (React Context)
- [ ] `refreshProfile()` excluye `passwordHash` del estado
- [ ] `logout()` limpia el contexto (null) + localStorage
- [ ] No hay datos de tarjeta de crédito en ningún estado

### Socket.io
- [ ] Middleware de auth en el handshake de Socket.io
- [ ] Al hacer `order:join` → verificar que la orden pertenece a la empresa del token
- [ ] Al emitir eventos → solo emitir a `company_${companyId}` del token

### Auditoría (Fase 8-9)
- [ ] Crear `AuditLog.ts` en MongoDB
- [ ] Crear middleware `audit(action)`
- [ ] Aplicar en: delete usuario, cambio de estado de orden, cambio de suscripción, login fallido

### Variables de Entorno
- [ ] Todas las variables secretas están en `.env`
- [ ] `.env` está en `.gitignore`
- [ ] Revisar el historial de git: `git log --all --full-history -- .env` (si apareció → riesgo)
- [ ] En producción: usar variables de entorno del servidor, nunca subir `.env`

---

## G. Test de Seguridad — Lo Mínimo

```typescript
// TODO: Agregar estos tests de seguridad a los tests de integración existentes:

// 1. Cross-company isolation (el más importante):
it('Technician from company A cannot access orders from company B', async () => {
    const tokenA = generateTechnicianToken(companyId: 1);
    const orderFromCompanyB = await createOrder({ companyId: 2 });
    
    const res = await request(app)
        .get(`/gosyt/orders/${orderFromCompanyB.id}`)
        .set('Authorization', `Bearer ${tokenA}`);
    
    expect(res.status).toBe(403);  // o 404 — no debe revelar que existe
});

// 2. Rate limiting en login:
it('Returns 429 after 10 failed login attempts', async () => {
    for (let i = 0; i < 10; i++) {
        await request(app).post('/gosyt/login').send({ email: 'x', password: 'wrong' });
    }
    const res = await request(app).post('/gosyt/login').send({ email: 'x', password: 'wrong' });
    expect(res.status).toBe(429);
});

// 3. JWT expirado:
it('Returns 401 with expired token', async () => {
    const expiredToken = generateExpiredToken();  // helper de testTokens.ts
    const res = await request(app)
        .get('/gosyt/me')
        .set('Authorization', `Bearer ${expiredToken}`);
    expect(res.status).toBe(401);
});
```
