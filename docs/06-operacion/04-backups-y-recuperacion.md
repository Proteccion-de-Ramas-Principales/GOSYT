# 04 — Backups Externos, Cifrado y Recuperación Segura (GOSYT)

> **Alcance:** Runbook operativo oficial para respaldar PostgreSQL, MongoDB y activos de Cloudinary antes y durante el piloto comercial de 7 empresas.  
> **Regla de oro:** Ningún respaldo se considera validado hasta comprobar su restauración e integridad en un entorno aislado.

---

## 1. Estado real de implementación y pendientes en proveedores

> [!IMPORTANT]
> Documentar una arquitectura o script **no** significa que ya esté ejecutándose en producción. La siguiente tabla separa lo implementado en el repositorio de lo pendiente en los paneles de proveedores:

| Capacidad | Implementado en código | Verificado en simulacro aislado | Pendiente en producción / proveedores |
|---|---|---|---|
| **Backup coordinado PG + Mongo (`backup-coordinated.sh`)** | ✅ (`6ed24487`, `37475ea2`) | ✅ (`drill-a333.sh` en `a36401e0`) | Programación diaria (cron / workflow externo) con credenciales reales |
| **Backup pre-migración (`backup-pre-migrate.sh`)** | ✅ (`6ed24487`, `37475ea2`) | ✅ (6 escenarios Bash) | Integración en Pre-deploy de Railway (**A4.3**) |
| **Restauración aislada (`restore-isolated.sh` + `restoreGuard.ts`)** | ✅ (`a933a3ec`, `a36401e0`) | ✅ (PostgreSQL 16 + MongoDB 4.4.29) | — *(nunca ejecutar sobre producción)* |
| **Alertas de respaldo fallido (`backupAlert.ts`)** | ✅ (`697bf057`) | ✅ (6 pruebas unitarias con mocks) | Invocación automática desde `scripts/backup/*.sh` y `BACKUP_ALERT_EMAIL` en producción |
| **Subida y verificación externa (`externalBackupUpload.ts` + `upload-external.sh`)** | ✅ (`d245b09e`) | ✅ (13 pruebas con adaptador simulado) | Crear bucket S3-compatible (R2/B2/S3) y conectar adaptador CLI real (`rclone` / `aws`) |
| **Sincronización incremental Cloudinary (`cloudinaryBackupSync.ts`)** | ✅ (`ddef8efa`) | ✅ (5 pruebas con HTTP local `node:http`) | Conectar lectura de inventario desde PG/Mongo y ejecución periódica contra Cloudinary real |
| **Snapshots gestionados en Railway / Atlas / Cloudinary** | N/A | N/A | Verificar planes activos, retención nativa y *Auto-backup* en cada panel |

---

## 2. Arquitectura completa de respaldo

```text
[PostgreSQL 16 (Railway)] ──► backup-coordinated.sh (pg_dump -Fc + pg_restore --list) ──┐
                                                                                          ├──► AES-256-GCM (GOSYT_GCM_V1) + SHA-256 + manifest.json
[MongoDB (Atlas)]         ──► backup-coordinated.sh (mongodump --archive --gzip)      ──┘
                                                                                                  │
                                                                                                  ▼
[Cloudinary (evidences/users/leads)] ──► cloudinaryBackupSync.ts (GET solo lectura + SHA-256) ──► externalBackupUpload.ts ──► [Bucket Externo S3-compatible]
                                                                                                  │
                                                                                                  ▼ (si falla cualquier paso)
                                                                                          backupAlert.ts (Resend, logs/cuerpo sanitizados)
```

### Limitación de consistencia distribuida (PG vs. MongoDB)
PostgreSQL y MongoDB no comparten transacciones distribuidas. Para minimizar desfase entre `work_orders` (PostgreSQL) y `messages` (MongoDB), los respaldos diarios deben ejecutarse en **ventana de bajo tráfico** (02:00 UTC). Si cualquiera de los dos motores falla, `manifest.json` marca `overallStatus: "failed"` y `validationStatus: "partial_or_failed"`, impidiendo publicar el respaldo como completo.

---

## 3. Almacenamiento externo y custodia de credenciales

### Variables de entorno requeridas (solo nombres, nunca valores en Git)
- **Motores:** `DATABASE_URL`, `MONGO_URI` (o credenciales Atlas en entorno del runner)
- **Cifrado:** `BACKUP_ENCRYPTION_KEY` (mínimo 16 caracteres; obligatoria cuando `NODE_ENV=production` o `STORAGE_TARGET=external`, sin fallback a texto plano)
- **Destino externo:** `STORAGE_TARGET=external`, `BACKUP_REMOTE_BUCKET`, `BACKUP_REMOTE_PREFIX` (`daily` / `weekly`)
- **Alertas:** `RESEND_API_KEY`, `EMAIL_FROM`, `BACKUP_ALERT_EMAIL` (o `ADMIN_EMAIL` como alternativa)

### Reglas de custodia
1. `BACKUP_ENCRYPTION_KEY` debe custodiarse en un gestor de secretos **separado** del bucket externo (quien acceda al bucket no debe tener la clave de descifrado).
2. Ninguna credencial se pasa por argumentos de línea de comandos (`argv`); se leen desde `process.env`.
3. `backups/`, `*.dump`, `*.dump.enc`, `*.archive.gz`, `*.archive.gz.enc`, `*.enc` y `manifest.json` están excluidos en `.gitignore`.

---

## 4. Programación y ejecución recomendada

| Tarea | Frecuencia recomendada | Comando / Módulo |
|---|---|---|
| **Respaldo diario coordinado** | Diario `02:00 UTC` | `STORAGE_TARGET=external NODE_ENV=production ./scripts/backup/backup-coordinated.sh` |
| **Subida externa verificada** | Inmediata tras `backup-coordinated.sh` | `externalBackupUpload.ts` / `upload-external.sh` (prefijo `daily/` o `weekly/` los domingos) |
| **Respaldo pre-migración** | Obligatorio antes de `migrate:prod:up` | `STORAGE_TARGET=external NODE_ENV=production ./scripts/backup/backup-pre-migrate.sh` |
| **Sincronización incremental Cloudinary** | Diario (con límite `maxAssetsPerRun` y `delayMs`) | `cloudinaryBackupSync.ts` (solo lectura HTTP `GET` + protección SSRF) |
| **Simulacro de restauración aislada** | Mensual | `./scripts/backup/drill-a333.sh` (o `restore-isolated.sh` sobre copia cifrada real en contenedor temporal) |

> **Distinción pre-migración:** `backup-pre-migrate.sh` valida dump `-Fc`, `pg_restore --list`, SHA-256 y `manifest.json` cifrado antes de permitir `migrate:prod:up`. Si falla, detiene el despliegue con código `!= 0`.

---

## 5. Verificación de integridad y cifrado

- **Formato cifrado:** `AES-256-GCM` autenticado con cabecera identificable `GOSYT_GCM_V1` (12B), `salt` aleatorio (16B), `iv` aleatorio (12B), `scrypt` (`N=16384`, `r=8`, `p=1`, 32B) y `AuthTag` (16B).
- **Checksums:** Se verifica `sizeBytes` y **SHA-256 real** antes de subir y después de subir al bucket externo. **Nunca** se usa `ETag` como sustituto de SHA-256.
- **Orden estricto de publicación:** Los artefactos (`postgres.dump.enc`, `mongo.archive.gz.enc`) se suben y verifican primero; `manifest.json` se publica **únicamente al final**.
- **Inmutabilidad:** Si existe un respaldo completo o parcial previo para el mismo `backupId`, la subida aborta sin sobrescribir ni borrar objetos previos.
- **Cloudinary:** Cada activo se guarda versionado (`<publicId>__v<version>`), preservando versiones anteriores (`superseded`) y conservando activos eliminados en el origen (`missing_in_origin`) sin borrarlos jamás del almacenamiento secundario.

---

## 6. Política de retención y eliminación segura

| Tipo de respaldo | Ventana de retención | Regla de eliminación segura |
|---|---|---|
| **Diarios PG + Mongo (`daily/`)** | **14 días** | Regla de ciclo de vida en el bucket o poda posterior; **nunca** borrar copia local sin verificación SHA-256 remota exitosa |
| **Semanales PG + Mongo (`weekly/`)** | **4 semanales (28 días)** | Conservados los domingos |
| **Binarios Cloudinary (`cloudinary-mirror/`)** | **30 días** (mínimo) | *Append-only* en respaldo secundario; no eliminar cuando el usuario borra una evidencia o empresa en GOSYT |

---

## 7. Alertas ante fallos y recuperación

- `backupAlert.ts` evalúa `manifest.overallStatus === 'failed'`, `externalUploadError` y `unexpectedError`.
- Reutiliza `emailService.sendMail()` (Resend) y `sanitizeBackupErrorMessage()` (más limpieza de `BACKUP_ENCRYPTION_KEY`, `RESEND_API_KEY`, `DATABASE_URL`, `MONGO_URI`, `JWT_*` y `Bearer ***`).
- Si falla el envío de correo o falta `BACKUP_ALERT_EMAIL`/`ADMIN_EMAIL`, registra un mensaje sanitizado y **nunca** oculta el error original del respaldo.

---

## 8. Procedimiento de restauración aislada

`scripts/backup/restore-isolated.sh` y `restoreGuard.ts` bloquean `NODE_ENV=production/staging`, hosts gestionados (`railway.app`, `rlwy.net`, `mongodb.net`, etc.), nombres productivos y bases no vacías:

```bash
export TARGET_ENV=isolated
export DATABASE_URL="postgresql://test_user:test_pass@127.0.0.1:55434/gosyt_restore_isolated"
export MONGO_URI="mongodb://127.0.0.1:27020/gosyt_restore_isolated"
export BACKUP_ENCRYPTION_KEY="<clave-custodiada>"

./scripts/backup/restore-isolated.sh ./backups/<backupId> gosyt_restore_isolated
```

### Checklist obligatorio de recuperación válida
- [ ] `manifest.json` reportó `overallStatus: "success"`, `validationStatus: "verified"` y SHA-256 válidos.
- [ ] `SequelizeMeta` contiene `0001_baseline` (y migraciones posteriores) con `verifyMigrationsOnStartup()` en `pending: []`.
- [ ] `0` registros huérfanos en `users`, `work_orders` y `evidences`.
- [ ] Colecciones MongoDB restauradas con conteo verificado (`--nsInclude` / `--nsFrom` / `--nsTo`).
- [ ] Muestreo HTTP `HEAD` de solo lectura sobre URLs de Cloudinary sin fallos inesperados.

---

## 9. Simulacros periódicos, responsabilidades y pendientes por proveedor

### Responsabilidades operativas
- **Responsable de infraestructura / líder técnico:** custodiar `BACKUP_ENCRYPTION_KEY` separada del bucket, revisar alertas de fallo el mismo día, y ejecutar el simulacro mensual (`drill-a333.sh`).
- **Evidencia del último simulacro completo (`A3.3.3`):** ejecutado sobre `postgres:16` + `mongo:4.4.29` en contenedores temporales aislados (`a36401e0`), restaurando 7 empresas piloto ficticias (`companies=7`, `users=14`, `work_orders=7`, `evidences=7`, `messages=7`, `leads=1`, `audit=1`, `SequelizeMeta=1`) y `5/5` verificaciones `HEAD` simuladas.

### Pendientes específicos por proveedor (antes del piloto comercial)
- **Railway (PostgreSQL):** confirmar plan contratado, snapshots nativos disponibles y configurar paso de pre-migración (`backup-pre-migrate.sh` → `migrate:prod:up`) en **A4.3**.
- **MongoDB Atlas:** confirmar tier del cluster (`M0` no incluye Continuous Backup), usuario con permisos mínimos de lectura para `mongodump` y Network Access para el runner de respaldo.
- **Cloudinary:** confirmar rotación de credenciales (pendiente desde A1), cuotas del plan y si *Auto-backup* está disponible; programar ejecución incremental de `cloudinaryBackupSync.ts`.
- **Bucket externo S3-compatible:** provisionar bucket dedicado (ej. Cloudflare R2 / Backblaze B2) con reglas de retención (14d/28d/30d) y credenciales sin permiso de borrado para el usuario de subida diaria.
