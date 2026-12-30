#!/usr/bin/env bash
# Restauración protegida exclusivamente en entorno aislado para GOSYT (A3.3.2 Entrega 3)
# - Rechaza NODE_ENV=production/staging, hosts gestionados (Railway/Atlas) y bases no vacías.
# - Verifica manifest.json y checksums SHA-256 antes de descifrar/restaurar.
# - Limpia archivos temporales descifrados al salir (éxito o error).
# - Ejecuta validaciones de integridad PG + MongoDB y muestreo HEAD de Cloudinary.

set -euo pipefail
umask 077

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
GUARD_JS="${REPO_ROOT}/backend/dist/ops/restoreGuard.js"
CRYPTO_JS="${REPO_ROOT}/backend/dist/ops/backupCryptoCli.js"

BACKUP_DIR="${1:-}"
CONFIRM_TARGET_DB="${2:-}"
TARGET_ENV="${TARGET_ENV:-isolated}"

if [[ -z "${BACKUP_DIR}" || -z "${CONFIRM_TARGET_DB}" ]]; then
  echo "Uso: TARGET_ENV=isolated DATABASE_URL=<url_aislada> [MONGO_URI=<url_aislada>] $0 <backup_dir> <confirm_target_db>" >&2
  exit 1
fi

if [[ ! -f "${GUARD_JS}" || ! -f "${CRYPTO_JS}" ]]; then
  echo "❌ Faltan artefactos compilados en backend/dist/ops/. Ejecuta 'cd backend && pnpm build' primero." >&2
  exit 1
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "❌ DATABASE_URL destino no está definida." >&2
  exit 1
fi

# 1) Validar que el destino es estrictamente aislado y coincide con confirmación explícita
node "${GUARD_JS}" check-target "${TARGET_ENV}" "${CONFIRM_TARGET_DB}" >/dev/null

# 2) Validar manifest.json y checksums SHA-256 antes de tocar nada
MANIFEST_JSON="$(node "${GUARD_JS}" verify-manifest "${BACKUP_DIR}")"
IS_ENCRYPTED="$(node -e "console.log(JSON.parse(process.argv[1]).encrypted)" "${MANIFEST_JSON}")"
PG_ARTIFACT="$(node -e "const m=JSON.parse(process.argv[1]); console.log(m.encrypted ? m.engines.postgres.encryptedFile : m.engines.postgres.file)" "${MANIFEST_JSON}")"
HAS_MONGO="$(node -e "const m=JSON.parse(process.argv[1]); console.log(Boolean(m.engines.mongodb))" "${MANIFEST_JSON}")"
MONGO_ARTIFACT="$(node -e "const m=JSON.parse(process.argv[1]); console.log(m.engines.mongodb ? (m.encrypted ? m.engines.mongodb.encryptedFile : m.engines.mongodb.file) : '')" "${MANIFEST_JSON}")"

if [[ "${IS_ENCRYPTED}" == "true" && -z "${BACKUP_ENCRYPTION_KEY:-}" ]]; then
  echo "❌ El respaldo está cifrado. Define BACKUP_ENCRYPTION_KEY en el entorno." >&2
  exit 1
fi

# 3) Verificar que las bases destino están vacías (nunca sobrescribir)
PG_TABLE_COUNT="$(psql "${DATABASE_URL}" -Atc "SELECT COUNT(*)::int FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null || echo "-1")"
if [[ "${PG_TABLE_COUNT}" == "-1" ]]; then
  echo "❌ No se pudo consultar el estado de PostgreSQL destino." >&2
  exit 1
fi

MONGO_COLL_COUNT="0"
if [[ "${HAS_MONGO}" == "true" ]]; then
  if [[ -z "${MONGO_URI:-}" ]]; then
    echo "❌ El respaldo incluye MongoDB pero MONGO_URI destino no está definida." >&2
    exit 1
  fi
  MONGO_COLL_COUNT="$(mongosh "${MONGO_URI}" --quiet --eval "db.getCollectionNames().length" 2>/dev/null || echo "-1")"
  if [[ "${MONGO_COLL_COUNT}" == "-1" ]]; then
    echo "❌ No se pudo consultar el estado de MongoDB destino." >&2
    exit 1
  fi
fi

node "${GUARD_JS}" check-empty "${PG_TABLE_COUNT}" "${MONGO_COLL_COUNT}" >/dev/null

# 4) Directorio temporal seguro para descifrado (siempre limpiado al salir)
WORK_TMP="$(mktemp -d)"
cleanup_restore() {
  rm -rf "${WORK_TMP}"
}
trap cleanup_restore EXIT

PG_RESTORE_INPUT="${BACKUP_DIR}/${PG_ARTIFACT}"
if [[ "${IS_ENCRYPTED}" == "true" ]]; then
  PG_RESTORE_INPUT="${WORK_TMP}/postgres.dump"
  node "${CRYPTO_JS}" decrypt "${BACKUP_DIR}/${PG_ARTIFACT}" "${PG_RESTORE_INPUT}" >/dev/null
fi

# 5) Restaurar PostgreSQL
echo "🔄 Restaurando PostgreSQL en entorno aislado (${CONFIRM_TARGET_DB})..."
pg_restore --no-owner --no-acl -d "${DATABASE_URL}" "${PG_RESTORE_INPUT}"

# 6) Restaurar MongoDB si aplica (remapeando namespace si el nombre de BD origen y destino difieren)
if [[ "${HAS_MONGO}" == "true" ]]; then
  MONGO_RESTORE_INPUT="${BACKUP_DIR}/${MONGO_ARTIFACT}"
  if [[ "${IS_ENCRYPTED}" == "true" ]]; then
    MONGO_RESTORE_INPUT="${WORK_TMP}/mongo.archive.gz"
    node "${CRYPTO_JS}" decrypt "${BACKUP_DIR}/${MONGO_ARTIFACT}" "${MONGO_RESTORE_INPUT}" >/dev/null
  fi
  MONGO_SRC_DB="$(node -e "const m=JSON.parse(process.argv[1]); console.log((m.engines.mongodb && m.engines.mongodb.dbName) || '')" "${MANIFEST_JSON}")"
  MONGO_DST_DB="$(node -e "try{console.log(new URL(process.env.MONGO_URI).pathname.replace(/^\/+/, '').split('/')[0]||'')}catch{console.log('')}")"
  MONGO_BASE_URI="$(node -e "try{const u=new URL(process.env.MONGO_URI); u.pathname='/'; console.log(u.toString())}catch{console.log(process.env.MONGO_URI)}")"
  echo "🔄 Restaurando MongoDB en entorno aislado (${MONGO_DST_DB})..."
  if [[ -n "${MONGO_SRC_DB}" && -n "${MONGO_DST_DB}" ]]; then
    mongorestore --uri="${MONGO_BASE_URI}" --nsInclude="${MONGO_SRC_DB}.*" --nsFrom="${MONGO_SRC_DB}.*" --nsTo="${MONGO_DST_DB}.*" --archive="${MONGO_RESTORE_INPUT}" --gzip
  else
    mongorestore --uri="${MONGO_URI}" --archive="${MONGO_RESTORE_INPUT}" --gzip
  fi
  MONGO_AFTER_COLLS="$(mongosh "${MONGO_URI}" --quiet --eval "db.getCollectionNames().length" 2>/dev/null || echo "0")"
  if [[ "${MONGO_AFTER_COLLS}" -lt 1 ]]; then
    echo "❌ Validación fallida: MongoDB destino (${MONGO_DST_DB}) quedó sin colecciones tras restaurar." >&2
    exit 1
  fi
fi

# 7) Validación de integridad post-restauración (SequelizeMeta + relaciones)
SEQ_META_COUNT="$(psql "${DATABASE_URL}" -Atc "SELECT COUNT(*)::int FROM \"SequelizeMeta\";" 2>/dev/null || echo "0")"
ORPHAN_USERS="$(psql "${DATABASE_URL}" -Atc "SELECT COUNT(*)::int FROM users u LEFT JOIN companies c ON c.id = u.\"companyId\" WHERE u.\"companyId\" IS NOT NULL AND c.id IS NULL;" 2>/dev/null || echo "0")"
ORPHAN_ORDERS="$(psql "${DATABASE_URL}" -Atc "SELECT COUNT(*)::int FROM work_orders o LEFT JOIN companies c ON c.id = o.company_id WHERE c.id IS NULL;" 2>/dev/null || echo "0")"
ORPHAN_EVIDENCES="$(psql "${DATABASE_URL}" -Atc "SELECT COUNT(*)::int FROM evidences e LEFT JOIN work_orders o ON o.id = e.\"workOrderId\" WHERE o.id IS NULL;" 2>/dev/null || echo "0")"

if [[ "${SEQ_META_COUNT}" -lt 1 ]]; then
  echo "❌ Validación fallida: SequelizeMeta está vacía tras la restauración." >&2
  exit 1
fi
if [[ "${ORPHAN_USERS}" -gt 0 || "${ORPHAN_ORDERS}" -gt 0 || "${ORPHAN_EVIDENCES}" -gt 0 ]]; then
  echo "❌ Validación fallida: registros huérfanos detectados (users=${ORPHAN_USERS}, orders=${ORPHAN_ORDERS}, evidences=${ORPHAN_EVIDENCES})." >&2
  exit 1
fi

# 8) Muestreo de solo lectura de URLs Cloudinary presentes en evidences/users
SAMPLE_URLS="$(psql "${DATABASE_URL}" -Atc "SELECT url FROM evidences WHERE url IS NOT NULL LIMIT 5;" 2>/dev/null || true)"
if [[ -n "${SAMPLE_URLS}" ]]; then
  # shellcheck disable=SC2086
  node "${GUARD_JS}" check-cloudinary ${SAMPLE_URLS}
fi

echo "✅ Restauración aislada verificada correctamente (${CONFIRM_TARGET_DB}, SequelizeMeta=${SEQ_META_COUNT})."
