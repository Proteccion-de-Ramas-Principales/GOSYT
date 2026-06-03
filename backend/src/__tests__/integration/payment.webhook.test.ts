import request from 'supertest';
import express from 'express';
import paymentController from '../../controllers/payment.controller';

// ─── Setup temporal de Express para probar la ruta ───
const app = express();
// El webhook necesita el body crudo (raw)
app.post(
  '/gosyt/payments/webhook',
  express.raw({ type: 'application/json' }),
  paymentController.webhook
);

describe('Payment Webhook Integration Test', () => {
  beforeEach(() => {
    // Si tenemos alguna variable de entorno que necesitamos mockear:
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
    process.env.STRIPE_SECRET_KEY = 'sk_test_mocked';
  });

  it('debe retornar 400 si falta el Stripe-Signature header', async () => {
    const payload = {
        id: 'evt_test_webhook',
        type: 'checkout.session.completed'
    };

    // Act
    const response = await request(app)
      .post('/gosyt/payments/webhook')
      .send(payload) // sin header
      .set('Content-Type', 'application/json');

    // Assert
    expect(response.status).toBe(400);
    expect(response.text).toContain('webhook invalido');
  });

});
