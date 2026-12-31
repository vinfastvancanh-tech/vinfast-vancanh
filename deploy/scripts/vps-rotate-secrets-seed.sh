#!/bin/bash
set -euo pipefail
cd /opt/vinfast-landing
COMPOSE="docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml"
S1=$(openssl rand -hex 32)
S2=$(openssl rand -hex 32)
S3=$(openssl rand -hex 32)
SEED_EMAIL="${SEED_ADMIN_EMAIL:-vinfastvancanh@admin.com}"
SEED_PASS="${SEED_ADMIN_PASSWORD:?Set SEED_ADMIN_PASSWORD}"

set_kv() {
  local key="$1" val="$2"
  if grep -q "^${key}=" .env; then
    sed -i "s|^${key}=.*|${key}=${val}|" .env
  else
    echo "${key}=${val}" >> .env
  fi
}

set_kv BETTER_AUTH_SECRET "$S1"
set_kv LANDING_API_KEY "$S2"
set_kv IP_HASH_PEPPER "$S3"
set_kv SEED_ADMIN_EMAIL "$SEED_EMAIL"
set_kv SEED_ADMIN_PASSWORD "$SEED_PASS"
set_kv ALLOW_PUBLIC_SIGNUP true

$COMPOSE up -d --force-recreate app worker

echo "[seed] running db:seed-admin..."
$COMPOSE exec -T app pnpm db:seed-admin

$COMPOSE exec -T postgres psql -U vinfast -d vinfast -v ON_ERROR_STOP=1 \
  -c "DELETE FROM \"user\" WHERE email = 'admin@vinfast.vancanh.local';" 2>/dev/null || true

set_kv ALLOW_PUBLIC_SIGNUP false
$COMPOSE up -d --force-recreate app worker

curl -sf http://127.0.0.1:3001/api/health
echo ""
echo "Secrets rotated. Admin: ${SEED_EMAIL}"