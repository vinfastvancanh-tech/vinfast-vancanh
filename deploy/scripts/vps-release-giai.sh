#!/usr/bin/env bash
# Production release for the authorized private repository. Default is read-only check (no deploy).
set -euo pipefail
umask 077
root=/opt/vinfast-landing
mode=${1:---check}
target=${2:-}
remote=giai-release
case "$mode" in --check|--apply) ;; *) echo "Use --check or --apply with exact 40-character commit SHA." >&2; exit 2;; esac
[[ "$target" =~ ^[a-f0-9]{40}$ ]] || { echo "Exact commit SHA required." >&2; exit 2; }
cd "$root"
[[ -f .env && -s .env ]] || { echo "Missing active .env; stop." >&2; exit 1; }
[[ -z "$(git status --porcelain --untracked-files=no)" ]] || { echo "Tracked local changes present. Reconcile them before release." >&2; exit 1; }
if git ls-files --error-unmatch .env >/dev/null 2>&1; then echo ".env tracked in Git; stop." >&2; exit 1; fi
url=$(git remote get-url "$remote" 2>/dev/null || true)
case "$url" in
  https://github.com/fanstung/vinfast-landing.git|git@github.com:fanstung/vinfast-landing.git) ;;
  *) echo "Configure giai-release remote with read-only access to fanstung/vinfast-landing. No credentials in URL." >&2; exit 1 ;;
esac
# Git fetch changes only local Git objects, not the deployed checkout or services.
git fetch --no-tags "$remote" main
actual=$(git rev-parse FETCH_HEAD)
[[ "$actual" == "$target" ]] || { echo "Remote main changed: stop and verify the requested commit." >&2; exit 1; }
if git cat-file -e "$target:.env" 2>/dev/null; then echo "Target unexpectedly tracks .env; stop." >&2; exit 1; fi
project=$(docker inspect --format '{{index .Config.Labels "com.docker.compose.project"}}' vinfast-app 2>/dev/null || true)
[[ "$project" =~ ^[a-z0-9][a-z0-9_-]*$ ]] || { echo "Cannot identify active Compose project; stop." >&2; exit 1; }
curl --fail --silent --show-error --max-time 10 http://127.0.0.1:3001/api/health >/dev/null
echo "Existing app health passed."
# Evaluate target config with existing project directory and environment without checking it out.
tmp=$(mktemp -d)
trap 'rm -f "$tmp/base.yml" "$tmp/prod.yml" "$tmp/check.py"; rmdir "$tmp"' EXIT
git show "$target:docker-compose.yml" > "$tmp/base.yml"
git show "$target:deploy/docker-compose.prod.yml" > "$tmp/prod.yml"
git show "$target:deploy/scripts/check-production-compose.py" > "$tmp/check.py"
docker compose --project-directory "$root" --env-file "$root/.env" -p "$project"   -f "$tmp/base.yml" -f "$tmp/prod.yml" config --format json | python3 "$tmp/check.py"
prev=$(git rev-parse HEAD)
echo "Validated target $target (current $prev)."
if [[ "$mode" == "--check" ]]; then
  echo "Check only; no deployment performed."
  exit 0
fi
# Explicit --apply; preserve current volumes, .env, repo and image.
mkdir -p "$root/backups"
exec 9>"$root/backups/.release.lock"
flock -n 9 || { echo "Another release is running; stop." >&2; exit 1; }
oldImage=$(docker inspect --format '{{.Image}}' vinfast-app)
[[ "$oldImage" == sha256:* ]]
tag="vinfast-landing:rollback-$(date -u +%Y%m%dT%H%M%SZ)"
docker image tag "$oldImage" "$tag"
backup="$root/backups/release-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$backup"
# Use the active Compose project to locate Postgres. Never dump secrets to stdout.
pg=$(docker compose --project-directory "$root" --env-file "$root/.env" -p "$project" -f docker-compose.yml -f deploy/docker-compose.prod.yml ps -q postgres)
[[ -n "$pg" ]]
docker exec "$pg" pg_dump -U vinfast -d vinfast -Fc > "$backup/postgres.dump"
[[ -s "$backup/postgres.dump" ]]
docker exec -i "$pg" pg_restore -l < "$backup/postgres.dump" >/dev/null
printf '%s\n%s\n%s\n' "$prev" "$target" "$tag" > "$backup/release-info.txt"
echo "Database backup verified. Prior image preserved."
git switch --detach "$target"
compose=(docker compose --project-directory "$root" --env-file "$root/.env" -p "$project" -f docker-compose.yml -f deploy/docker-compose.prod.yml)
# Build while the old container continues to serve. No migration file added by Giai.
if ! "${compose[@]}" build app; then
  git switch --detach "$prev"
  echo "Build failed; live app left unchanged." >&2
  exit 1
fi
# Recheck current DB and Redis without replacing them, no --volumes, no database reset.
cron_running=$(docker inspect --format '{{.State.Running}}' vinfast-cron 2>/dev/null || true)
newImage=$(docker image inspect --format '{{.Id}}' vinfast-landing:local)
"${compose[@]}" up -d --no-build --no-deps app
[[ "$(docker inspect --format '{{.Image}}' vinfast-app)" == "$newImage" ]] || { echo "Running image does not match built image." >&2; exit 1; }
healthy=false
for _ in $(seq 1 60); do
  if curl --fail --silent --max-time 3 http://127.0.0.1:3001/api/health >/dev/null; then healthy=true; break; fi
  sleep 5
done
if [[ "$healthy" != true ]]; then
  echo "App health failed. Keep database unchanged; use prior image $tag and commit $prev with operator review." >&2
  echo "Backup: $backup" >&2
  exit 1
fi
"${compose[@]}" up -d --no-build --no-deps worker
if [[ "$cron_running" == true ]]; then
  "${compose[@]}" --profile cron up -d --no-build --no-deps cron
fi
echo "Release started and app health passed. Verify public SEO, form, CMS and worker logs."
echo "Deployed commit: $target; rollback commit: $prev; rollback image: $tag"
