# MVP-F12 — Checklist de Cierre

---

## 1. Validación técnica obligatoria

- [ ] `cd backend && pnpm build && pnpm test` — todos los tests pasan.
- [ ] `cd frontend && pnpm lint && pnpm build && pnpm test -- --run` — sin errores.
- [ ] Prueba manual en entorno dev con una **empresa de prueba creada vía lead** (que tenga al menos 2 usuarios, 1 orden con técnicos y mensajes de chat):
  - [ ] Verificar métricas MRR y detalle de empresa.
  - [ ] Extender demo +15 días y validar que un usuario de esa empresa puede entrar.
  - [ ] Suspender empresa y validar que `login-users` rechaza al usuario.
  - [ ] Ejecutar destrucción en cascada y comprobar en Postgres (`companies`, `users`, `work_orders`, `subscriptions`, `notifications`) y en Mongo (`chatmessages`) que **0 registros** de esa empresa sobrevivieron.
- [ ] Verificar vista en 360/390 px y 1280 px.

---

## 2. Commits sugeridos (en español)

1. `feat(superadmin): agrega listado y detalle multiempresa con metricas mrr`
2. `feat(superadmin): incorpora asignacion manual de planes y suspension de empresas`
3. `feat(superadmin): implementa destruccion en cascada en postgres, mongo y cloudinary`
4. `test(superadmin): agrega pruebas unitarias y de interfaz para panel multiempresa`

---

## 3. Actualizar al terminar

- Marcar `MVP-F12` como ✅ en [`docs/03-roadmap/ROADMAP.md`](../../03-roadmap/ROADMAP.md) y en [`AGENTS.md`](../../../AGENTS.md).
- Crear ficha de cierre en `docs/05-fases/completadas/MVP-F12-superadmin.md`.
