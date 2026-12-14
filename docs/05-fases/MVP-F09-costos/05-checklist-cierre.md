# MVP-F09 — Checklist de Cierre

---

## 1. Validación técnica obligatoria

- [ ] `cd backend && pnpm build && pnpm test` — todos los tests pasan.
- [ ] `cd frontend && pnpm lint && pnpm build && pnpm test -- --run` — sin errores.
- [ ] Prueba manual con `VITE_FEATURE_EXPENSES=true`:
  - [ ] Registrar una cotización y un gasto como `owner` (adjuntando PDF/foto de prueba).
  - [ ] Registrar un gasto como `tecnico` → verificar que nace `pendiente` → aprobarlo o rechazarlo como `jefe`/`owner` y ver el recálculo del resumen.
  - [ ] Eliminar gasto con comprobante y verificar en Cloudinary que el archivo se destruyó.
- [ ] Verificar diseño responsive en móvil (360/390 px) y escritorio (1280 px).
- [ ] Verificar actualización de la cascada en `MVP-F12` para incluir `ExpensePg` y `comprobantePublicId`.

---

## 2. Commits sugeridos

1. `feat(costos): crea modelo expenses en decimal y resumen financiero en backend`
2. `feat(costos): agrega endpoints de gastos, cotizaciones y aprobacion`
3. `feat(costos): implementa coststab con resumen cop y comprobantes en frontend`
4. `test(costos): agrega pruebas unitarias de calculo y permisos`

---

## 3. Actualizar al terminar

- Marcar `MVP-F09` como ✅ en [`docs/03-roadmap/ROADMAP.md`](../../03-roadmap/ROADMAP.md), [`AGENTS.md`](../../../AGENTS.md) y `ESTADO_PROYECTO.md`.
