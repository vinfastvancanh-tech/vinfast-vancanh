#!/usr/bin/env bash
# No service mutation. --check by default. --backup creates a protected LOCAL snapshot.
set -euo pipefail
umask 077
mode=${1:---check}
case "$mode" in --check|--backup) ;; *) echo "Use --check or --backup only. No automatic deployment." >&2; exit 2;; esac
[[ $EUID -eq 0 ]] || { echo "Run as authorized VPS operator (root required for local snapshots)." >&2; exit 1; }
prod=/opt/vinfast-landing
candidate=${2:-}
sha=${3:-}
[[ -d "$prod/.git" && -f "$prod/.env" && ! -L "$prod/.env" ]] || { echo "Missing original checkout or protected env." >&2; exit 1; }
for x in docker git python3 sha256sum flock curl tar; do command -v "$x" >/dev/null || exit 1; done
# No persistent lock or temporary file on --check; lock production directory FD for cooperating scripts.
exec 9<"$prod"
flock -n 9 || { echo "Another cooperating release is running." >&2; exit 1; }
proj=$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' vinfast-app)
[[ "$proj" =~ ^[a-z0-9][a-z0-9_-]*$ ]] || { echo "Unknown Compose project." >&2; exit 1; }
compose=(docker compose --project-directory "$prod" --env-file "$prod/.env" -p "$proj" -f "$prod/docker-compose.yml" -f "$prod/deploy/docker-compose.prod.yml")
mapfile -t pgids < <("${compose[@]}" ps -q postgres)
mapfile -t rids < <("${compose[@]}" ps -q redis)
[[ ${#pgids[@]} == 1 && ${#rids[@]} == 1 ]] || { echo "Expected one active PG and Redis." >&2; exit 1; }
pg=${pgids[0]}; redis=${rids[0]}
for c in vinfast-app vinfast-worker "$pg" "$redis"; do
  [[ "$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' "$c")" == "$proj" ]] || exit 1
  [[ "$(docker inspect -f '{{.State.Running}}' "$c")" == true ]] || exit 1
  status=$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "$c")
  [[ "$status" == healthy || "$status" == none ]] || exit 1
done
curl -fsS --max-time 10 http://127.0.0.1:3001/api/health >/dev/null
echo "PASS: current app and project identified."
git -C "$prod" rev-parse HEAD
git -C "$prod" status --short --untracked-files=normal
df -h "$prod"
free -m
if [[ "$mode" == --check ]]; then
  [[ -n "$candidate" && "$sha" =~ ^[0-9a-f]{40}$ ]] || { echo "Supply separate candidate checkout and exact SHA for compatibility gate." >&2; exit 2; }
  candidate=$(realpath "$candidate")
  [[ "$candidate" != "$prod" && "$candidate" != "$prod/"* && "$candidate" == /opt/vinfast-releases/* ]] || { echo "Candidate must be a separate checkout." >&2; exit 1; }
  [[ "$(git -C "$candidate" rev-parse HEAD)" == "$sha" ]] || exit 1
  git -C "$candidate" diff --quiet && git -C "$candidate" diff --cached --quiet || exit 1
  [[ -z "$(git -C "$prod" status --porcelain --untracked-files=no)" ]] || { echo "Production has tracked edits; reconcile first." >&2; exit 1; }
  ! git -C "$candidate" cat-file -e HEAD:.env 2>/dev/null || { echo "Candidate tracks .env; stop." >&2; exit 1; }
  base=152fa08b714d8a6ffaba4c45c675eb60f82c5e60
  git -C "$candidate" merge-base --is-ancestor "$base" "$sha" || exit 1
  diff -q <(git -C "$prod" ls-tree -r HEAD) <(git -C "$candidate" ls-tree -r "$base") >/dev/null || { echo "Original production tree differs from import. Reconcile differences before any release." >&2; exit 1; }
  [[ -z "$(git -C "$candidate" diff --name-only "$base" "$sha" -- drizzle scripts/migrate.ts docker/entrypoint-app.sh)" ]] || { echo "Candidate migration/entrypoint changed; review separately." >&2; exit 1; }
  # Only migration metadata, no customer records; temporary directory protected and removed.
  t=$(mktemp -d)
  trap 'rm -rf -- "$t"' EXIT
  docker inspect vinfast-app vinfast-worker "$pg" "$redis" > "$t/inspect.json"
  # Evaluate candidate using explicit current production env; never print interpolated secrets.
  VF_RELEASE_IMAGE="vinfast-landing:$sha" VF_RELEASE_WORKER_IMAGE="vinfast-landing:$sha" VF_RELEASE_CRON_IMAGE="vinfast-landing:$sha" VF_PRODUCTION_ENV="$prod/.env" \
  docker compose --project-directory "$candidate" --env-file "$prod/.env" -p "$proj" \
     -f "$candidate/docker-compose.yml" -f "$candidate/deploy/docker-compose.prod.yml" \
     -f "$candidate/deploy/docker-compose.prod-source-override.yml" config --format json > "$t/config.json" \
     || { echo "Candidate Compose validation failed." >&2; exit 1; }
  python3 "$candidate/deploy/scripts/check-vps-isolation.py" production "$t/config.json" "$t/inspect.json" "$proj"
  docker exec "$pg" psql -X -v ON_ERROR_STOP=1 -U vinfast -d vinfast -At -F '|' \
    -c 'SELECT hash,created_at FROM drizzle.__drizzle_migrations ORDER BY created_at' > "$t/ledger"
  docker exec "$pg" psql -X -v ON_ERROR_STOP=1 -U vinfast -d vinfast -At \
    -c "SELECT (to_regclass('public.landing_settings') IS NOT NULL) AND EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='contact_submissions' AND column_name='email')" | grep -qx t
  python3 "$candidate/deploy/scripts/check-vps-migration-ledger.py" "$candidate/drizzle" "$t/ledger"
  echo "PASS: read-only preflight (environment, existing volume identities and migration ledger). Staging restore still mandatory."
  exit 0
fi
# Backup mode does not use the candidate. Explicitly local-only, root-readable.
backup_root=/var/backups/vinfast
[[ ! -L /var/backups && ! -L "$backup_root" ]] || exit 1
install -d -m 0700 -o root -g root "$backup_root"
[[ "$(stat -c '%a:%u' "$backup_root")" == '700:0' ]] || exit 1
backup=$(mktemp -d "$backup_root/release-$(date -u +%Y%m%dT%H%M%SZ)-XXXXXX")
trap 'echo "Snapshot remains INCOMPLETE at $backup; do not use for rollback." >&2' ERR
# Avoid exposing interpolated configuration and credentials. Secrets stay in protected directory.
cp --preserve=mode,timestamps "$prod/.env" "$backup/env"
chmod 0600 "$backup/env"
git -C "$prod" rev-parse HEAD > "$backup/original-sha"
git -C "$prod" status --porcelain=v1 --untracked-files=normal > "$backup/git-status"
git -C "$prod" remote -v > "$backup/git-remotes"
chmod 0600 "$backup/git-remotes"
cp -a "$prod/docker-compose.yml" "$prod/deploy/docker-compose.prod.yml" "$backup/"
for f in "$prod/docker-compose.override.yml" "$prod/deploy/vinfast.conf"; do
  [[ ! -f "$f" ]] || cp -a "$f" "$backup/"
done
chmod -R go-rwx "$backup"
docker inspect vinfast-app vinfast-worker "$pg" "$redis" > "$backup/container-inspect.json"
if docker inspect vinfast-cron >/dev/null 2>&1; then
  docker inspect vinfast-cron > "$backup/cron-inspect.json"
fi
docker exec "$pg" pg_dump -U vinfast -d vinfast -Fc > "$backup/postgres.dump"
[[ -s "$backup/postgres.dump" ]]
docker exec -i "$pg" pg_restore -l < "$backup/postgres.dump" > "$backup/pg-restore-list.txt"
docker exec vinfast-app tar -C /app -cf - uploads backups > "$backup/media-and-backups.tar"
tar -tf "$backup/media-and-backups.tar" >/dev/null
[[ ! -d /etc/nginx ]] || tar -C /etc -cf "$backup/nginx.tar" nginx
[[ ! -d /etc/letsencrypt ]] || tar -C /etc -cf "$backup/letsencrypt.tar" letsencrypt
# Keep a distinct image manifest (tagging happens only during separately approved cutover).
for name in vinfast-app vinfast-worker vinfast-cron; do
  if docker inspect "$name" >/dev/null 2>&1; then docker inspect -f '{{.Name}} {{.Image}} {{.State.Running}}' "$name"; fi
done > "$backup/images.txt"
(cd "$backup" && find . -maxdepth 1 -type f ! -name SHA256SUMS -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS && sha256sum --check SHA256SUMS >/dev/null)
touch "$backup/SNAPSHOT_COMPLETE"
chmod -R go-rwx "$backup"
trap - ERR
echo "Local snapshot created: $backup"
echo "Logical DB dump and media archive verified structurally only. Test restore and final write-quiesced snapshot still required."
