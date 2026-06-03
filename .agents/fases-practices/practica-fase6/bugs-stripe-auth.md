# Bugs de Stripe + Auth al Recargar — Diagnóstico y Solución

## Primero: ¿Qué hiciste bien? ✅

Antes del diagnóstico, esto está muy bien implementado:

- `getAuthData` / `saveAuthData` / `clearAuthData` separados en `auth-storage.ts` — buena separación
- `refreshProfile()` llamado en `PaymentSuccess.tsx` con `useEffect` — instinto correcto
- `isAuthenticated = !!token || !!user` — doble verificación segura
- WebSocket integrado condicionalmente por rol — excelente
- Polling como fallback de WebSocket — robusto

---

## Bug 1: Recarga de página → redirige a Login

### Causa raíz

En `auth-storage.ts`, `getAuthData` exige que los 4 campos existan:

```typescript
// ❌ Si subscription es null en localStorage, retorna null
if (user && token && company && subscription) {
  return { token, user, company, subscription };
}
return null; // ← si falta subscription = usuario parece no autenticado
```

**¿Cuándo falta `subscription`?** Cuando el usuario se loguea antes de pagar (período demo) o cuando `saveAuthData` se llama sin subscription. Si `subscription` es `null` en localStorage → `getAuthData` retorna `null` → `AuthContext` no carga el token → `PrivateRoute` redirige a `/login`.

### Solución — tú la implementas

Abre `frontend/src/utils/auth-storage.ts` y cambia la condición:

```typescript
// ✅ Solo token y user son obligatorios para restaurar sesión
export const getAuthData = () => {
  const user = localStorage.getItem("user");
  const token = localStorage.getItem("token");
  const company = localStorage.getItem("company");
  const subscription = localStorage.getItem("subscription");

  // Solo necesitamos user y token para saber que hay sesión
  if (user && token) {
    return {
      token,
      user: JSON.parse(user),
      company: company ? JSON.parse(company) : null,
      subscription: subscription ? JSON.parse(subscription) : null,
    };
  }
  return null;
};
```

> **¿Por qué solo user y token?**  
> El token JWT es la prueba de identidad. Company y subscription son datos _adicionales_ que pueden recargarse. Si exiges los 4 y uno falta, el usuario parece "no autenticado" aunque su JWT sea válido.

---

## Bug 2: Stripe no redirige a `/success` después del pago

### Causa raíz

La `success_url` que se envía a Stripe cuando creas la sesión de checkout apunta a la URL incorrecta. Revisa `payment.service.postg.ts` o donde construyes la sesión:

```typescript
// ❌ Probablemente tienes algo así:
success_url: "http://localhost:4000/success"; // ← Puerto del backend!
// o
success_url: `${process.env.FRONTEND_URL}/success`; // ← Puede ser undefined en dev
```

Stripe redirige al usuario a esa URL después del pago. Si apunta al backend (puerto 4000) en vez del frontend (puerto 5173), o si la variable de entorno no está definida, el redirect falla.

### Solución — tú la implementas

**Paso 1:** Busca en el backend dónde creas la sesión de Stripe (probablemente `payment.service.postg.ts`) y localiza `success_url`:

```bash
# En terminal, busca donde se define success_url:
grep -r "success_url" backend/src/
```

mp
b ´{´n1}
**Paso 2:** Corrígela para que apunte al frontend en desarrollo:

```typescript
// En el backend — payment.service.postg.ts
const session = await stripe.checkout.sessions.create({
  // ... otros campos ...

  // ✅ URL del FRONTEND, no del backend
  success_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/success`,
  cancel_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/cancel`,
});
```

**Paso 3:** Verifica tu `.env` del backend:

```env
# backend/.env o .env.development
FRONTEND_URL=http://localhost:5173
```

**Paso 4:** Reinicia el backend después del cambio.

---

## Bug 2b: `/success` está dentro de `<PrivateRoute>` — puede bloquear

En `App.tsx`, la ruta `/success` está dentro del bloque `<PrivateRoute>`:

```tsx
<Route element={<PrivateRoute />}>
  {/* dashboard routes... */}
  <Route path="/success" element={<PaymentSuccess />} /> ← protegida
  <Route path="/cancel" element={<PaymentCancel />} /> ← protegida
</Route>
```

Stripe redirige al usuario a `/success`. En ese momento:

1. La app React carga desde cero (es un redirect externo)
2. `AuthContext` intenta restaurar sesión desde localStorage
3. Si el Bug 1 no está corregido → `getAuthData` retorna `null` → `PrivateRoute` manda a `/login`

**La cadena es:** Bug 1 causa Bug 2b.  
**Corrección:** Arregla Bug 1 primero. Si necesitas más robustez, considera mover `/success` y `/cancel` fuera de `PrivateRoute` (son páginas post-pago, no necesitan auth estricta):

```tsx
{/* Fuera de PrivateRoute — Stripe puede redirectar aquí sin auth */}
<Route path='/success' element={<PaymentSuccess />} />
<Route path='/cancel' element={<PaymentCancel />} />
```

---

## Orden de implementación

1. **Corrige Bug 1** → `auth-storage.ts` (condición `if user && token`)
2. **Verifica la `success_url`** → `payment.service.postg.ts` → debe apuntar a `:5173`
3. **Prueba**: Haz un pago de prueba, verifica que Stripe te manda a `/success`
4. **Opcional**: Mueve `/success` fuera de `PrivateRoute` si sigues con problemas

---

## Preguntas de examen

1. ¿Por qué `getAuthData` retorna `null` si falta `subscription` aunque el token sea válido?
2. ¿Cuál sería el problema de seguridad de poner `/success` COMPLETAMENTE pública (sin ninguna autenticación)?
3. Si Stripe envía el webhook al backend confirmando el pago, y `refreshProfile()` lo llama desde el frontend en `/success`, ¿puede haber una condición de carrera (race condition)? ¿Cuándo llegaría primero?
