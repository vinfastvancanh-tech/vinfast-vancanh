"""No production traffic. Run with python3 scripts/test_indexnow_delta.py."""
import contextlib
import io
import re
import sqlite3
import unittest
from unittest.mock import patch
import indexnow_delta as app

ROOT = "https://dealer.invalid"
ARTICLE = ROOT+"/tin-tuc/fixture"
CAR = ROOT+"/xe/test"
ENDPOINT = "https://index.invalid/indexnow"
KEY = "a"*32


class Delta(unittest.TestCase):
    def setUp(self):
        uri = "file:delta?mode=memory&cache=shared"
        connect = sqlite3.connect
        keeper = connect(uri, uri=True)
        self.addCleanup(keeper.close)
        def memory(*args, **kwargs):
            return connect(uri, **kwargs)
        for mock in [patch.object(app.sqlite3, "connect", memory),
                     patch.multiple(app, HOST="dealer.invalid", ROOT=ROOT, ENDPOINT=ENDPOINT,
                                    PUBLIC=re.compile(re.escape(ROOT)+r"/(?:xe|tin-tuc)/[a-z0-9]+(?:-[a-z0-9]+)*")),
                     patch.object(app.urllib.request, "build_opener", side_effect=AssertionError("network"))]:
            mock.start()
            self.addCleanup(mock.stop)
        self.clock = 10000
        self.env = dict(INDEXNOW_STATE="/fake/state", INDEXNOW_ENABLED="1", INDEXNOW_KEY=KEY)
        self.items = {ARTICLE: 1, CAR: 1}
        self.body = {}
        self.posts = []
        self.responses = {}
        self.status = 200
        self.views = 1
        self.call("init")
        self.assertFalse(self.posts)

    def fetch(self, url, payload=None):
        if url in self.responses:
            return self.responses[url]
        if url == ENDPOINT:
            self.posts.append(payload)
            if self.status == 0:
                raise TimeoutError()
            return self.status, "", "", "", "7200"
        if url == ROOT+"/robots.txt":
            return 200, "text/plain", "User-agent: *\nAllow: /\nDisallow: /admin", "", ""
        if url == ROOT+"/"+KEY+".txt":
            return 200, "text/plain", KEY+"\n", "", ""
        if url == ROOT+"/sitemap.xml":
            entries = "".join(f"<url><loc>{u}</loc><lastmod>2026-01-{day:02}T00:00:00Z</lastmod></url>"
                              for u, day in self.items.items())
            return (200, "application/xml", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                    f"<url><loc>{ROOT}/</loc></url><url><loc>{ROOT}/tin-tuc</loc></url>{entries}</urlset>", "", "")
        if url not in self.items:
            return 404, "text/html", "", "", ""
        body = self.body.get(url, "sample "*15)
        return (200, "text/html", f'<link rel="canonical" href="{url}"><main><article>'
                f'<h1>Demo</h1>{body} {self.views} lượt xem</article></main>', "", "")

    def call(self, mode, expected=0):
        stream = io.StringIO()
        with contextlib.redirect_stdout(stream), contextlib.redirect_stderr(stream):
            code = app.main([mode], self.env, self.fetch, lambda: self.clock)
        self.assertEqual(code, expected, stream.getvalue())
        self.assertNotIn(KEY, stream.getvalue())

    def test_publish_edit_remove_and_replay(self):
        new = ROOT+"/tin-tuc/new"
        self.items[new] = 2
        self.items[CAR] = 2
        self.body[CAR] = "changed "*15
        del self.items[ARTICLE]
        self.call("plan")
        self.assertFalse(self.posts)
        self.status = 202
        self.call("send")
        self.assertEqual(self.posts, [dict(host="dealer.invalid", key=KEY, keyLocation=ROOT+"/"+KEY+".txt",
                                          urlList=[ARTICLE, new, CAR])])
        self.call("send", 2)
        self.clock += 301
        self.call("send")
        self.assertEqual(len(self.posts), 1)

    def test_noop(self):
        self.items[ARTICLE] = 2
        self.views = 999
        self.call("send")
        self.call("send")
        self.call("init", 2)
        self.assertFalse(self.posts)

    def test_scope(self):
        for bad in ("/admin", "/api/x", "/xe/../admin", "/tin-tuc/a?q=1", "/tin-tuc/a#x",
                    "/xe/%2F", "/xe/a/b", "/login", ".other.invalid/xe/fake"):
            self.items[ROOT+bad] = 2
            self.call("send", 2)
            del self.items[ROOT+bad]
        self.assertFalse(self.posts)

    def test_incomplete_or_private(self):
        original = self.fetch(ARTICLE)
        del self.items[ARTICLE]
        for code in (200, 302, 403, 500):
            self.responses[ARTICLE] = (code, *original[1:])
            self.call("send", 2)
        self.items[ARTICLE] = 2
        for html, header in [(original[2], "noindex"), (original[2].replace(ARTICLE, CAR), ""),
                             ('<meta name="robots" content="noindex">'+original[2], "")]:
            self.responses[ARTICLE] = (200, "text/html", html, header, "")
            self.call("send", 2)
        self.assertFalse(self.posts)

    def test_guard(self):
        self.items[ROOT+"/xe/new"] = 2
        self.env["INDEXNOW_ENABLED"] = "0"
        self.call("send", 2)
        self.env["INDEXNOW_ENABLED"] = "1"
        self.responses[ROOT+"/"+KEY+".txt"] = (200, "text/plain", "wrong", "", "")
        self.call("send", 2)
        self.responses = {ROOT+"/robots.txt": (200, "text/plain", "User-agent: *\nAllow: /\nDisallow: /xe/", "", "")}
        self.call("send", 2)
        self.assertFalse(self.posts)

    def test_sitemap_race_and_draft(self):
        draft = ROOT+"/tin-tuc/never-public"
        self.body[draft] = "fake draft"
        self.call("send")
        self.assertFalse(self.posts)
        self.items[CAR] = 3
        self.body[CAR] = "public edit "*10
        fetch = self.fetch
        def changing(url, payload=None):
            if url == CAR:
                self.items[CAR] = 4
            return fetch(url, payload)
        self.fetch = changing
        self.call("send", 2)
        self.assertFalse(self.posts)
        self.call("send")
        self.assertEqual(self.posts[0]["urlList"], [CAR])

    def test_backoff(self):
        self.items[ROOT+"/xe/new"] = 2
        for status, delay in [(429, 7200), (0, 3600)]:
            self.status = status
            self.call("send", 2)
            self.clock += delay-1
            self.call("send", 2)
            self.clock += 2
        self.status = 200
        self.call("send")
        self.assertEqual(len(self.posts), 3)
        self.assertEqual(self.posts[0], self.posts[-1])

    def test_limit(self):
        self.items.update({ROOT+f"/xe/new-{i}": 2 for i in range(12)})
        self.call("send")
        self.clock += 301
        self.call("send")
        self.assertEqual([len(p["urlList"]) for p in self.posts], [10, 2])
        self.assertEqual(len(set(sum((p["urlList"] for p in self.posts), []))), 12)


if __name__ == "__main__":
    unittest.main()
