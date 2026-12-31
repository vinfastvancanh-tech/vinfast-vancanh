#!/usr/bin/env python3
"""Validate rendered Compose config locally; do not print env/secrets."""
import json
import sys

def check(config):
    services=config.get("services",{})
    problems=[]
    for name in ("app","postgres","redis","worker"):
        if name not in services:
            problems.append(f"Missing required service {name}.")
    if problems:
        return problems
    app=services["app"]
    ports=app.get("ports") or []
    if len(ports)!=1 or not isinstance(ports[0],dict):
        problems.append("Expected exactly one resolved app port (127.0.0.1:3001 -> 3000).")
    else:
        p=ports[0]
        if str(p.get("host_ip",""))!="127.0.0.1" or str(p.get("published"))!="3001" or str(p.get("target"))!="3000" or p.get("protocol","tcp")!="tcp":
            problems.append("App port is not restricted to 127.0.0.1:3001 -> 3000.")
    for name in ("postgres","redis","worker","cron"):
        if services.get(name,{}).get("ports"):
            problems.append(f"{name} must not publish any port.")
    for name in ("app","worker"):
        expected={"/app/uploads":"vinfast_uploads","/app/backups":"vinfast_backups"}
        volumes={v.get("target"):v.get("source") for v in services[name].get("volumes",[]) if isinstance(v,dict)}
        for target,source in expected.items():
            if volumes.get(target)!=source:
                problems.append(f"{name} missing required named volume {source}.")
    for name,target,source in (("postgres","/var/lib/postgresql/data","vinfast_pg"),("redis","/data","vinfast_redis")):
        vols={v.get("target"):v.get("source") for v in services[name].get("volumes",[]) if isinstance(v,dict)}
        if vols.get(target)!=source:
            problems.append(f"{name} missing required named volume {source}.")
    env=app.get("environment") or {}
    for key,value in {
        "APP_URL":"https://vinfastvancanh.vn",
        "NEXT_PUBLIC_APP_URL":"https://vinfastvancanh.vn",
        "SEO_CANONICAL_URL":"https://vinfastvancanh.vn",
        "SEO_INDEXING_ENABLED":"true",
        "BETTER_AUTH_URL":"https://admin.vinfastvancanh.vn",
        "ADMIN_PUBLIC_HOST":"admin.vinfastvancanh.vn",
        "ALLOW_PUBLIC_SIGNUP":"false",
        "RUN_DB_SEED":"false",
    }.items():
        if str(env.get(key,"")).strip().casefold()!=value:
            problems.append(f"Set/verify production variable {key}.")
    for key in ("BETTER_AUTH_SECRET","LANDING_API_KEY"):
        value=str(env.get(key,"")).strip()
        if len(value)<20 or "placeholder" in value.lower() or "change" in value.lower():
            problems.append(f"Set a non-default production secret for {key}.")
    # Do not print any value from the rendered configuration.
    return problems
def main():
    try:
        errors=check(json.load(sys.stdin))
    except Exception:
        print("Unable to parse rendered Compose configuration.",file=sys.stderr)
        return 2
    if errors:
        for line in errors: print("BLOCK: "+line,file=sys.stderr)
        return 1
    print("PASS: loopback-only app port, private DB/Redis, named volumes, production configuration.")
    return 0
if __name__=="__main__":raise SystemExit(main())
