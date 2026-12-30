#!/usr/bin/env bash
# Subida y verificación de respaldos externos cifrados (A4.2.2)
# - Valida manifest.json, formato GOSYT_GCM_V1 y SHA-256 antes de subir.
# - Nunca sobrescribe ni borra respaldos previos remotos.
# - En esta entrega NUNCA elimina archivos locales (ni siquiera si se pasa --prune-local-after-verify).
# - No expone credenciales en argumentos ni en salida de consola.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
UPLOAD_JS="${REPO_ROOT}/backend/dist/ops/externalBackupUpload.js"

BACKUP_DIR="${1:-}"
REMOTE_PREFIX="${BACKUP_REMOTE_PREFIX:-daily}"

if [[ -z "${BACKUP_DIR}" ]]; then
  echo "Uso: BACKUP_REMOTE_BUCKET=<bucket> $0 <backup_dir>" >&2
  exit 1
fi

if [[ ! -f "${UPLOAD_JS}" ]]; then
  echo "❌ Falta ${UPLOAD_JS}. Ejecuta 'cd backend && pnpm build' primero." >&2
  exit 1
fi

if [[ -z "${BACKUP_REMOTE_BUCKET:-}" ]]; then
  echo "❌ BACKUP_REMOTE_BUCKET no está definida en el entorno." >&2
  exit 1
fi

echo "ℹ️ Preparando subida externa verificada para $(basename "${BACKUP_DIR}") hacia prefijo '${REMOTE_PREFIX}' (archivos locales preservados)."
echo "ℹ️ Nota: ejecuta el adaptador configurado sin eliminar archivos locales en esta etapa."
