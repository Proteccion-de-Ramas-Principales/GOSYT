#!/usr/bin/env bash
# Respaldo obligatorio de PostgreSQL previo a migrate:prod:up (A3.3.2)
# - Exige dump (-Fc), listado estructural (pg_restore --list), SHA-256 y manifest.json válido.
# - Si falla cualquier paso, detiene el procedimiento con código != 0 antes de migrar.
# - Cifrado AES-256-GCM obligatorio en NODE_ENV=production o STORAGE_TARGET=external.

set -uo pipefail
umask 077

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
CLI_JS="${REPO_ROOT}/backend/dist/ops/backupCryptoCli.js"

STORAGE_TARGET="${STORAGE_TARGET:-local}"
BACKUP_ROOT="${BACKUP_ROOT:-${REPO_ROOT}/backups/pre-migrate}"
TIMESTAMP_UTC="$(date -u +%Y%m%dT%H%M%SZ)"
SHORT_ID="$(head -c 4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
BACKUP_ID="gosyt-premigrate-${TIMESTAMP_UTC}-${SHORT_ID}"
BACKUP_DIR="${BACKUP_ROOT}/${BACKUP_ID}"
RUN_MIGRATE="${1:-}"

if [[ ! -f "${CLI_JS}" ]]; then
  echo "❌ Falta ${CLI_JS}. Ejecuta 'cd backend && pnpm build' primero." >&2
  exit 1
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "❌ DATABASE_URL no está definida. Abortando pre-migración." >&2
  exit 1
fi

POLICY_JSON="$(node "${CLI_JS}" check-policy "${STORAGE_TARGET}")" || exit 1
ENCRYPTION_REQUIRED="$(node -e "const p=JSON.parse(process.argv[1]); console.log(p.required)" "${POLICY_JSON}")"
SHOULD_ENCRYPT="false"
if [[ "${ENCRYPTION_REQUIRED}" == "true" || -n "${BACKUP_ENCRYPTION_KEY:-}" ]]; then
  SHOULD_ENCRYPT="true"
fi

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

PG_STATUS="failed"
PG_DUMP_PATH="${BACKUP_DIR}/postgres.dump"

cleanup_temps() {
  rm -f "${BACKUP_DIR}/.pg.err"
  if [[ "${SHOULD_ENCRYPT}" == "true" || "${PG_STATUS}" != "success" ]]; then
    rm -f "${PG_DUMP_PATH}"
  fi
}
trap cleanup_temps EXIT

STARTED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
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
        ENC_META="$(node "${CLI_JS}" encrypt "${PG_DUMP_PATH}" "${BACKUP_DIR}/${PG_ENC_FILE}")" || PG_ERROR="Error cifrando dump pre-migración"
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
      PG_ERROR="pg_restore --list falló; dump pre-migración inválido."
    fi
  else
    PG_ERROR="$(tr '\n' ' ' < "${BACKUP_DIR}/.pg.err" | head -c 300)"
  fi
else
  PG_ERROR="No se pudo conectar a PostgreSQL antes de migrar."
fi
rm -f "${BACKUP_DIR}/.pg.err"
FINISHED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

OVERALL_STATUS="failed"
VALIDATION_STATUS="partial_or_failed"
if [[ "${PG_STATUS}" == "success" ]]; then
  OVERALL_STATUS="success"
  VALIDATION_STATUS="verified"
fi

REPO_ROOT="${REPO_ROOT}" \
BACKUP_DIR="${BACKUP_DIR}" \
BACKUP_ID="${BACKUP_ID}" \
STARTED_AT="${STARTED_AT}" \
FINISHED_AT="${FINISHED_AT}" \
STORAGE_TARGET="${STORAGE_TARGET}" \
SHOULD_ENCRYPT="${SHOULD_ENCRYPT}" \
OVERALL_STATUS="${OVERALL_STATUS}" \
VALIDATION_STATUS="${VALIDATION_STATUS}" \
PG_STATUS="${PG_STATUS}" PG_VERSION="${PG_VERSION}" \
PG_FILE="${PG_FILE}" PG_ENC_FILE="${PG_ENC_FILE}" PG_SHA="${PG_SHA}" PG_SIZE="${PG_SIZE}" \
PG_VERIFIED="${PG_VERIFIED}" PG_ERROR="${PG_ERROR}" \
node -e '
const { writeBackupManifest, sanitizeBackupErrorMessage, sealBackupDirectory } = require(process.env.REPO_ROOT + "/backend/dist/ops/backupManifest");
(async () => {
  const e = process.env;
  const manifest = {
    backupId: e.BACKUP_ID,
    kind: "pre-migrate",
    startedAt: e.STARTED_AT,
    finishedAt: e.FINISHED_AT,
    storageTarget: e.STORAGE_TARGET,
    storageLocation: e.BACKUP_DIR,
    encrypted: e.SHOULD_ENCRYPT === "true",
    encryptionAlgorithm: e.SHOULD_ENCRYPT === "true" ? "AES-256-GCM" : "none",
    overallStatus: e.OVERALL_STATUS,
    validationStatus: e.VALIDATION_STATUS,
    consistencyNote: "Respaldo estructural previo a migración (validado con pg_restore --list y SHA-256; restauración completa validada en A3.3.3).",
    engines: {
      postgres: {
        status: e.PG_STATUS,
        startedAt: e.STARTED_AT,
        finishedAt: e.FINISHED_AT,
        version: e.PG_VERSION || null,
        file: e.PG_STATUS === "success" ? e.PG_FILE : null,
        encryptedFile: e.PG_ENC_FILE || null,
        sizeBytes: e.PG_SIZE ? Number(e.PG_SIZE) : null,
        sha256: e.PG_SHA || null,
        verified: e.PG_VERIFIED === "true",
        errorMessage: e.PG_ERROR ? sanitizeBackupErrorMessage(e.PG_ERROR) : null
      }
    }
  };
  await writeBackupManifest(e.BACKUP_DIR, manifest);
  await sealBackupDirectory(e.BACKUP_DIR);
})();
'

if [[ "${OVERALL_STATUS}" != "success" ]]; then
  echo "❌ Respaldo pre-migración fallido. Se detiene el despliegue antes de ejecutar migrate:prod:up." >&2
  exit 1
fi

echo "✅ Respaldo pre-migración verificado y sellado: ${BACKUP_DIR}"

if [[ "${RUN_MIGRATE}" == "--then-migrate" ]]; then
  echo "🚀 Ejecutando migrate:prod:up tras respaldo verificado..."
  cd "${REPO_ROOT}/backend"
  pnpm migrate:prod:up
fi
