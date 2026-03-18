---
name: stripe-cli-guide
description: Guía de comandos para levantar y probar Webhooks de Stripe localmente.
---

# 💳 Stripe CLI - Guía de Pruebas Locales

Para probar los pagos y suscripciones de Stripe en desarrollo (Localhost), necesitas el **Stripe CLI** activo. Esto crea un túnel seguro entre los servidores de Stripe y tu contenedor backend local.

## 1. Autenticar Stripe CLI

Si es la primera vez que lo usas en la máquina, abre una terminal y ejecuta:

```bash
stripe login
```

_(Esto abrirá el navegador para que autorices tu cuenta de Stripe)_.

## 2. Iniciar el Túnel (Escuchar Webhooks)

Tu backend de GOSYT está configurado para escuchar eventos de Stripe en la ruta `/gosyt/payment/webhook`.
Abre una terminal dedicada (que debe quedarse abierta) y ejecuta:

```bash
stripe listen --forward-to localhost:4000/gosyt/payments/webhook
```

> **IMPORTANTE**: Al ejecutar este comando, la consola de Stripe te devolverá un **Webhook Secret** (empieza con `whsec_...`). Debes copiar ese código y pegarlo en tu archivo `.env` del backend bajo la variable `STRIPE_WEBHOOK_SECRET`. Si no lo haces, el backend rechazará los eventos por seguridad.

## 3. Simular Eventos (Gatillar el Webhook)

Para probar tu código sin tener que ir a la interfaz de Stripe a cada rato, puedes simular pagos exitosos abriendo **otra** terminal y ejecutando:

**Simular un pago de checkout exitoso:**

```bash
stripe trigger checkout.session.completed
```

**Simular que una suscripción fue creada:**

```bash
stripe trigger customer.subscription.created
```

**Simular fallo en el pago:**

```bash
stripe trigger invoice.payment_failed
```

Con esto, verás en la consola de tu backend de GOSYT cómo llegan los `console.log` del webhook interceptando los pagos.
