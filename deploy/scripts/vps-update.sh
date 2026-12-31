#!/bin/bash
set -euo pipefail
cd /opt/vinfast-landing
COMPOSE="docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml"

git pull

$COMPOSE up -d --build

for i in $(seq 1 60); do
  if curl -sf http://127.0.0.1:3001/api/health >/dev/null; then
    echo "healthy"
    exit 0
  fi
  sleep 5
done
echo "health timeout — $COMPOSE logs -f app"
exit 1