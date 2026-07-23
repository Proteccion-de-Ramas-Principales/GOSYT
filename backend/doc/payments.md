# 💳 Documentación de Pagos con Stripe (Fase 4)

Este documento describe la integración de Stripe Checkout y Webhooks en GOSYT.

## 🔄 Flujo del Proceso

1. **Frontend**: Solicita sesión a `POST /gosyt/payments/create-checkout-session`.
2. **Backend (Service)**: Crea la sesión en Stripe con `metadata` (`companyId`, `planId`) y registra un [Payment](cci:2://file:///c:/Users/Yaorj/Documents/clonedummyjson/GOSYT/backend/src/models/pg/Payment.pg.ts:20:0-67:1) en estado `pending`.
3. **Stripe**: Redirige al usuario a su pasarela segura.
4. **Webhook**: Cuando el pago es exitoso, Stripe llama a `POST /gosyt/payments/webhook`.
5. **Post-Pago**: El servicio valida la firma, busca el pago por `sessionId`, lo marca como `completed` y activa la suscripción de la empresa.

## 🔐 Seguridad y Validaciones

- **Verificación de Firma**: Se usa `STRIPE_WEBHOOK_SECRET` para asegurar que las peticiones vengan solo de Stripe.
- **Raw Body**: El endpoint de webhook usa `express.raw()` para recibir el cuerpo sin procesar (obligatorio para Stripe).
- **Guards**: Se implementaron validaciones contra valores nulos para evitar errores de tipo `NaN` en PostgreSQL si los metadatos faltan.

## 🛠️ Comandos de Prueba (Stripe CLI)

Para probar localmente sin tarjetas reales:

1. `stripe listen --forward-to localhost:4000/gosyt/webhook`
2. `stripe trigger checkout.session.completed`
