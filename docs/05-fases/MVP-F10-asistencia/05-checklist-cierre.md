# MVP-F10 — Checklist de Cierre

---

## 1. Validación técnica obligatoria

- [ ] `cd backend && pnpm build && pnpm test` — todos los tests pasan.
- [ ] `cd frontend && pnpm lint && pnpm build && pnpm test -- --run` — sin errores.
- [ ] Prueba manual con `VITE_FEATURE_ATTENDANCE=true`:
  - [ ] Técnico marca entrada → verificar badge `"En obra"` → intentar segunda entrada (recibe error `409`) → marcar salida y validar duración calculada.
  - [ ] Líder de orden registra entrada de otro técnico de la misma cuadrilla.
  - [ ] Verificar que las horas mostradas coinciden con la hora de Colombia (`America/Bogota`).
- [ ] Verificar responsive en móvil (360/390 px) y escritorio (1280 px).
- [ ] Verificar actualización de la cascada en `MVP-F12` para incluir `AttendancePg`.

---

## 2. Commits sugeridos

1. `feat(asistencia): crea modelo attendances y control de jornadas en backend`
2. `feat(asistencia): agrega endpoints check-in, check-out y reporte por fechas`
3. `feat(asistencia): incorpora tab de asistencia en ordenes de trabajo`
4. `test(asistencia): agrega pruebas de doble marcacion, liderazgo y ui`

---

## 3. Actualizar al terminar

- Marcar `MVP-F10` como ✅ en [`docs/03-roadmap/ROADMAP.md`](../../03-roadmap/ROADMAP.md), [`AGENTS.md`](../../../AGENTS.md) y `ESTADO_PROYECTO.md`.
