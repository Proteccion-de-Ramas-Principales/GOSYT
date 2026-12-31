# 07 — Checklist de Aceptación Final para el Piloto Comercial (7 Empresas)

> **Objetivo:** Verificar de extremo a extremo que la infraestructura, la seguridad multiempresa, las migraciones, los respaldos y los flujos funcionales de GOSYT están listos antes de habilitar acceso a las 7 empresas piloto.

---

## 1. Validación previa en proveedores (manual por el propietario)

- [ ] **Cloudinary:** credenciales (`CLOUD_NAME`, `API_KEY`, `API_SECRET`) rotadas respecto a exposiciones previas; cuotas revisadas; estrategia de respaldo de binarios definida.
- [ ] **Railway (Backend):** `NODE_ENV=production`, `FRONTEND_URL=https://<dominio-vercel-exacto>` (sin barra final), `JWT_SECRET` y `JWT_REFRESH_SECRET` distintos y `>= 32` chars, Pre-deploy con `migrate:prod:safe` (o respaldo previo verificado) y Healthcheck en `/gosyt/health`.
- [ ] **Vercel (Frontend):** `VITE_API_URL` apuntando al backend HTTPS productivo y `VITE_FEATURE_*` confirmados antes del build.
- [ ] **PostgreSQL & MongoDB Atlas:** `SequelizeMeta` con `0001_baseline` aplicado, Network Access restringido a Railway/runner autorizado, y respaldos externos configurados (14d diarios / 4 semanales).
- [ ] **Stripe & Resend:** claves `live` configuradas, webhook apuntando a `POST /gosyt/payments/webhook` y dominio remitente verificado (SPF/DKIM/DMARC).

---

## 2. Pruebas de aceptación E2E sobre entorno productivo / staging real

| ID | Flujo a verificar | Criterio de aceptación | Estado |
|---|---|---|---|
| **UAT-01** | Salud y arranque (`GET /gosyt/health`) | Responde `200` con `postgres: "up"` y `mongo: "up"` | ⏳ |
| **UAT-02** | Registro / aprobación de Lead | Solicitud, verificación de código, corrección (si aplica) y aprobación SuperAdmin crean empresa y owner | ⏳ |
| **UAT-03** | Autenticación cross-origin (Vercel ↔ Railway) | Login entrega `accessToken` + cookie `refreshToken` (`HttpOnly`, `Secure`, `SameSite=None`, `Path=/gosyt/refresh`); `/refresh` renueva y `/logout` limpia la cookie | ⏳ |
| **UAT-04** | Aislamiento multiempresa (7 empresas) | Usuarios de Empresa A no ven ni modifican órdenes, técnicos, evidencias ni chats de Empresa B (`403` / `404` controlado) | ⏳ |
| **UAT-05** | Ciclo de orden de trabajo y liderazgo | Owner/Jefe crea orden, asigna técnicos y líder; líder completa orden y técnico no líder queda restringido | ⏳ |
| **UAT-06** | Evidencias y Chat en tiempo real *(si flags activos)* | Subida de foto/acta PDF a Cloudinary y mensajería Socket.IO aislada por sala `company_<id>` / `order_<id>` | ⏳ |
| **UAT-07** | Suscripción y Webhook Stripe | Checkout redirige correctamente y webhook firma/actualiza el plan de la empresa | ⏳ |
| **UAT-08** | Respaldo externo + verificación | Ejecución de `backup-coordinated.sh` cifrado `AES-256-GCM`, `manifest.json` `verified` y subida externa íntegra | ⏳ |

---

## 3. Evidencia automatizada local verificada en `develop`

- **Backend:** compilación TypeScript (`tsc`) y suite Jest completa (`33` suites, incluyendo `envValidation`, `cors`, `startupCheck`, `lock`, `baseline`, `backupAlert`, `backupManifest`, `externalBackupUpload`, `cloudinaryBackupSync`, `restoreGuard` y seguridad HTTP/WS).
- **Frontend:** `pnpm lint`, `pnpm build` y `pnpm test -- --run`.
- **Simulacro A3.3.3:** respaldo cifrado y restauración aislada validada en `torreserver` con `postgres:16` + `mongo:4.4.29` (`a36401e0`).
