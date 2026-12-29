# 04 — Backups, Cifrado y Recuperación Segura (GOSYT)

> **Alcance:** Procedimiento operativo para proteger PostgreSQL, MongoDB y las referencias a Cloudinary antes y durante el piloto de empresas reales.  
> **Regla de oro:** Ningún respaldo se considera validado hasta comprobar su restauración e integridad en un entorno aislado.

---

## 1. Mapa de persistencia y consistencia

| Motor / Servicio | Contenido crítico | Referencias cruzadas |
|---|---|---|
| **PostgreSQL 16** | 9 tablas (`companies`, `plans`, `users`, `subscriptions`, `payments`, `work_orders`, `work_order_technicians`, `evidences`, `notifications`) + `SequelizeMeta` | `evidences.publicId`/`url`, `users.avatarPublicId`/`avatar` |
| **MongoDB** | Colecciones activas: `messages` (chat por orden), `leads` (solicitudes/subsanación), `feedbacks`, `superadminauditlogs` | `orderId` y `companyId` apuntan a PostgreSQL; `correctionDocumentPublicId`/`url` apuntan a Cloudinary |
| **Cloudinary** | Imágenes de evidencia, actas PDF, avatares de usuarios y documentos de subsanación | Los metadatos residen en PostgreSQL y MongoDB |

### Limitación de consistencia entre PostgreSQL y MongoDB
PostgreSQL y MongoDB no comparten transacciones distribuidas. Aunque `scripts/backup/backup-coordinated.sh` ejecuta ambos respaldos de forma consecutiva en la misma ventana:
- Para minimizar desfase entre `work_orders` (PG) y `messages` (MongoDB), ejecutar los respaldos diarios en **ventana de bajo tráfico** (madrugada) o durante **ventana de mantenimiento**.
- Si cualquiera de los dos motores falla, `manifest.json` registra `overallStatus: "failed"` y `validationStatus: "partial_or_failed"`. Un respaldo parcial **nunca** debe usarse como recuperación completa.

---

## 2. Seguridad y cifrado autenticado (`AES-256-GCM`)

- **Algoritmo:** `AES-256-GCM` autenticado (`GOSYT_GCM_V1`), con derivación de clave `scrypt` (`N=16384`, `r=8`, `p=1`, 32 bytes), `salt` aleatorio de 16 bytes e `iv` aleatorio de 12 bytes por archivo, más `AuthTag` de 16 bytes.
- **Política obligatoria:** Cuando `NODE_ENV=production` o `STORAGE_TARGET=external`, `BACKUP_ENCRYPTION_KEY` (mínimo 16 caracteres) es **obligatoria**. No existe fallback silencioso a texto plano.
- **Manejo de secretos:** `BACKUP_ENCRYPTION_KEY`, `DATABASE_URL` y `MONGO_URI` se leen exclusivamente desde variables de entorno; nunca se pasan por argumentos CLI ni se registran en `manifest.json` ni en logs.
- **Permisos y Git:** Cada respaldo se crea en `backups/<backupId>/` con permisos `0700`/`0600` (sellado a `0500`/`0400` al finalizar) y está excluido en `.gitignore`.

---

## 3. Respaldo previo a migraciones (`migrate:prod:up`)

Antes de ejecutar cualquier migración sobre producción (`pnpm migrate:prod:up`), es obligatorio generar y verificar un respaldo de PostgreSQL:

```bash
cd backend && pnpm build
STORAGE_TARGET=external NODE_ENV=production ./scripts/backup/backup-pre-migrate.sh
```

> **Distinción importante:** `backup-pre-migrate.sh` valida que el archivo existe, su estructura es legible (`pg_restore --list`), su checksum SHA-256 coincide y el `manifest.json` es válido. Si falla cualquier paso, detiene el despliegue con código distinto de `0`. La validación de **restauración completa** se realiza periódicamente en un entorno aislado.

---

## 4. Estrategia para Cloudinary (4 dimensiones)

1. **Copia de archivos originales:** Debe verificarse y habilitarse *Auto-backup* en el plan de Cloudinary (o una sincronización externa autorizada). Sin copia de binarios, borrar un recurso es irreversible.
2. **Conservación de metadatos:** `publicId`, `url` y `fileName` quedan respaldados dentro de PostgreSQL y MongoDB.
3. **Recuperación de eliminados:** Si `deleteEvidence` o `destroyCompany` eliminaron recursos en Cloudinary, restaurar solo la BD dejará referencias rotas (`404`) salvo que se restaure también desde el backup de Cloudinary.
4. **Verificación post-restauración:** `restore-isolated.sh` ejecuta solicitudes HTTP `HEAD` de solo lectura sobre una muestra de URLs restauradas para medir accesibilidad real sin modificar recursos.

---

## 5. Procedimiento de restauración protegida (entorno aislado)

`scripts/backup/restore-isolated.sh` impide restaurar sobre `production`, `staging`, hosts gestionados (`railway.app`, `rlwy.net`, `mongodb.net`, etc.) o bases no vacías.

```bash
# 1. Preparar contenedores/bases vacías aisladas (ej. 127.0.0.1:55432 y 127.0.0.1:27018)
# 2. Exportar credenciales temporales y clave de descifrado en el entorno
export TARGET_ENV=isolated
export DATABASE_URL="postgresql://test_user:test_pass@127.0.0.1:55432/gosyt_restore_isolated"
export MONGO_URI="mongodb://127.0.0.1:27018/gosyt_restore_isolated"
export BACKUP_ENCRYPTION_KEY="<clave-de-respaldo>"

# 3. Ejecutar restauración confirmando exactamente el nombre de la BD destino
./scripts/backup/restore-isolated.sh ./backups/<backupId> gosyt_restore_isolated
```

### Checklist post-restauración
- [ ] `manifest.json` reportó `overallStatus: "success"` y checksums SHA-256 válidos.
- [ ] `SequelizeMeta` contiene `0001_baseline` (y migraciones posteriores aplicadas) sin pendientes.
- [ ] `0` registros huérfanos entre `companies`, `users`, `work_orders` y `evidences`.
- [ ] Colecciones MongoDB (`messages`, `leads`, `feedbacks`, `superadminauditlogs`) restauradas.
- [ ] Muestreo HTTP `HEAD` de URLs Cloudinary sin errores inesperados.
