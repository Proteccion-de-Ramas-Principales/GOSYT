# MVP-F11 — Checklist de Release Final a `main`

---

## 1. Verificación antes de fusionar a `main`

- [ ] Todos los tests Backend y Frontend pasan en local y en GitHub Actions (`develop`).
- [ ] Todos los ítems `E2E-01` a `E2E-12` ejecutados y aprobados.
- [ ] Auditoría responsive verificada en `360`, `390`, `768`, `1024`, `1280`, `1440` px.
- [ ] Cero archivos temporales/legacy pendientes y `backend/.env.example` limpio.
- [ ] `docker compose up -d --build` probado de extremo a extremo.
- [ ] Variables de entorno de producción verificadas en servidor / Railway / Vercel (sin secretos de prueba `sk_test_` en producción real).
- [ ] Backup previo de PostgreSQL y MongoDB antes de desplegar `main`.

---

## 2. Commits sugeridos

1. `chore(limpieza): elimina rutas legacy, modelos mongo sin uso y temporales`
2. `fix(ui): alinea menu de jefe y filtro de busqueda en empleados`
3. `feat(notificaciones): programa limpieza periodica de notificaciones antiguas`
4. `docs(release): certifica validacion integral y actualiza estado mvp`

---

## 3. Cierre

- Abrir Pull Request `develop` → `main` con resumen de todas las entregas (`MVP-F0` a `MVP-F12`).
- Marcar `MVP-F11` (y `MVP-F2` si se completó su verificación visual) como ✅ en [`docs/03-roadmap/ROADMAP.md`](../../03-roadmap/ROADMAP.md) y [`AGENTS.md`](../../../AGENTS.md).
