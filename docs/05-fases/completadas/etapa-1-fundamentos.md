# Etapa 1 — Fundamentos SaaS (Histórica)

> **Estado:** ✅ Completada · **Cubre:** antiguas Fases 1 a 6 del proyecto

---

## 1. Qué se construyó

1. **Onboarding y Leads (`lead` + `superAdmin`):** solicitud de demo, código OTP de 6 dígitos por Resend (15 min), aprobación manual por `superadmin`, Magic Link (60 min) y creación transaccional de `CompanyPg` + `UserPg` (`owner`) + `SubscriptionPg` (`demo` 20 días).
2. **Autenticación (`auth`):** JWT de acceso (15 min en memoria) + `refreshToken` (7 días en cookie `HttpOnly`), renovación automática en `request.ts`, validación de usuario/empresa activos y `checkSubscription`.
3. **Planes y Pagos Stripe (`payment` + `subscription`):** planes `demo`, `basic`, `intermediate`, `advanced` sembrados en `plans.seed.ts`, Checkout Sessions, historial y webhook `/gosyt/payments/webhook` con `express.raw`.
4. **Personal (`user` + `bulkUpload`):** registro individual (`Gosyt@123`), carga masiva Excel/CSV (`12345678`) respetando `plan.maxUsers`, edición de perfil con avatar en Cloudinary (`users`) y baja lógica (`isActive = false`).
5. **Órdenes Base (`workOrder`):** CRUD base multiempresa, numeración `ORD-YYYY-XXXX` y eventos iniciales en Socket.io.

---

## 2. Archivos principales

- Backend: `routes/{lead,auth,subscription,payment,user,workOrder,superAdmin}.routes.ts`, `middlewares/{authMiddleware,checkSubscription}.ts`, `seeds/{plans,demo}.seed.ts`, `services/email.service.ts`.
- Frontend: `features/{lead,auth,subscriptions,employees,profile,dashboard-superAdmin,work-orders}/`, `contexts/AuthContexts.tsx`, `services/http/request.ts`.

---

## 3. Pendientes conocidos heredados

- `ViewEmployees` tiene el input `"Buscar personal:"` solo visual (sin filtro conectado; se alinea en `MVP-F11`).
- El Sidebar muestra *Facturación* y *Mejorar Plan* a `jefe` aunque el backend restringe pagos al `owner` (ver `contexto_uat.md`).
- `SuperAdmin` solo tiene la parte de leads; la gestión de empresas viene en `MVP-F12`.
