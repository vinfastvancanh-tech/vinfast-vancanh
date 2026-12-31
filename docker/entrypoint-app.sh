#!/bin/sh
set -e

PGHOST="${PGHOST:-postgres}"
PGUSER="${PGUSER:-vinfast}"
PGDATABASE="${PGDATABASE:-vinfast}"
export PGPASSWORD="${PGPASSWORD:-vinfast}"

echo "[entrypoint] Waiting for Postgres at ${PGHOST}..."
until pg_isready -h "$PGHOST" -U "$PGUSER" -d "$PGDATABASE" >/dev/null 2>&1; do
  sleep 1
done

echo "[entrypoint] migrate"
pnpm db:migrate

if [ "${RUN_DB_SEED:-false}" = "true" ]; then
  echo "[entrypoint] seed (RUN_DB_SEED=true)"
  pnpm db:seed-admin
fi

exec "$@"