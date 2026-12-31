#!/usr/bin/env python3
"""Read only: compare exact Drizzle timestamp and SHA256 to current database ledger."""
import hashlib, json, pathlib, sys
def main():
    directory=pathlib.Path(sys.argv[1])
    try:
        journal=json.loads((directory/"meta/_journal.json").read_text())
        expected=[(hashlib.sha256((directory/(r["tag"]+".sql")).read_bytes()).hexdigest(),str(r["when"])) for r in journal["entries"]]
        actual=[tuple(line.strip().split("|")) for line in pathlib.Path(sys.argv[2]).read_text().splitlines() if line.strip()]
    except Exception:
        print("BLOCK: cannot read migration metadata",file=sys.stderr)
        return 1
    if sorted(actual)!=sorted(expected):
        print("BLOCK: live ledger differs in count, hash or timestamp; no release",file=sys.stderr)
        return 1
    print(f"PASS: {len(expected)} migrations match live ledger")
    return 0
if __name__=="__main__":sys.exit(main())
