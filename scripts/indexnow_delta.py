"""IndexNow public delta worker. Standard library, no CMS credentials."""
import hashlib
import json
import os
import re
import sqlite3
import sys
import time
import urllib.error
import urllib.request
import urllib.robotparser
import xml.etree.ElementTree as ET
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path

HOST = "vinfastvancanh.vn"
ROOT = "https://" + HOST
ENDPOINT = "https://api.indexnow.org/indexnow"
PUBLIC = re.compile(re.escape(ROOT) + r"/(?:xe|tin-tuc)/[a-z0-9]+(?:-[a-z0-9]+)*")
NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
BATCH = 10


class Stop(Exception):
    pass


def check(condition, message):
    if not condition:
        raise Stop(message)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def http(url, payload=None):
    request = urllib.request.Request(url, headers={"User-Agent": "VanCanh-PublicDelta/1.0"})
    if payload is not None:
        check(url == ENDPOINT, "endpoint")
        request.add_header("Content-Type", "application/json; charset=utf-8")
        request.data = json.dumps(payload).encode()
    try:
        response = urllib.request.build_opener(NoRedirect).open(request, timeout=8)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        headers = response.headers
        body = response.read(4_000_001) if response.status == 200 and payload is None else b""
        check(len(body) <= 4_000_000, "size")
        return (response.status, headers.get_content_type(), body.decode("utf-8-sig"),
                ",".join(headers.get_all("X-Robots-Tag", [])), headers.get("Retry-After", ""))


def sitemap(fetch):
    code, mime, raw, _, _ = fetch(ROOT + "/sitemap.xml")
    check(code == 200 and mime in ("application/xml", "text/xml") and "<!" not in raw, "sitemap")
    root = ET.fromstring(raw)
    check(root.tag == NS+"urlset" and len(root) <= 2002, "format")
    records, static = {}, set()
    for node in root:
        check(node.tag == NS+"url" and len(node.findall(NS+"loc")) == 1, "location")
        url = node.findtext(NS+"loc")
        if url in (ROOT, ROOT+"/", ROOT+"/tin-tuc"):
            static.add(url.rstrip("/"))
            continue
        check(PUBLIC.fullmatch(url) and len(url) <= 512 and url not in records, "nonpublic")
        stamp = datetime.fromisoformat(node.findtext(NS+"lastmod").replace("Z", "+00:00"))
        check(stamp.tzinfo is not None, "timezone")
        records[url] = stamp.timestamp()
    check(static == {ROOT, ROOT+"/tin-tuc"} and records, "incomplete")
    return records


class Page(HTMLParser):
    def __init__(self, article):
        super().__init__()
        self.region = "article" if article else "main"
        self.canonical, self.parts, self.robots = [], [], []
        self.depth = self.skip = self.headings = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a.get("href"))
        if tag == "meta":
            name = a.get("name", "").lower()
            if name in ("robots", "bingbot", "msnbot"):
                self.robots.append(a.get("content", ""))
            if name == "description":
                self.parts.append(a.get("content", ""))
        if tag == self.region:
            self.depth += 1
        if tag in ("script", "style", "nav", "form", "aside", "noscript"):
            self.skip += 1
        if self.depth and not self.skip:
            if tag == "h1":
                self.headings += 1
            if tag in ("a", "img"):
                self.parts.extend(a.get(k, "") for k in ("href", "src", "alt"))

    def handle_endtag(self, tag):
        if tag == self.region:
            self.depth -= 1
        if tag in ("script", "style", "nav", "form", "aside", "noscript"):
            self.skip -= 1

    def handle_data(self, data):
        if self.depth and not self.skip:
            self.parts.append(data)

    def digest(self, url, header):
        check(self.canonical == [url] and self.headings == 1 and not self.depth and not self.skip, "page")
        check(not re.search(r"\b(noindex|none)\b", " ".join([header]+self.robots), re.I), "robots")
        text = " ".join(" ".join(self.parts).split())
        text = re.sub(r"\b[0-9.,]+ lượt xem\b", "", text)
        check(len(text) >= 60, "empty")
        return hashlib.sha256(text.encode()).hexdigest()


def inspect(fetch, url, deleted):
    check(PUBLIC.fullmatch(url), "path")
    code, mime, raw, header, _ = fetch(url)
    if deleted:
        check(code in (404, 410), "deletion_unconfirmed")
        return None
    check(code == 200 and mime == "text/html", "unpublished")
    page = Page("/tin-tuc/" in url)
    page.feed(raw)
    page.close()
    return page.digest(url, header)


def run(args, env, fetch=http, now=time.time):
    check(args in (["init"], ["plan"], ["send"]), "use_init_plan_send")
    mode = args[0]
    if mode == "send":
        key = env.get("INDEXNOW_KEY", "")
        check(env.get("INDEXNOW_ENABLED") == "1" and re.fullmatch("[a-fA-F0-9]{32}", key), "disabled")
    path = Path(env["INDEXNOW_STATE"])
    check(path.is_absolute() and not path.is_symlink(), "state_path")
    db = sqlite3.connect(path.as_uri()+("?mode=rwc" if mode == "init" else "?mode=rw"),
                         uri=True, timeout=0, isolation_level=None)
    try:
        db.execute("BEGIN IMMEDIATE")
        if mode == "init":
            db.execute("CREATE TABLE IF NOT EXISTS snapshot(url TEXT PRIMARY KEY, stamp REAL, digest TEXT)")
            db.execute("CREATE TABLE IF NOT EXISTS control(id INTEGER PRIMARY KEY, until REAL)")
            check(not db.execute("SELECT 1 FROM control").fetchone(), "already_initialized")
        else:
            until, = db.execute("SELECT until FROM control WHERE id=1").fetchone()
            check(mode != "send" or now() >= until, "cooldown")
        old = {url: (stamp, digest) for url, stamp, digest in db.execute("SELECT * FROM snapshot")}
        check(mode == "init" or old, "empty_state")
        current = sitemap(fetch)
        removed = old.keys() - current.keys()
        check(len(removed) <= BATCH, "mass_removal_review")
        candidates = sorted(removed) + sorted(u for u in current
                                             if u not in old or current[u] != old[u][0])
        if mode != "init":
            check(len(candidates) <= max(20, len(old)//2), "mass_change_review")
        changed, verified = [], {}
        for url in candidates:
            if mode != "init" and len(changed) >= BATCH:
                break
            if url in old and url in current:
                check(current[url] >= old[url][0], "stale_sitemap")
            digest = inspect(fetch, url, url in removed)
            verified[url] = (current.get(url), digest)
            if mode != "init" and (url not in old or old[url][1] != digest):
                changed.append(url)
        print(json.dumps({"mode": mode, "checked": len(verified), "delta": len(changed),
                          "deleted": len(removed), "deferred": len(candidates)-len(verified)}))
        if mode == "plan":
            return 0
        if mode == "init":
            check(current == sitemap(fetch), "snapshot_changed")
            db.execute("INSERT INTO control VALUES(1,0)")
        elif changed:
            status, kind, rules, _, _ = fetch(ROOT+"/robots.txt")
            check(status == 200 and kind == "text/plain" and "user-agent:" in rules.lower(), "robots_file")
            # robotparser takes the first match. Fail closed on new exclusions
            # even if Allow: / comes first in the production file.
            for raw in rules.splitlines():
                field, _, value = raw.partition("#")[0].partition(":")
                if field.strip().lower() == "disallow":
                    check(value.strip() in ("", "/admin", "/login", "/api/"), "review_robots")
            policy = urllib.robotparser.RobotFileParser()
            policy.parse(rules.splitlines())
            check(all(policy.can_fetch("bingbot", url) for url in changed), "disallow")
            location = ROOT+"/"+key+".txt"
            code, mime, body, _, _ = fetch(location)
            check(code == 200 and mime == "text/plain" and body.strip() == key, "key_file")
            check(current == sitemap(fetch), "snapshot_changed")
            try:
                code, _, _, _, retry = fetch(ENDPOINT, dict(host=HOST, key=key, keyLocation=location,
                                                            urlList=changed))
            except Exception:
                db.execute("UPDATE control SET until=?", (now()+3600,))
                db.commit()
                raise Stop("unknown_delivery") from None
            print("IndexNow HTTP", code)
            if code not in (200, 202):
                delay = max(3600, int(retry) if re.fullmatch("[0-9]{1,8}", retry) else 0)
                db.execute("UPDATE control SET until=?", (now()+delay,))
                db.commit()
                raise Stop("submission_rejected")
            db.execute("UPDATE control SET until=?", (now()+300,))
        for url, (stamp, digest) in verified.items():
            if digest is None:
                db.execute("DELETE FROM snapshot WHERE url=?", (url,))
            else:
                db.execute("INSERT OR REPLACE INTO snapshot VALUES(?,?,?)", (url, stamp, digest))
        db.commit()
        return 0
    finally:
        db.close()


def main(args, env, fetch=http, now=time.time):
    try:
        return run(args, env, fetch, now)
    except Stop as exc:
        print("Stopped:", exc, file=sys.stderr)
    except Exception:
        print("Stopped: check state, network and public format", file=sys.stderr)
    return 2


if __name__ == "__main__":
    os.umask(0o077)
    sys.exit(main(sys.argv[1:], os.environ))
