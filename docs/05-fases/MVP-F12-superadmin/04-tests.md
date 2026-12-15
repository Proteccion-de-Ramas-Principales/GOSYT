# MVP-F12 — Casos de Prueba Obligatorios

---

## 1. Backend (Jest)

Crear `backend/src/__tests__/services/superAdminCompany.service.test.ts` y ampliar tests de integración de rutas:

| ID | Caso | Resultado esperado |
|---|---|---|
| `SA-01` | Usuario con rol `owner` o `jefe` intenta llamar `/gosyt/superadmin/companies` | `403 Forbidden` |
| `SA-02` | `superadmin` lista empresas con filtros y obtiene métricas MRR | Solo suma `priceMonthly` de suscripciones `active` (no `trial` ni `expired`) |
| `SA-03` | Asignación manual de plan `intermediate` con `extendDays: 30` | Actualiza `planId`, `status = 'active'` y `expiresAt` |
| `SA-04` | Intento de suspender o destruir la propia empresa del `superadmin` | `400 BadRequest` |
| `SA-05` | `DELETE /companies/:id` sin coincidencia exacta en `confirmName` | `400 BadRequest`, no borra nada |
| `SA-06` | `DELETE /companies/:id` con `confirmName` exacto | Ejecuta transacción PG en orden correcto (hijos → padres), hace commit, luego limpia Mongo (`ChatMessage`) y Cloudinary (`publicId`) |
| `SA-07` | Falla un `destroy` dentro de la transacción PostgreSQL | Hace `rollback`, **no** llama a `ChatMessage.deleteMany` ni a `deleteImage` |
| `SA-08` | Commit PG exitoso pero falla MongoDB | Devuelve respuesta con advertencia (`warnings`), sin ocultar el fallo en logs |

---

## 2. Frontend (Vitest + Testing Library)

| ID | Caso | Resultado esperado |
|---|---|---|
| `FE-SA-01` | Renderizar `AdminMainPage` cambiando entre pestaña Leads y Empresas | Muestra KPIs y tabla/tarjetas sin errores |
| `FE-SA-02` | `DestroyCompanyModal` con nombre incorrecto vs exacto | Botón deshabilitado hasta escribir `companyName` exacto; al confirmar llama mutación con `{ id, confirmName }` |
| `FE-SA-03` | Formulario de plan manual en `CompanyDetailModal` | Permite seleccionar plan y días, llama a la mutación e invalida `superAdminKeys` |
