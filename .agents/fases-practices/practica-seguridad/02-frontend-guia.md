# 02 — Seguridad Frontend: Guía y TODOs (Fases 1-9)

## A. El Problema de `localStorage` en GOSYT

### ¿Qué guardamos actualmente?

```typescript
// auth-storage.ts — lo que va a localStorage hoy:
localStorage.setItem('token', jwt);        // ← el JWT de sesión
localStorage.setItem('user', JSON.stringify(user));  // ← datos del usuario
```

### ¿Es seguro?

| Dato guardado | Riesgo | Acción |
|---------------|--------|--------|
| JWT token | Robable por XSS | Proteger contra XSS (ver sección C) |
| `user.nombre`, `user.role` | Bajo riesgo | OK para UX |
| `user.email` | Bajo riesgo | OK |
| `passwordHash` | 🚫 NUNCA guardar | Asegúrate de que el backend no lo envía |
| Número de tarjeta | 🚫 NUNCA guardar | Nunca lo manejes en el frontend |
| `STRIPE_SECRET_KEY` | 🚫 NUNCA NUNCA | Esto es solo para backend |

### TODO: Verificar qué envía el backend en el login

```typescript
// TODO: Revisar el endpoint de login — lo que va en el JWT payload Y en la respuesta:

// ❌ MALO — backend envía passwordHash al frontend:
// { id, email, role, passwordHash, companyId }

// ✅ CORRECTO — solo lo necesario:
// { id, email, role, companyId, nombre }

// TODO: En auth.services.ts, verificar que la respuesta del login
// no incluye passwordHash ni nada sensible del modelo completo de UserPg
// Usar: const { passwordHash, ...safeUser } = user.toJSON();
```

---

## B. Limpieza al hacer Logout

```typescript
// TODO: En auth-storage.ts, verificar que logout limpia TODO:
export const clearSession = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // TODO: Si agregas sessionStorage en algún momento (ej: cerrar banners):
    sessionStorage.clear();
    // TODO: Redirigir al login para que React desmonte el estado global
};

// TODO: El logout también debe invalidar el token en el backend
// (tabla de tokens revocados o simplemente usar expiración corta de 8h)
```

---

## C. Prevención de XSS (Cross-Site Scripting)

> **XSS** es cuando un atacante logra que tu app ejecute su propio JavaScript.
> Si lo logra, puede robar el token de localStorage.

### Reglas en React (ya tienes protección incorporada)

```tsx
// ✅ React escapa automáticamente las variables en JSX:
<p>{user.nombre}</p>  // Si nombre = "<script>alert('hack')</script>"
                      // React lo muestra como texto, no lo ejecuta

// ❌ PELIGROSO — deshabilita la protección de React:
<div dangerouslySetInnerHTML={{ __html: user.descripcion }} />
// TODO: NUNCA usar dangerouslySetInnerHTML con datos del usuario
// Si necesitas renderizar HTML (ej: respuestas de la IA en markdown):
// usa react-markdown → convierte markdown a JSX seguro
```

### Sanitización con DOMPurify (si algún día necesitas HTML)

```typescript
import DOMPurify from 'dompurify';

// TODO: Si en alguna fase necesitas renderizar HTML del usuario:
const safeHtml = DOMPurify.sanitize(htmlFromUser);
<div dangerouslySetInnerHTML={{ __html: safeHtml }} />
// DOMPurify elimina scripts, event handlers y URLs peligrosos
```

### Content Security Policy (CSP) — desde el backend

```typescript
// TODO: En backend/src/index.ts, configurar helmet con CSP:
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],    // solo scripts de tu dominio
            styleSrc: ["'self'", "'unsafe-inline'"],  // CSS inline de React
            imgSrc: ["'self'", "data:", "https://res.cloudinary.com"], // Cloudinary
            connectSrc: ["'self'", "https://api.openai.com"],  // fetch permitidos
        },
    },
}));
// Esto bloquea la carga de scripts externos no autorizados en el browser del usuario
```

---

## D. Variables de Entorno en el Frontend

```typescript
// TODO: Verificar que NUNCA hay secretos en el código del frontend:

// ❌ NUNCA — claves secretas en el frontend:
const STRIPE_SECRET_KEY = 'sk_live_...';   // Esto compila al bundle, es público

// ✅ Solo claves PÚBLICAS de Stripe en frontend:
const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
// 'pk_live_...' — esta clave es pública, diseñada para usarse en el cliente

// Regla: si el nombre de la variable contiene SECRET, KEY, PASSWORD → nunca en frontend
// Variables Vite que SÍ pueden ir en frontend:
// VITE_API_URL              → URL del backend
// VITE_STRIPE_PUBLIC_KEY    → clave pública de Stripe
// VITE_SOCKET_URL           → URL del servidor de WebSockets
```

---

## E. Protección de Rutas (ya implementado — verificar)

```tsx
// TODO: Verificar que PrivateRoute verifica el token en CADA renderizado:
// ❌ INCORRECTO — solo verifica que el token existe (no que sea válido):
if (localStorage.getItem('token')) return <Outlet />;

// ✅ CORRECTO — verifica que el usuario está autenticado según el contexto:
const { user, isLoading } = useAuth();
if (isLoading) return <LoadingSpinner />;
if (!user) return <Navigate to="/login" />;
return <Outlet />;

// El contexto de Auth verifica el token llamando a GET /me en el arranque
// Si el token expiró → el backend responde 401 → el contexto limpia la sesión
```

---

## F. Protección por Rol en el Frontend

> La protección de roles en el frontend es solo UX — el backend siempre es el árbitro final.

```tsx
// TODO: Crear un componente RoleGuard (o verificar que ya existe):
const RoleGuard = ({ roles, children }: { roles: string[], children: ReactNode }) => {
    const { user } = useAuth();
    if (!user || !roles.includes(user.role)) {
        return <Navigate to="/dashboard" />;  // redirige a una página sin acceso
    }
    return <>{children}</>;
};

// Uso en rutas:
// <Route path="/dashboard/analytics" element={
//     <RoleGuard roles={['owner', 'jefe']}>
//         <AnalyticsDashboard />
//     </RoleGuard>
// } />

// ⚠️ IMPORTANTE: Esto es solo para UX. Si el técnico copia la URL,
// React lo redirige. Pero el backend TAMBIÉN debe verificar el rol.
// Las dos protecciones trabajan juntas.
```

---

## G. Inputs del Usuario — Prevención en el Frontend

```typescript
// TODO: Antes de enviar inputs al backend, aplicar validación básica:
// (El backend valida con Zod, el frontend lo hace para UX rápida)

// TODO: En formularios, usar controlled components (ya deberías hacerlo):
const [email, setEmail] = useState('');
// <input value={email} onChange={e => setEmail(e.target.value)} />
// React ya escapa el valor, así que no hay XSS en el input

// TODO: Limitar la longitud de inputs en el HTML:
// <input maxLength={200} />   ← para títulos de órdenes
// <input maxLength={500} />   ← para mensajes de chat
// <textarea maxLength={2000} />   ← para descripciones
// Esto NO reemplaza la validación del backend (Zod), es solo una UX hint
```

---

## H. Renovación Automática de Token (Fase futura — documentar ahora)

```typescript
// El JWT de 8h expira mientras el usuario está trabajando.
// TODO en Fase 9: implementar refresh token:

// Flujo:
// 1. Login → backend devuelve: accessToken (8h) + refreshToken (30 días)
// 2. refreshToken se guarda en cookie HttpOnly (no en localStorage)
// 3. Cuando accessToken expira → frontend llama a POST /auth/refresh
// 4. Backend verifica refreshToken → devuelve nuevo accessToken
// 5. El usuario no nota interrupciones

// Por ahora: si el user recibe 401 → logout y redirigir a login
// TODO: En useApiExecutor.ts, interceptar 401 y llamar refreshToken antes de logout
```

---

## Checklist de Seguridad Frontend — TODOs Concretos

### Inmediatos (MVP antes de producción)
- [ ] Verificar que el backend NO envía `passwordHash` en respuestas de login/perfil
- [ ] Verificar que `clearSession()` limpia tanto localStorage como sessionStorage
- [ ] Revisar que NO hay uso de `dangerouslySetInnerHTML`
- [ ] Verificar que NO hay secretos (sk_live, API keys privadas) en variables `VITE_`
- [ ] Verificar que `PrivateRoute` usa el contexto Auth (no solo `localStorage.getItem`)
- [ ] Agregar `maxLength` en inputs de formularios críticos

### Fase 6 (Órdenes + Chat)
- [ ] Mensajes del chat: limitar `maxLength={1000}` en el input
- [ ] Evidencias: validar en frontend que el archivo sea imagen (tipo MIME)
  `if (!file.type.startsWith('image/')) return;`

### Fase 7 (IA)
- [ ] Chat IA: limitar `maxLength={500}` en el input
- [ ] Usar `react-markdown` (no `dangerouslySetInnerHTML`) para renderizar la respuesta de la IA

### Fases 8-9
- [ ] Implementar `RoleGuard` en las rutas de gamificación y analytics
- [ ] Configurar CSP en helmet para incluir los dominios de las nuevas APIs
