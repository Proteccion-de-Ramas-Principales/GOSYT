# MVP-F11 — Guía de Tareas Backend y Docker Producción

---

## 1. Activar limpieza periódica de notificaciones (`cleanupOldNotifications`)

En `backend/src/services/postgreSQL/notification.service.ts` ya existe `cleanupOldNotifications(days = 7)`, pero nada lo llama.
En `backend/src/server.ts` (o módulo `jobs/notificationCleanup.ts`):
- Al iniciar Postgres y cada 24 horas (`setInterval(..., 24 * 60 * 60 * 1000)` usando `.unref()` para no bloquear el cierre en tests), ejecutar `notificationService.cleanupOldNotifications(30)` (o 7 días según política aprobada).

---

## 2. Limpieza de archivos temporales y `.env.example`

1. Eliminar `backend/src/test_*.ts` y `backend/src/uploads/tmp-*` (archivos de prueba manual).
2. Limpiar `backend/.env.example` para eliminar el marcador de conflicto (`=======`) y no dejar claves de ejemplo reales.
3. Eliminar de raíz `temp_develop_auth.tsx` y `scratch_list_issues.js` si ya no se necesitan.

---

## 3. Verificación de Docker Producción (`docker-compose.yml`)

1. Probar build completo limpio:
   ```bash
   docker compose build --no-cache
   docker compose up -d
   ```
2. Verificar que:
   - `postgres_db` pasa `pg_isready` (`healthy`).
   - `mongo_db` arranca con `mongo:4.4.29` (compatible sin AVX).
   - `backend_app` conecta a ambas BDs y ejecuta seeds idempotentes sin duplicar filas.
   - `frontend_app` sirve por Nginx (`http://localhost:80`) y los `VITE_FEATURE_*` configurados funcionan en las rutas `/dashboard/*` al recargar página (fallback SPA de Nginx `try_files`).
