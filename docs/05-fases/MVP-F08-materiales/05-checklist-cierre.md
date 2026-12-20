# MVP-F08 — Checklist de Cierre

---

## 1. Validación técnica obligatoria

- [ ] `cd backend && pnpm build && pnpm test` — todos los tests pasan.
- [ ] `cd frontend && pnpm lint && pnpm build && pnpm test -- --run` — sin errores.
- [ ] Prueba manual completa en dos sesiones (`owner`/`jefe` y `tecnico`) con `VITE_FEATURE_MATERIALS=true`:
  - [ ] Solicitar → Aprobar (ajustando una cantidad) → Despachar → Recibir con diferencia y observación.
  - [ ] Probar flujo de rechazo con motivo.
- [ ] Verificar responsive en móvil (360/390 px) y escritorio (1280 px).
- [ ] Verificar actualización del listado de tablas en la cascada de `MVP-F12`.

---

## 2. Commits sugeridos

1. `feat(materiales): crea modelos, repositorio y maquina de estados en backend`
2. `feat(materiales): expone endpoints de solicitud, aprobacion, despacho y recepcion`
3. `feat(materiales): implementa tab de materiales y conciliacion en frontend`
4. `test(materiales): agrega pruebas unitarias de transiciones y ui`

---

## 3. Actualizar al terminar

- Marcar `MVP-F08` como ✅ en [`docs/03-roadmap/ROADMAP.md`](../../03-roadmap/ROADMAP.md), [`AGENTS.md`](../../../AGENTS.md) y `ESTADO_PROYECTO.md`.
