#!/bin/bash
set -euo pipefail
cd /opt/vinfast-landing

COMPOSE="docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml"

if [ ! -f .env ]; then
  S1=$(openssl rand -hex 32)
  S2=$(openssl rand -hex 32)
  S3=$(openssl rand -hex 32)
  cat > .env << EOF
DATABASE_URL=postgresql://vinfast:vinfast@postgres:5432/vinfast
REDIS_URL=redis://redis:6379

APP_URL=https://vinfastvancanh.vn
NEXT_PUBLIC_APP_URL=https://vinfastvancanh.vn
BETTER_AUTH_URL=https://admin.vinfastvancanh.vn
ADMIN_PUBLIC_HOST=admin.vinfastvancanh.vn
INTERNAL_APP_URL=http://app:3000

SEO_CANONICAL_URL=https://vinfastvancanh.vn
SEO_INDEXING_ENABLED=true
SEO_DEFAULT_OG_IMAGE=/assets/logo-vinvc.png

BETTER_AUTH_SECRET=${S1}
LANDING_API_KEY=${S2}
IP_HASH_PEPPER=${S3}

ALLOW_PUBLIC_SIGNUP=true
SEED_ADMIN_EMAIL=vinfastvancanh@admin.com
SEED_ADMIN_PASSWORD=CHANGE_ME_AFTER_FIRST_DEPLOY

CRON_TZ=Asia/Ho_Chi_Minh
EOF
  chmod 600 .env
  echo "created .env with generated secrets"
fi

export RUN_DB_SEED=${RUN_DB_SEED:-true}
$COMPOSE up -d --build
export RUN_DB_SEED=false

# Tắt đăng ký công khai sau seed (chỉnh .env cho lần restart sau)
if grep -q '^ALLOW_PUBLIC_SIGNUP=true' .env; then
  sed -i 's/^ALLOW_PUBLIC_SIGNUP=true/ALLOW_PUBLIC_SIGNUP=false/' .env
fi

echo "waiting health..."
for i in $(seq 1 60); do
  if curl -sf http://127.0.0.1:3001/api/health >/dev/null; then
    echo "app healthy"
    exit 0
  fi
  sleep 5
done
echo "health check timeout — check: $COMPOSE logs -f app"
exit 1