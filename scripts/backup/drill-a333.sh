#!/usr/bin/env bash
# Simulacro real A3.3.3: Backup cifrado + Restauración aislada en contenedores temporales (PostgreSQL 16 + MongoDB 4.4.29)
# - Usa 4 contenedores temporales independientes (2 origen, 2 destino) y servidor HTTP local simulado para Cloudinary.
# - No toca contenedores ni bases preexistentes ni proveedores reales.
# - Limpia todos los contenedores y archivos temporales al finalizar.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
WORK_DIR="$(mktemp -d)"
MOCK_BIN="${WORK_DIR}/bin"
BACKUP_ROOT="${WORK_DIR}/backups"
mkdir -p "${MOCK_BIN}" "${BACKUP_ROOT}"

PG_SRC="gosyt_drill_pg_src"
MONGO_SRC="gosyt_drill_mongo_src"
PG_DST="gosyt_drill_pg_dst"
MONGO_DST="gosyt_drill_mongo_dst"
HTTP_PID=""

cleanup() {
  echo "=== Limpiando entorno temporal A3.3.3 ==="
  if [[ -n "${HTTP_PID}" ]]; then
    kill "${HTTP_PID}" 2>/dev/null || true
  fi
  docker rm -f "${PG_SRC}" "${MONGO_SRC}" "${PG_DST}" "${MONGO_DST}" 2>/dev/null || true
  chmod -R u+rwX "${WORK_DIR}" 2>/dev/null || true
  rm -rf "${WORK_DIR}"
  echo "✅ Contenedores y temporales de A3.3.3 eliminados."
}
trap cleanup EXIT

# Wrappers via docker exec sobre los contenedores temporales (mapean puertos host 55433/55434 -> 5432 y 27019/27020 -> 27017)
cat > "${MOCK_BIN}/psql" <<'EOF'
#!/usr/bin/env bash
C="gosyt_drill_pg_src"
[[ "$*" == *"55434"* ]] && C="gosyt_drill_pg_dst"
ARGS=()
for a in "$@"; do
  a="${a//:55433\//:5432/}"
  a="${a//:55434\//:5432/}"
  ARGS+=("$a")
done
exec docker exec -i "${C}" psql "${ARGS[@]}"
EOF
cat > "${MOCK_BIN}/pg_dump" <<'EOF'
#!/usr/bin/env bash
C="gosyt_drill_pg_src"
[[ "$*" == *"55434"* ]] && C="gosyt_drill_pg_dst"
ARGS=()
OUT=""
while [[ $# -gt 0 ]]; do
  if [[ "$1" == "-f" ]]; then OUT="$2"; shift 2; else
    a="${1//:55433\//:5432/}"
    a="${a//:55434\//:5432/}"
    ARGS+=("$a"); shift
  fi
done
docker exec "${C}" pg_dump "${ARGS[@]}" > "${OUT}"
EOF
cat > "${MOCK_BIN}/pg_restore" <<'EOF'
#!/usr/bin/env bash
C="gosyt_drill_pg_src"
[[ "$*" == *"55434"* ]] && C="gosyt_drill_pg_dst"
ARGS=("$@")
LAST_IDX=$((${#ARGS[@]} - 1))
FILE="${ARGS[${LAST_IDX}]}"
unset 'ARGS[${LAST_IDX}]'
FIXED=()
for a in "${ARGS[@]}"; do
  a="${a//:55433\//:5432/}"
  a="${a//:55434\//:5432/}"
  FIXED+=("$a")
done
docker exec -i "${C}" pg_restore "${FIXED[@]}" < "${FILE}"
EOF
cat > "${MOCK_BIN}/mongodump" <<'EOF'
#!/usr/bin/env bash
C="gosyt_drill_mongo_src"
[[ "$*" == *"27020"* ]] && C="gosyt_drill_mongo_dst"
ARGS=()
OUT=""
for arg in "$@"; do
  case "$arg" in
    --archive=*) OUT="${arg#--archive=}" ;;
    *)
      arg="${arg//:27019\//:27017/}"
      arg="${arg//:27020\//:27017/}"
      ARGS+=("$arg")
      ;;
  esac
done
docker exec "${C}" mongodump "${ARGS[@]}" --archive > "${OUT}"
EOF
cat > "${MOCK_BIN}/mongorestore" <<'EOF'
#!/usr/bin/env bash
C="gosyt_drill_mongo_src"
[[ "$*" == *"27020"* ]] && C="gosyt_drill_mongo_dst"
ARGS=()
FILE=""
for arg in "$@"; do
  case "$arg" in
    --archive=*) FILE="${arg#--archive=}" ;;
    *)
      arg="${arg//:27019\//:27017/}"
      arg="${arg//:27020\//:27017/}"
      ARGS+=("$arg")
      ;;
  esac
done
docker exec -i "${C}" mongorestore "${ARGS[@]}" --archive < "${FILE}"
EOF
cat > "${MOCK_BIN}/mongosh" <<'EOF'
#!/usr/bin/env bash
C="gosyt_drill_mongo_src"
[[ "$*" == *"27020"* ]] && C="gosyt_drill_mongo_dst"
ARGS=()
for a in "$@"; do
  a="${a//:27019\//:27017/}"
  a="${a//:27020\//:27017/}"
  ARGS+=("$a")
done
exec docker exec -i "${C}" mongo "${ARGS[@]}"
EOF

chmod +x "${MOCK_BIN}"/*
export PATH="${MOCK_BIN}:${PATH}"

echo "=== 1) Levantando contenedores de ORIGEN (postgres:16 y mongo:4.4.29) ==="
docker rm -f "${PG_SRC}" "${MONGO_SRC}" "${PG_DST}" "${MONGO_DST}" 2>/dev/null || true

docker run -d --rm --name "${PG_SRC}" \
  -e POSTGRES_USER=drill_user -e POSTGRES_PASSWORD=drill_pass -e POSTGRES_DB=gosyt_drill_src \
  -p 127.0.0.1:55433:5432 postgres:16 >/dev/null

docker run -d --rm --name "${MONGO_SRC}" \
  -p 127.0.0.1:27019:27017 mongo:4.4.29 >/dev/null

until docker exec "${PG_SRC}" pg_isready -h 127.0.0.1 -U drill_user -d gosyt_drill_src >/dev/null 2>&1; do sleep 1; done
until docker exec "${MONGO_SRC}" mongo --quiet --eval "db.runCommand({ ping: 1 }).ok" >/dev/null 2>&1; do sleep 1; done

SRC_PG_URL="postgresql://drill_user:drill_pass@127.0.0.1:55433/gosyt_drill_src"
SRC_MONGO_URL="mongodb://127.0.0.1:27019/gosyt_drill_src"

echo "=== 2) Compilando backend, aplicando 0001_baseline y sembrando datos ficticios (7 empresas piloto) ==="
cd "${REPO_ROOT}/backend"
pnpm build >/dev/null
DATABASE_URL="${SRC_PG_URL}" NODE_ENV=production node dist/migrations/cli.js up

# Sembrar 7 empresas piloto ficticias y todas sus relaciones en PG + MongoDB
DATABASE_URL="${SRC_PG_URL}" psql "${SRC_PG_URL}" -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO plans (name, "priceMonthly", "maxUsers", description, "createdAt", "updatedAt")
VALUES ('basic', 20, 8, 'Plan Piloto Ficticio', NOW(), NOW());

DO $$
DECLARE
  p_id INT;
  c_id INT;
  owner_id INT;
  tech_id INT;
  wo_id INT;
  i INT;
BEGIN
  SELECT id INTO p_id FROM plans WHERE name = 'basic' LIMIT 1;
  FOR i IN 1..7 LOOP
    INSERT INTO companies ("companyName", "isActive", "createdAt", "updatedAt")
    VALUES ('Empresa Piloto Ficticia ' || i, true, NOW(), NOW())
    RETURNING id INTO c_id;

    INSERT INTO users ("firstName", "firstLastName", email, "passwordHash", role, "isActive", "mustChangePassword", "companyId", "createdAt", "updatedAt")
    VALUES ('Owner', 'Piloto ' || i, 'owner' || i || '@ficticio.local', 'hash_ficticio', 'owner', true, false, c_id, NOW(), NOW())
    RETURNING id INTO owner_id;

    INSERT INTO users ("firstName", "firstLastName", email, "passwordHash", role, "isActive", "mustChangePassword", "companyId", "createdAt", "updatedAt")
    VALUES ('Tecnico', 'Piloto ' || i, 'tech' || i || '@ficticio.local', 'hash_ficticio', 'tecnico', true, false, c_id, NOW(), NOW())
    RETURNING id INTO tech_id;

    INSERT INTO subscriptions ("companyId", "planId", status, "expiresAt", "createdAt", "updatedAt")
    VALUES (c_id, p_id, 'active', NOW() + INTERVAL '30 days', NOW(), NOW());

    INSERT INTO payments ("companyId", "planId", "stripeSessionId", amount, currency, status, "paidAt", "createdAt", "updatedAt")
    VALUES (c_id, p_id, 'cs_test_ficticio_' || i, 20, 'USD', 'completed', NOW(), NOW(), NOW());

    INSERT INTO work_orders (numero_orden, titulo, descripcion, estado, prioridad, company_id, creado_por_id, created_at, updated_at)
    VALUES ('WO-00' || i, 'Orden Piloto ' || i, 'Mantenimiento ficticio ' || i, 'asignada', 'media', c_id, owner_id, NOW(), NOW())
    RETURNING id INTO wo_id;

    INSERT INTO work_order_technicians (work_order_id, user_id)
    VALUES (wo_id, tech_id);

    INSERT INTO evidences ("companyId", "workOrderId", "uploadedBy", url, "publicId", tipo, etapa, "evidenceDate", "fileName", "mimeType", "sizeBytes", "createdAt", "updatedAt")
    VALUES (c_id, wo_id, tech_id, 'http://127.0.0.1:45999/ok-evidencia-' || i || '.jpg', 'gosyt/ficticio/ev_' || i, 'foto', 'antes', CURRENT_DATE, 'evidencia_' || i || '.jpg', 'image/jpeg', 1024, NOW(), NOW());

    INSERT INTO notifications (user_id, type, title, message, is_read, created_at, updated_at)
    VALUES (tech_id, 'order_assigned', 'Orden asignada', 'Nueva orden ficticia ' || i, false, NOW(), NOW());
  END LOOP;
END $$;
SQL

docker exec "${MONGO_SRC}" mongo gosyt_drill_src --quiet --eval '
for (var i = 1; i <= 7; i++) {
  db.messages.insertOne({ orderId: i, companyId: i, userId: i * 2, userName: "Tecnico " + i, userRole: "tecnico", text: "Mensaje ficticio orden " + i, createdAt: new Date() });
}
db.leads.insertOne({ name: "Lead Ficticio 1", email: "lead1@ficticio.local", status: "pending", createdAt: new Date() });
db.superadminauditlogs.insertOne({ action: "DRILL_TEST", detail: "Registro ficticio", createdAt: new Date() });
' >/dev/null

echo "=== Conteos en ORIGEN ==="
psql "${SRC_PG_URL}" -Atc "
SELECT 'companies=' || (SELECT COUNT(*) FROM companies)
  || ' users=' || (SELECT COUNT(*) FROM users)
  || ' subscriptions=' || (SELECT COUNT(*) FROM subscriptions)
  || ' payments=' || (SELECT COUNT(*) FROM payments)
  || ' work_orders=' || (SELECT COUNT(*) FROM work_orders)
  || ' work_order_technicians=' || (SELECT COUNT(*) FROM work_order_technicians)
  || ' evidences=' || (SELECT COUNT(*) FROM evidences)
  || ' notifications=' || (SELECT COUNT(*) FROM notifications)
  || ' SequelizeMeta=' || (SELECT COUNT(*) FROM \"SequelizeMeta\");"
echo "mongo_messages=$(docker exec "${MONGO_SRC}" mongo gosyt_drill_src --quiet --eval 'db.messages.count()') mongo_leads=$(docker exec "${MONGO_SRC}" mongo gosyt_drill_src --quiet --eval 'db.leads.count()')"

echo "=== 3) Ejecutando backup-coordinated.sh (AES-256-GCM obligatorio) ==="
export BACKUP_ROOT="${BACKUP_ROOT}"
export STORAGE_TARGET="external"
export BACKUP_ENCRYPTION_KEY="clave-simulacro-a333-aes256gcm-32ch"

if ! DATABASE_URL="${SRC_PG_URL}" MONGO_URI="${SRC_MONGO_URL}" NODE_ENV=production \
  "${REPO_ROOT}/scripts/backup/backup-coordinated.sh"; then
  BDIR="$(find "${BACKUP_ROOT}" -mindepth 1 -maxdepth 1 -type d | head -n1 || true)"
  if [[ -n "${BDIR}" && -f "${BDIR}/manifest.json" ]]; then
    echo "Manifest en fallo:"
    cat "${BDIR}/manifest.json"
  fi
  exit 1
fi

BDIR="$(find "${BACKUP_ROOT}" -mindepth 1 -maxdepth 1 -type d | head -n1)"
echo "Manifest generado:"
cat "${BDIR}/manifest.json"
echo ""

echo "=== 4) Levantando contenedores DESTINO vacíos + servidor HTTP local simulado Cloudinary ==="
docker run -d --rm --name "${PG_DST}" \
  -e POSTGRES_USER=drill_user -e POSTGRES_PASSWORD=drill_pass -e POSTGRES_DB=gosyt_drill_isolated \
  -p 127.0.0.1:55434:5432 postgres:16 >/dev/null

docker run -d --rm --name "${MONGO_DST}" \
  -p 127.0.0.1:27020:27017 mongo:4.4.29 >/dev/null

until docker exec "${PG_DST}" pg_isready -h 127.0.0.1 -U drill_user -d gosyt_drill_isolated >/dev/null 2>&1; do sleep 1; done
until docker exec "${MONGO_DST}" mongo --quiet --eval "db.runCommand({ ping: 1 }).ok" >/dev/null 2>&1; do sleep 1; done

node -e '
const http = require("http");
const s = http.createServer((req, res) => {
  res.writeHead(req.url.startsWith("/ok-") ? 200 : 404);
  res.end();
});
s.listen(45999, "127.0.0.1");
setInterval(() => {}, 1000);
' &
HTTP_PID=$!
sleep 1

DST_PG_URL="postgresql://drill_user:drill_pass@127.0.0.1:55434/gosyt_drill_isolated"
DST_MONGO_URL="mongodb://127.0.0.1:27020/gosyt_drill_isolated"

echo "=== 5) Ejecutando restore-isolated.sh ==="
TARGET_ENV=isolated NODE_ENV=development DATABASE_URL="${DST_PG_URL}" MONGO_URI="${DST_MONGO_URL}" \
  "${REPO_ROOT}/scripts/backup/restore-isolated.sh" "${BDIR}" gosyt_drill_isolated

echo "=== 6) Conteos e Integridad en DESTINO ==="
DST_PG_COUNTS="$(psql "${DST_PG_URL}" -Atc "
SELECT 'companies=' || (SELECT COUNT(*) FROM companies)
  || ' users=' || (SELECT COUNT(*) FROM users)
  || ' subscriptions=' || (SELECT COUNT(*) FROM subscriptions)
  || ' payments=' || (SELECT COUNT(*) FROM payments)
  || ' work_orders=' || (SELECT COUNT(*) FROM work_orders)
  || ' work_order_technicians=' || (SELECT COUNT(*) FROM work_order_technicians)
  || ' evidences=' || (SELECT COUNT(*) FROM evidences)
  || ' notifications=' || (SELECT COUNT(*) FROM notifications)
  || ' SequelizeMeta=' || (SELECT COUNT(*) FROM \"SequelizeMeta\");")"
echo "${DST_PG_COUNTS}"
test "${DST_PG_COUNTS}" = "companies=7 users=14 subscriptions=7 payments=7 work_orders=7 work_order_technicians=7 evidences=7 notifications=7 SequelizeMeta=1"

DST_MONGO_MSG="$(docker exec "${MONGO_DST}" mongo gosyt_drill_isolated --quiet --eval 'db.messages.count()' | tail -n1 | tr -d '[:space:]')"
DST_MONGO_LEADS="$(docker exec "${MONGO_DST}" mongo gosyt_drill_isolated --quiet --eval 'db.leads.count()' | tail -n1 | tr -d '[:space:]')"
DST_MONGO_AUDIT="$(docker exec "${MONGO_DST}" mongo gosyt_drill_isolated --quiet --eval 'db.superadminauditlogs.count()' | tail -n1 | tr -d '[:space:]')"
echo "mongo_messages=${DST_MONGO_MSG} mongo_leads=${DST_MONGO_LEADS} mongo_audit=${DST_MONGO_AUDIT}"
test "${DST_MONGO_MSG}" = "7"
test "${DST_MONGO_LEADS}" = "1"
test "${DST_MONGO_AUDIT}" = "1"

DATABASE_URL="${DST_PG_URL}" NODE_ENV=production node -e '
const sequelize = require("./dist/config/dbPostgres").default;
const { verifyMigrationsOnStartup } = require("./dist/migrations/startupCheck");
(async () => {
  const res = await verifyMigrationsOnStartup({ sequelizeInstance: sequelize, nodeEnv: "production" });
  console.log("verifyMigrationsOnStartup en destino:", JSON.stringify(res));
  await sequelize.close();
})();
'

echo "✅ SIMULACRO_A333_COMPLETADO_OK"
