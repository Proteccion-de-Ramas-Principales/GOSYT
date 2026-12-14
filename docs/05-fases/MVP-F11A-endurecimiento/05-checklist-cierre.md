# MVP-F11A — Checklist de Cierre

---

## 1. Verificación técnica obligatoria

- [ ] `cd backend && pnpm build && pnpm test` — todos los tests pasan, incluido `payment.webhook.test.ts` y `security.hardening.test.ts`.
- [ ] `cd frontend && pnpm lint && pnpm build && pnpm test -- --run` — sin errores.
- [ ] Prueba manual en dos sesiones (Empresa A y Empresa B): crear una orden en Empresa A y confirmar que Empresa B **no** recibe el evento en Network/WS.
- [ ] Prueba manual de login y chat en vivo (`VITE_FEATURE_CHAT=true`) verificando que el socket conecta enviando el token y `typing` sigue funcionando.
- [ ] Verificar que `superadmin` sigue recibiendo `client:verified` en `/dashboard/superadmin`.

---

## 2. Commits sugeridos (en español, archivo por archivo)

1. `fix(socket): exige jwt en handshake y aisla salas por empresa y orden`
2. `feat(seguridad): agrega helmet, rate limit y reduce limite json en backend`
3. `test(seguridad): cubre autenticacion websocket y rate limiting`

---

## 3. Actualizar al terminar

- Marcar `MVP-F11A` como ✅ en [`docs/03-roadmap/ROADMAP.md`](../../03-roadmap/ROADMAP.md) y en [`AGENTS.md`](../../../AGENTS.md).
- Mover el resumen a una ficha en `docs/05-fases/completadas/MVP-F11A-endurecimiento.md`.
