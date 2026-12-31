#!/usr/bin/env python3
"""Validate rendered Compose JSON against live inspection. Never print secrets."""
import json
import re
import sys

VOLUMES = {
    "app": {"/app/uploads": "vinfast_uploads", "/app/backups": "vinfast_backups"},
    "worker": {"/app/uploads": "vinfast_uploads", "/app/backups": "vinfast_backups"},
    "postgres": {"/var/lib/postgresql/data": "vinfast_pg"},
    "redis": {"/data": "vinfast_redis"},
}

def check(mode, config, inspected, project):
    errors = []
    services = config.get("services", {})
    volumes = config.get("volumes", {})
    actual = {c.get("Config", {}).get("Labels", {}).get("com.docker.compose.service"): c for c in inspected}
    if config.get("name") != project:
        errors.append("project mismatch")
    if mode == "stage" and not project.startswith("vf-stage-"):
        errors.append("staging project must start vf-stage-")
    if mode == "production" and project.startswith("vf-stage-"):
        errors.append("production cannot use staging project")
    required = VOLUMES if mode == "production" else {k: v for k,v in VOLUMES.items() if k != "worker"}
    if set(services) - ({"app", "postgres", "redis", "worker", "cron"} if mode == "production" else {"app", "postgres", "redis"}):
        errors.append("unexpected service")
    for name, expected in required.items():
        if name not in services:
            errors.append("missing service " + name)
            continue
        svc = services[name]
        mounts = {v["target"]: v for v in svc.get("volumes", []) if isinstance(v, dict)}
        for destination, source in expected.items():
            v = mounts.get(destination, {})
            if v.get("type") != "volume" or v.get("source") != source:
                errors.append(f"{name}: invalid mount {destination}")
            descriptor = volumes.get(source, {})
            volume_name = descriptor.get("name")
            if not volume_name or volume_name != f"{project}_{source}" or descriptor.get("external"):
                errors.append(f"{name}: invalid volume name or external volume {source}")
            if mode == "production":
                prior = next((m for m in actual.get(name, {}).get("Mounts", []) if m.get("Destination") == destination), {})
                if prior.get("Type") != "volume" or prior.get("Name") != volume_name:
                    errors.append(f"{name}: live volume identity mismatch {destination}")
            else:
                pvolumes = {m.get("Name") for c in inspected for m in c.get("Mounts", []) if m.get("Type") == "volume"}
                if volume_name in pvolumes:
                    errors.append(f"{name}: staging would reuse production volume")
        for target, v in mounts.items():
            if target not in expected:
                if not (mode == "production" and name == "app" and target == "/app/drizzle" and v.get("read_only") and v.get("type") == "bind" and re.fullmatch(r"/opt/vinfast-releases/[^/]+/drizzle", v.get("source",""))):
                    errors.append(f"{name}: unexpected mount {target}")
        ports = svc.get("ports") or []
        if name == "app":
            expected_port = "3001" if mode == "production" else "13001"
            if len(ports) != 1 or not isinstance(ports[0], dict):
                errors.append("app expected exactly one loopback port")
            else:
                p = ports[0]
                if p.get("host_ip") != "127.0.0.1" or str(p.get("published")) != expected_port or str(p.get("target")) != "3000" or p.get("protocol","tcp") != "tcp":
                    errors.append("app port unsafe")
        elif ports:
            errors.append(name + " publishes ports")
        if mode == "stage":
            if svc.get("container_name"):
                errors.append("stage fixed container_name not allowed")
            if svc.get("network_mode") or svc.get("privileged") or svc.get("devices"):
                errors.append("stage unsupported privileged/network configuration")
            if set(svc.get("networks") or {}) != {"isolated"}:
                errors.append("stage service must use isolated network only")
    env=services.get("app", {}).get("environment") or {}
    if str(env.get("RUN_DB_SEED","")).lower() != "false":
        errors.append("database seed must be false")
    if mode == "production":
        for name in ("app", "worker"):
            if not re.fullmatch(r"vinfast-landing:[0-9a-f]{40}", services.get(name,{}).get("image","")):
                errors.append(name + " must pin exact SHA tag")
        for key, exp in {"APP_URL":"https://vinfastvancanh.vn","NEXT_PUBLIC_APP_URL":"https://vinfastvancanh.vn","BETTER_AUTH_URL":"https://admin.vinfastvancanh.vn","ALLOW_PUBLIC_SIGNUP":"false","SEO_INDEXING_ENABLED":"true","SEO_CANONICAL_URL":"https://vinfastvancanh.vn","ADMIN_PUBLIC_HOST":"admin.vinfastvancanh.vn"}.items():
            if str(env.get(key,"")).lower() != exp:
                errors.append("production variable missing/wrong: " + key)
        for key in ("BETTER_AUTH_SECRET","LANDING_API_KEY"):
            val=str(env.get(key,""))
            if len(val)<20 or "placeholder" in val.lower() or "change" in val.lower():
                errors.append("production secret configuration invalid: " + key)
    else:
        if not re.fullmatch(r"vinfast-landing:[0-9a-f]{40}", services.get("app",{}).get("image","")):
            errors.append("staging requires SHA-tagged candidate image")
        n=config.get("networks",{}).get("isolated",{})
        if set(config.get("networks",{})) != {"isolated"} or not n.get("internal") or n.get("external") or n.get("name") != f"{project}_isolated":
            errors.append("staging network must be private and project-specific")
        if str(env.get("SEO_INDEXING_ENABLED","")).lower() != "false":
            errors.append("staging indexing must be disabled")
        if str(env.get("DATABASE_URL","")) != "postgresql://stage:stage-local-os-only@postgres:5432/stage":
            errors.append("staging DB URL not isolated")
        if str(env.get("REDIS_URL","")) != "redis://redis:6379":
            errors.append("staging Redis URL not isolated")
        if any(env.get(key) for key in ("RCLONE_REMOTE","SMTP_HOST","NEXT_PUBLIC_GA4_MEASUREMENT_ID","GOOGLE_APPLICATION_CREDENTIALS")):
            errors.append("staging external integration not disabled")
    return errors

def main():
    if len(sys.argv) != 5 or sys.argv[1] not in ("production","stage"):
        return 2
    mode, configpath, inspectpath, project=sys.argv[1:]
    try:
        with open(configpath) as f:
            config=json.load(f)
        with open(inspectpath) as f:
            inspected=json.load(f)
        errors=check(mode,config,inspected,project)
    except Exception:
        print("BLOCK: invalid input or unresolved Compose config",file=sys.stderr)
        return 2
    for e in errors:
        print("BLOCK: "+e,file=sys.stderr)
    if errors:
        return 1
    print("PASS: Compose identity and isolation checks")
    return 0
if __name__=="__main__":
    sys.exit(main())
