# 03 — Stripe CLI y Troubleshooting Común

## 1. Probar webhooks de Stripe en local

> [!IMPORTANT]
> La ruta real montada en `backend/src/routes/payment.routes.ts` es **`/gosyt/payments/webhook`** (en plural: `payments`), protegida con `express.raw({ type: 'application/json' })` para verificar la firma de Stripe.

### Opción A: Con Stripe CLI instalado localmente
```bash
# 1. Autenticarte una sola vez
stripe login

# 2. Reenviar webhooks hacia tu backend local (deja la terminal abierta)
stripe listen --all-snapshot --forward-to localhost:4000/gosyt/payments/webhook
```
Copia el `whsec_...` que imprime la consola y ponlo en `backend/.env` como `STRIPE_WEBHOOK_SECRET=whsec_...`.

Para disparar un evento de prueba manualmente:
```bash
stripe trigger checkout.session.completed
```

### Opción B: Con Stripe CLI usando Docker
```bash
docker run --rm -it -v ~/.config/stripe:/root/.config/stripe stripe/stripe-cli listen --forward-to host.docker.internal:4000/gosyt/payments/webhook
```

### Producción (Stripe Dashboard)
En **Developers → Webhooks → Add endpoint**:
- URL: `https://<tu-dominio-backend>/gosyt/payments/webhook`
- Evento principal escuchado por `payment.service.ts`: `checkout.session.completed`.

---

## 2. Errores comunes y cómo solucionarlos

| Síntoma / Error | Causa probable | Solución |
|---|---|---|
| `connect ECONNREFUSED 127.0.0.1:5432` | `POSTGRES_HOST` apunta a `localhost:5432`, pero Docker dev expone `15432` (o corre en La Torre) | Revisa `POSTGRES_HOST` y `POSTGRES_PORT` en `backend/.env` y verifica que `postgres` esté levantado (`docker ps`) |
| `dbPostgres.ts` ignora `POSTGRES_HOST` | `DATABASE_URL` tiene algún valor en `backend/.env` | Comenta o vacía `DATABASE_URL` si quieres usar las variables `POSTGRES_*` individuales |
| `connect ECONNREFUSED ...:27017` | `MONGO_URI` apunta a un host apagado o falta la variable | Verifica `MONGO_URI` en `backend/.env` o el contenedor `mongo` |
| `Input/output error` con `node_modules` en Docker (Windows/WSL) | Corrupción o bloqueo de volumen anónimo de `node_modules` | Revisa [`.agents/skills/docker-troubleshooting/SKILL.md`](../../.agents/skills/docker-troubleshooting/SKILL.md) o recrea el volumen con `docker compose -f docker-compose.dev.yml down` + `up --build` |
| Chat o pestaña no aparecen en el Modal de Orden | El feature flag `VITE_FEATURE_*` está en `false` | Actívalo en `frontend/.env` (`VITE_FEATURE_CHAT=true`) y reinicia Vite (o reconstruye la imagen en prod) |
| Error `403` en ruta válida siendo `jefe` o `owner` | La suscripción de la empresa venció (`checkSubscription` la marcó `expired`) | Extiende la fecha en BD en desarrollo o simula un pago con Stripe; revisa `subscriptions.expires_at` |
| El técnico no puede marcar `completada` una orden | La orden tiene `liderId` asignado y ese técnico no es el líder | Es comportamiento esperado (`MVP-F5`): solo el líder, `jefe` u `owner` pueden completar la orden |
