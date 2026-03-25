# practica-fase4b — Métodos de Pago Adicionales (TODO de Fase 4)

## ¿Qué vamos a construir?

Stripe ya está implementado para pagos con tarjeta (USD/internacional).
Esta fase agrega los métodos de pago para el mercado latinoamericano:

| Pasarela | Mercado | Qué permite |
|----------|---------|-------------|
| **MercadoPago** | Colombia, LATAM | Tarjetas + Nequi + Efecty en COP |
| **PSE** (via PayU) | Colombia | Transferencia bancaria directa |
| **PayPal** | Internacional | Cuenta PayPal en USD |

---

## 🧱 Arquitectura: Una Pasarela = Un Servicio Separado

Cada pasarela tiene su propio Service + Repository + Webhook.
**NO mezcles la lógica de Stripe con MercadoPago en el mismo archivo.**

```
MercadoPagoController
    ↓
MercadoPagoService ─────────────────────→  API de MercadoPago
    ↓                                      (SDK oficial)
MercadoPagoRepository
    ↓
PaymentModel (mismo que Stripe, agrega campo 'gateway')

PayPalController
    ↓
PayPalService ──────────────────────────→  PayPal REST API
    ↓
PaymentRepository (reutiliza el mismo)
```

---

## 🛠️ Herramientas e Instalaciones

### MercadoPago

```bash
cd backend
npm install mercadopago
```

```typescript
// Documentación oficial: https://www.mercadopago.com.co/developers/es/docs/sdks-library/server-side/nodejs

import { MercadoPagoConfig, Preference } from 'mercadopago';

const client = new MercadoPagoConfig({
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN!
});
```

### Variables de entorno que necesitas

```env
# backend/.env
MERCADOPAGO_ACCESS_TOKEN=APP_USR-...      # Obtenido en developers.mercadopago.com
MERCADOPAGO_WEBHOOK_SECRET=...            # Para validar webhooks

PAYPAL_CLIENT_ID=...                      # Obtenido en developer.paypal.com
PAYPAL_CLIENT_SECRET=...
PAYPAL_MODE=sandbox                       # Cambiar a 'live' en producción

PAYU_API_KEY=...                          # Para PSE - obtenido en developers.payU.com
PAYU_MERCHANT_ID=...
```

---

## 📁 Estructura de Archivos Nuevos

```
backend/src/
├── services/
│   ├── mercadopago.service.ts     ← Se crea en esta fase
│   └── paypal.service.ts          ← Se crea en esta fase
├── controllers/
│   ├── mercadopago.controller.ts
│   └── paypal.controller.ts
├── routes/
│   ├── mercadopago.routes.ts
│   └── paypal.routes.ts
└── repositories/
    └── payment.repository.pg.ts   ← Modificar: agregar campo 'gateway'
```

### Cambio en el modelo de pagos existente

```typescript
// En PaymentPg (o donde esté definido):
// TODO: Agregar campo 'gateway' para distinguir la pasarela usada:
// @AllowNull(false)
// @Column(DataType.ENUM('stripe', 'mercadopago', 'paypal', 'payu'))
// gateway: string
```

---

## Servicio: `mercadopago.service.ts`

### 📄 `backend/src/services/mercadopago.service.ts`

```typescript
import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';
// TODO: Importar subscriptionRepository, paymentRepository

const client = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN! });

class MercadoPagoService {

    // TODO: Método createPreference(companyId, planId, userId): Promise<{ initPoint: string }>
    // Pasos:
    //   1. Buscar el plan por planId
    //   2. Crear una Preference de MercadoPago:
    //      new Preference(client).create({
    //          body: {
    //              items: [{ title: plan.name, unit_price: plan.priceCop, quantity: 1 }],
    //              back_urls: {
    //                  success: `${FRONTEND_URL}/payment/success?gateway=mp`,
    //                  failure: `${FRONTEND_URL}/payment/cancel`,
    //              },
    //              auto_return: 'approved',
    //              metadata: { companyId, planId, userId }
    //          }
    //      })
    //   3. Retornar preference.init_point (URL donde el usuario paga)

    // TODO: Método handleWebhook(body: any, signature: string): Promise<void>
    // MercadoPago envía webhooks cuando el pago es aprobado
    // Pasos:
    //   1. Validar la firma del webhook (x-signature header)
    //   2. Si el pago fue aprobado (status: 'approved'):
    //      a. Extraer metadata.companyId, planId, userId
    //      b. Actualizar suscripción (igual que en Stripe)
    //      c. Guardar en PaymentPg con gateway: 'mercadopago'
}

const mercadoPagoService = new MercadoPagoService();
export default mercadoPagoService;
```

---

## Rutas: MercadoPago

### 📄 `backend/src/routes/mercadopago.routes.ts`

```typescript
// TODO: Rutas:
// POST /gosyt/mercadopago/create-preference  → Auth + Subscription → createPreference
// POST /gosyt/mercadopago/webhook            → SIN Auth (MercadoPago no usa JWT)
//                                             → Solo validar x-signature
//
// ¡IMPORTANTE! El webhook de MercadoPago requiere body RAW (igual que Stripe):
// En Express, asegúrate de que esta ruta usa express.raw() antes de express.json()
// router.post('/webhook', express.raw({ type: 'application/json' }), controller.handleWebhook)
```

---

## Servicio: `paypal.service.ts`

### 📄 `backend/src/services/paypal.service.ts`

```typescript
// PayPal usa su propia librería o el SDK REST
// Alternativa más simple: usar el SDK oficial @paypal/paypal-server-sdk
// npm install @paypal/paypal-server-sdk

// TODO: Método createOrder(planId, companyId, userId): Promise<{ approveUrl: string }>
// Crea una "Order" de PayPal y retorna la URL de aprobación
// El usuario es redirigido a esa URL para autenticar con su cuenta PayPal

// TODO: Método captureOrder(paypalOrderId, companyId, planId): Promise<void>
// Cuando el usuario aprueba en PayPal, lo redirige a success?token=X
// Capturamos el pago con este método y actualizamos la suscripción
// (PayPal es diferente a Stripe: el pago no se completa hasta que capturas la order)
```

---

## Frontend: Botones de Pago

### 📄 `frontend/src/pages/payment/UpgradePlanPage.tsx`

```tsx
// TODO: Agregar botones para cada pasarela además del botón de Stripe existente:

// <PaymentButton gateway="stripe"       onClick={handleStripe}>     💳 Pagar con tarjeta (USD)
// <PaymentButton gateway="mercadopago"  onClick={handleMercadoPago"> 💚 Pagar con MercadoPago (COP)
// <PaymentButton gateway="paypal"       onClick={handlePayPal}>      🔵 Pagar con PayPal (USD)

// TODO: Cada botón llama a su propia función:
// handleMercadoPago → POST /mercadopago/create-preference → window.location.href = initPoint
// handlePayPal      → POST /paypal/create-order           → window.location.href = approveUrl
// handleStripe      → ya existe
```

---

## Tests para Esta Fase

### 📄 `backend/src/__tests__/unit/mercadopago.service.test.ts`

```typescript
// TODO: Mock del SDK de MercadoPago (jest.mock('mercadopago'))
// Test 1 — createPreference retorna initPoint con la URL
// Test 2 — handleWebhook actualiza suscripción cuando payment.status === 'approved'
// Test 3 — handleWebhook ignora eventos con status !== 'approved'
// Test 4 — handleWebhook lanza error si la firma es inválida
```

### 📄 `backend/src/__tests__/integration/mercadopago.routes.test.ts`

```typescript
// Test 1 — POST /mercadopago/create-preference sin token → 401
// Test 2 — POST /mercadopago/create-preference con planId inválido → 404
// Test 3 — POST /mercadopago/create-preference válido → 200 con initPoint
// Test 4 — POST /mercadopago/webhook con firma inválida → 400
// Test 5 — POST /mercadopago/webhook aprobado → suscripción actualizada en BD
```

---

## Checklist de Implementación

- [ ] `npm install mercadopago @paypal/paypal-server-sdk` en backend
- [ ] Agregar campo `gateway` al modelo de pagos (`PaymentPg`)
- [ ] Crear `mercadopago.service.ts` + controller + routes
- [ ] Crear `paypal.service.ts` + controller + routes
- [ ] Registrar webhooks en el dashboard de MercadoPago (URL pública o ngrok)
- [ ] Registrar App en developer.paypal.com y configurar URLs de retorno
- [ ] Agregar botones en `UpgradePlanPage.tsx`
- [ ] Actualizar `PaymentSuccess.tsx` para manejar callback de MercadoPago (`?gateway=mp`)
- [ ] Escribir tests unitarios y de integración
- [ ] Probar en modo sandbox/prueba de ambas pasarelas
