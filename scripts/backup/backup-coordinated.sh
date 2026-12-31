#!/usr/bin/env bash
# Respaldo coordinado de PostgreSQL y MongoDB para GOSYT (A3.3.2)
# - No sobrescribe backups previos (usa carpeta única por timestamp).
# - Registra fallos parciales en manifest.json sin ocultar errores.
# - Cifrado autenticado AES-256-GCM obligatorio en producción o almacenamiento externo.
# - Nunca imprime credenciales ni pasa claves por argumentos.

set -uo pipefail
umask 077

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
CLI_JS="${REPO_ROOT}/backend/dist/ops/backupCryptoCli.js"

STORAGE_TARGET="${STORAGE_TARGET:-local}"
BACKUP_ROOT="${BACKUP_ROOT:-${REPO_ROOT}/backups}"
TIMESTAMP_UTC="$(date -u +%Y%m%dT%H%M%SZ)"
SHORT_ID="$(head -c 4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
BACKUP_ID="gosyt-${TIMESTAMP_UTC}-${SHORT_ID}"
BACKUP_DIR="${BACKUP_ROOT}/${BACKUP_ID}"

if [[ ! -f "${CLI_JS}" ]]; then
  echo "❌ Falta ${CLI_JS}. Ejecuta 'cd backend && pnpm build' primero." >&2
  exit 1
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "❌ DATABASE_URL no está definida en el entorno." >&2
  exit 1
fi

# Exigir política de cifrado ANTES de iniciar cualquier respaldo
POLICY_JSON="$(node "${CLI_JS}" check-policy "${STORAGE_TARGET}")" || exit 1
ENCRYPTION_REQUIRED="$(node -e "const p=JSON.parse(process.argv[1]); console.log(p.required)" "${POLICY_JSON}")"
SHOULD_ENCRYPT="false"
if [[ "${ENCRYPTION_REQUIRED}" == "true" || -n "${BACKUP_ENCRYPTION_KEY:-}" ]]; then
  SHOULD_ENCRYPT="true"
fi

if [[ -d "${BACKUP_DIR}" ]]; then
  echo "❌ El directorio destino ya existe (${BACKUP_DIR}). No se sobrescriben respaldos." >&2
  exit 1
fi
mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

PG_STATUS="failed"
MONGO_STATUS="failed"
PG_DUMP_PATH="${BACKUP_DIR}/postgres.dump"
MONGO_ARCHIVE_PATH="${BACKUP_DIR}/mongo.archive.gz"

cleanup_temps() {
  rm -f "${BACKUP_DIR}/.pg.err" "${BACKUP_DIR}/.mongo.err"
  if [[ "${SHOULD_ENCRYPT}" == "true" || "${PG_STATUS}" != "success" ]]; then
    rm -f "${PG_DUMP_PATH}"
  fi
  if [[ "${SHOULD_ENCRYPT}" == "true" || "${MONGO_STATUS}" != "success" ]]; then
    rm -f "${MONGO_ARCHIVE_PATH}"
  fi
}
trap cleanup_temps EXIT

STARTED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

# ─── 1) PostgreSQL ────────────────────────────────────────
PG_START="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
PG_STATUS="failed"
PG_VERSION=""
PG_FILE="postgres.dump"
PG_ENC_FILE=""
PG_SHA=""
PG_SIZE=""
PG_VERIFIED="false"
PG_ERROR=""
PG_DUMP_PATH="${BACKUP_DIR}/${PG_FILE}"

if PG_VERSION="$(psql "${DATABASE_URL}" -Atc "SHOW server_version;" 2>/dev/null)"; then
  if pg_dump -Fc --no-owner --no-acl -f "${PG_DUMP_PATH}" "${DATABASE_URL}" 2>"${BACKUP_DIR}/.pg.err"; then
    if pg_restore --list "${PG_DUMP_PATH}" >/dev/null 2>>"${BACKUP_DIR}/.pg.err"; then
      PG_VERIFIED="true"
      if [[ "${SHOULD_ENCRYPT}" == "true" ]]; then
        PG_ENC_FILE="${PG_FILE}.enc"
        ENC_META="$(node "${CLI_JS}" encrypt "${PG_DUMP_PATH}" "${BACKUP_DIR}/${PG_ENC_FILE}")" || PG_ERROR="Error cifrando dump PostgreSQL"
        if [[ -z "${PG_ERROR}" ]]; then
          rm -f "${PG_DUMP_PATH}"
          PG_SHA="$(node -e "console.log(JSON.parse(process.argv[1]).sha256)" "${ENC_META}")"
          PG_SIZE="$(node -e "console.log(JSON.parse(process.argv[1]).sizeBytes)" "${ENC_META}")"
          PG_STATUS="success"
        fi
      else
        PLAIN_META="$(node "${CLI_JS}" sha256 "${PG_DUMP_PATH}")"
        PG_SHA="$(node -e "console.log(JSON.parse(process.argv[1]).sha256)" "${PLAIN_META}")"
        PG_SIZE="$(node -e "console.log(JSON.parse(process.argv[1]).sizeBytes)" "${PLAIN_META}")"
        PG_STATUS="success"
      fi
    else
      PG_ERROR="pg_restore --list falló al validar la estructura del dump."
    fi
  else
    PG_ERROR="$(tr '\n' ' ' < "${BACKUP_DIR}/.pg.err" | head -c 300)"
  fi
else
  PG_ERROR="No se pudo consultar la versión o conectar a PostgreSQL."
fi
rm -f "${BACKUP_DIR}/.pg.err"
PG_END="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

# ─── 2) MongoDB ───────────────────────────────────────────
MONGO_START="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
MONGO_STATUS="failed"
MONGO_VERSION=""
MONGO_DB_NAME=""
if [[ -n "${MONGO_URI:-}" ]]; then
  MONGO_DB_NAME="$(node -e "try{console.log(new URL(process.env.MONGO_URI).pathname.replace(/^\/+/, '').split('/')[0]||'')}catch{console.log('')}")"
fi
MONGO_FILE="mongo.archive.gz"
MONGO_ENC_FILE=""
MONGO_SHA=""
MONGO_SIZE=""
MONGO_VERIFIED="false"
MONGO_ERROR=""
MONGO_ARCHIVE_PATH="${BACKUP_DIR}/${MONGO_FILE}"

if [[ -z "${MONGO_URI:-}" ]]; then
  MONGO_ERROR="MONGO_URI no está definida en el entorno."
else
  if mongodump --uri="${MONGO_URI}" --archive="${MONGO_ARCHIVE_PATH}" --gzip 2>"${BACKUP_DIR}/.mongo.err"; then
    if gzip -t "${MONGO_ARCHIVE_PATH}" 2>>"${BACKUP_DIR}/.mongo.err"; then
      MONGO_VERIFIED="true"
      MONGO_VERSION="$(mongosh "${MONGO_URI}" --quiet --eval "db.version()" 2>/dev/null || echo "desconocida")"
      if [[ "${SHOULD_ENCRYPT}" == "true" ]]; then
        MONGO_ENC_FILE="${MONGO_FILE}.enc"
        ENC_META="$(node "${CLI_JS}" encrypt "${MONGO_ARCHIVE_PATH}" "${BACKUP_DIR}/${MONGO_ENC_FILE}")" || MONGO_ERROR="Error cifrando archivo MongoDB"
        if [[ -z "${MONGO_ERROR}" ]]; then
          rm -f "${MONGO_ARCHIVE_PATH}"
          MONGO_SHA="$(node -e "console.log(JSON.parse(process.argv[1]).sha256)" "${ENC_META}")"
          MONGO_SIZE="$(node -e "console.log(JSON.parse(process.argv[1]).sizeBytes)" "${ENC_META}")"
          MONGO_STATUS="success"
        fi
      else
        PLAIN_META="$(node "${CLI_JS}" sha256 "${MONGO_ARCHIVE_PATH}")"
        MONGO_SHA="$(node -e "console.log(JSON.parse(process.argv[1]).sha256)" "${PLAIN_META}")"
        MONGO_SIZE="$(node -e "console.log(JSON.parse(process.argv[1]).sizeBytes)" "${PLAIN_META}")"
        MONGO_STATUS="success"
      fi
    else
      MONGO_ERROR="gzip -t detectó un archivo MongoDB corrupto o incompleto."
    fi
  else
    MONGO_ERROR="$(tr '\n' ' ' < "${BACKUP_DIR}/.mongo.err" | head -c 300)"
  fi
fi
rm -f "${BACKUP_DIR}/.mongo.err"
MONGO_END="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

FINISHED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
OVERALL_STATUS="failed"
VALIDATION_STATUS="partial_or_failed"
if [[ "${PG_STATUS}" == "success" && "${MONGO_STATUS}" == "success" ]]; then
  OVERALL_STATUS="success"
  VALIDATION_STATUS="verified"
fi

# ─── 3) Escribir manifest.json (siempre, incluso en fallo parcial) ───
REPO_ROOT="${REPO_ROOT}" \
BACKUP_DIR="${BACKUP_DIR}" \
BACKUP_ID="${BACKUP_ID}" \
STARTED_AT="${STARTED_AT}" \
FINISHED_AT="${FINISHED_AT}" \
STORAGE_TARGET="${STORAGE_TARGET}" \
SHOULD_ENCRYPT="${SHOULD_ENCRYPT}" \
OVERALL_STATUS="${OVERALL_STATUS}" \
VALIDATION_STATUS="${VALIDATION_STATUS}" \
PG_STATUS="${PG_STATUS}" PG_START="${PG_START}" PG_END="${PG_END}" PG_VERSION="${PG_VERSION}" \
PG_FILE="${PG_FILE}" PG_ENC_FILE="${PG_ENC_FILE}" PG_SHA="${PG_SHA}" PG_SIZE="${PG_SIZE}" \
PG_VERIFIED="${PG_VERIFIED}" PG_ERROR="${PG_ERROR}" \
MONGO_STATUS="${MONGO_STATUS}" MONGO_START="${MONGO_START}" MONGO_END="${MONGO_END}" MONGO_VERSION="${MONGO_VERSION}" \
MONGO_FILE="${MONGO_FILE}" MONGO_ENC_FILE="${MONGO_ENC_FILE}" MONGO_SHA="${MONGO_SHA}" MONGO_SIZE="${MONGO_SIZE}" \
MONGO_VERIFIED="${MONGO_VERIFIED}" MONGO_ERROR="${MONGO_ERROR}" MONGO_DB_NAME="${MONGO_DB_NAME}" \
node -e '
const { writeBackupManifest, sanitizeBackupErrorMessage, sealBackupDirectory } = require(process.env.REPO_ROOT + "/backend/dist/ops/backupManifest");
(async () => {
  const e = process.env;
  const manifest = {
    backupId: e.BACKUP_ID,
    kind: "coordinated",
    startedAt: e.STARTED_AT,
    finishedAt: e.FINISHED_AT,
    storageTarget: e.STORAGE_TARGET,
    storageLocation: e.BACKUP_DIR,
    encrypted: e.SHOULD_ENCRYPT === "true",
    encryptionAlgorithm: e.SHOULD_ENCRYPT === "true" ? "AES-256-GCM" : "none",
    overallStatus: e.OVERALL_STATUS,
    validationStatus: e.VALIDATION_STATUS,
    consistencyNote: "PostgreSQL y MongoDB no comparten transacción distribuida; ejecutar en ventana de bajo tráfico para minimizar desfase.",
    engines: {
      postgres: {
        status: e.PG_STATUS,
        startedAt: e.PG_START,
        finishedAt: e.PG_END,
        version: e.PG_VERSION || null,
        file: e.PG_STATUS === "success" ? e.PG_FILE : null,
        encryptedFile: e.PG_ENC_FILE || null,
        sizeBytes: e.PG_SIZE ? Number(e.PG_SIZE) : null,
        sha256: e.PG_SHA || null,
        verified: e.PG_VERIFIED === "true",
        errorMessage: e.PG_ERROR ? sanitizeBackupErrorMessage(e.PG_ERROR) : null
      },
      mongodb: {
        status: e.MONGO_STATUS,
        startedAt: e.MONGO_START,
        finishedAt: e.MONGO_END,
        version: e.MONGO_VERSION || null,
        dbName: e.MONGO_DB_NAME || null,
        file: e.MONGO_STATUS === "success" ? e.MONGO_FILE : null,
        encryptedFile: e.MONGO_ENC_FILE || null,
        sizeBytes: e.MONGO_SIZE ? Number(e.MONGO_SIZE) : null,
        sha256: e.MONGO_SHA || null,
        verified: e.MONGO_VERIFIED === "true",
        errorMessage: e.MONGO_ERROR ? sanitizeBackupErrorMessage(e.MONGO_ERROR) : null
      }
    }
  };
  await writeBackupManifest(e.BACKUP_DIR, manifest);
  await sealBackupDirectory(e.BACKUP_DIR);
})();
'

if [[ "${OVERALL_STATUS}" != "success" ]]; then
  echo "❌ Respaldo coordinado incompleto (${BACKUP_ID}). Revisa ${BACKUP_DIR}/manifest.json" >&2
  exit 1
fi

echo "✅ Respaldo coordinado verificado y sellado: ${BACKUP_DIR}"
