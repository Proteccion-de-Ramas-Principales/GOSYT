# MVP-F11 — Matriz de Pruebas Integrales (E2E + Regresión)

---

## 1. Suite automatizada completa

1. Backend: `cd backend && pnpm build && pnpm test:coverage`
2. Frontend: `cd frontend && pnpm lint && pnpm build && pnpm test -- --run`
3. Auditoría de dependencias: `pnpm audit --audit-level=high`

---

## 2. Guion E2E manual completo (basado en `docs/07-uat-y-capacitacion/contexto_uat.md`)

| Flujo | Qué valida | Estado |
|---|---|---|
| `E2E-01` | Lead solicita demo → OTP → SuperAdmin aprueba → Magic Link → Owner activa empresa | [ ] |
| `E2E-02` | Login → recarga `F5` (refresh HttpOnly) → logout → bloqueo ruta privada | [ ] |
| `E2E-03` | Owner sube personal individual + Excel respetando tope del plan + baja lógica | [ ] |
| `E2E-04` | Orden de trabajo + líder + regla cierre exclusivo líder + SLA + notificaciones | [ ] |
| `E2E-05` | Chat en tiempo real + typing + doble check + toast interactivo (`VITE_FEATURE_CHAT=true`) | [ ] |
| `E2E-06` | Subida múltiple de fotos/PDF + galería + borrado por permisos (`MVP-F07`) | [ ] |
| `E2E-07` | Solicitud → aprobación → despacho → recepción conciliada de materiales (`MVP-F08`) | [ ] |
| `E2E-08` | Cotización + gasto técnico pendiente → aprobación jefe + resumen COP (`MVP-F09`) | [ ] |
| `E2E-09` | Entrada/salida técnica + prevención doble entrada + horas (`MVP-F10`) | [ ] |
| `E2E-10` | SuperAdmin asigna plan manual + suspende empresa + destrucción en cascada (`MVP-F12`) | [ ] |
| `E2E-11` | Stripe Checkout + webhook `/gosyt/payments/webhook` + cambio de plan (`UAT-11`/`12`) | [ ] |
| `E2E-12` | Seguridad: Socket sin JWT rechazado, aislamiento entre 2 empresas activas (`MVP-F11A`) | [ ] |
