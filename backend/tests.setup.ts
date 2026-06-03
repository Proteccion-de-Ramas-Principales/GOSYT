// tests.setup.ts
// Este archivo se ejecuta antes de CUALQUIER importación en los tests
import dotenv from 'dotenv';
dotenv.config(); // Carga el .env si existe (en local)

// Inyectamos variables falsas para GitHub Actions donde no hay .env
process.env.STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || 'sk_test_mocked_for_ci_pipeline';
process.env.STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test_mocked';
