#!/usr/bin/env python3
"""Read-only SEO release gate. Python 3 stdlib. Never sends a contact form.
Run before and after release:
  python3 scripts/geo-release-gate.py https://vinfastvancanh.vn --output before.json
  python3 scripts/geo-release-gate.py https://vinfastvancanh.vn --against before.json --output after.json
When adding intentional URLs, pass --allow-added. Removing old URLs always fails.
For a staging run with production canonical URLs, explicitly set --canonical-origin.
Snapshot contains only public paths, counts, checks and no page body or customer data.
Exit 0 = passed, 1 = failed; no guarantee of indexing, real crawler access or form submission.
"""
import argparse
import concurrent.futures
import datetime
import hashlib
import json
import sys
from html.parser import HTMLParser
from urllib.parse import urlsplit, urljoin
from urllib.request import Request, build_opener, HTTPRedirectHandler
from xml.etree import ElementTree as ET

MAX_BYTES = 6 * 1024 * 1024

def origin(url):
    p = urlsplit(url)
    if p.scheme != "https" or not p.hostname or p.username or p.password or p.query or p.fragment or p.path not in ("", "/"):
        raise ValueError("expected a bare HTTPS origin")
    return p.scheme + "://" + p.netloc

def path_of(url, expected_origin):
    p = urlsplit(url)
    if p.scheme + "://" + p.netloc != expected_origin or p.query or p.fragment or (p.path and not p.path.startswith("/")):
        raise ValueError("non-canonical or off-origin URL")
    return p.path.rstrip("/") or "/"

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def get(url, timeout=14):
    req = Request(url, headers={"User-Agent": "VinFast-VanCanh-ReleaseGate/1.0", "Accept-Encoding": "identity"}, method="GET")
    with build_opener(NoRedirect()).open(req, timeout=timeout) as r:
        body = r.read(MAX_BYTES + 1)
        if len(body) > MAX_BYTES:
            raise ValueError("response exceeds limit")
        return r.status, dict((k.lower(), v) for k,v in r.headers.items()), body

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.h1 = self.phone = self.maps = 0
        self.canonical = []
        self.robots = []
        self.og_images = []
        self.ids = set()
        self.labels = []
        self.jsonld = []
        self.collect = None
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == "h1": self.h1 += 1
        if d.get("id"): self.ids.add(d["id"])
        if tag == "label" and d.get("for"): self.labels.append(d["for"])
        if tag == "link" and "canonical" in (d.get("rel") or "").lower().split(): self.canonical.append(d.get("href",""))
        if tag == "meta":
            if (d.get("name") or "").lower() in ("robots","googlebot","bingbot"):
                self.robots.append(d.get("content",""))
            if d.get("property") == "og:image" and d.get("content"): self.og_images.append(d["content"])
        if tag == "a":
            h = d.get("href") or ""
            if h.lower().startswith("tel:"): self.phone += 1
            if "google.com/maps" in h or "maps.app.goo.gl" in h: self.maps += 1
        if tag == "script" and d.get("type") == "application/ld+json": self.collect = []
    def handle_data(self, data):
        if self.collect is not None: self.collect.append(data)
    def handle_endtag(self, tag):
        if tag == "script" and self.collect is not None:
            self.jsonld.append("".join(self.collect))
            self.collect = None

def types(obj):
    if isinstance(obj, dict):
        t = obj.get("@type", [])
        yield from ([t] if isinstance(t,str) else t if isinstance(t,list) else [])
        for v in obj.values(): yield from types(v)
    elif isinstance(obj,list):
        for v in obj: yield from types(v)

def sitemap_paths(body, canonical):
    root = ET.fromstring(body)
    if root.tag.split("}")[-1] != "urlset": raise ValueError("expected sitemap urlset")
    paths = [path_of((e.text or "").strip(),canonical) for e in root.iter() if e.tag.split("}")[-1]=="loc"]
    if not paths or len(paths)!=len(set(paths)): raise ValueError("empty or duplicate sitemap URLs")
    return sorted(paths)

def inspect_html(body, headers, path, canonical):
    p=Page(); p.feed(body.decode("utf-8",errors="strict")); errs=[]; found=set()
    if p.h1!=1: errs.append("H1 count not 1")
    try:
        if len(p.canonical)!=1 or path_of(p.canonical[0],canonical)!=path: errs.append("canonical mismatch")
    except ValueError: errs.append("canonical mismatch")
    if any("noindex" in x.lower() for x in p.robots+[headers.get("x-robots-tag","")]): errs.append("noindex")
    for s in p.jsonld:
        try: found.update(types(json.loads(s)))
        except (ValueError,TypeError): errs.append("invalid JSON-LD")
    is_product=path.startswith("/xe/"); is_article=path.startswith("/tin-tuc/")
    if is_product and "Product" not in found: errs.append("missing Product schema")
    if is_article and not found.intersection({"Article","NewsArticle","BlogPosting"}): errs.append("missing Article schema")
    if (is_product or is_article) and not p.og_images: errs.append("missing OG image")
    return {"h1":p.h1,"types":sorted(str(x) for x in found),"phone_links":p.phone,"maps_links":p.maps,
            "unmatched_labels":sorted(set(p.labels)-p.ids),"og_images":p.og_images,"errors":errs}

def scan_page(path, site, canonical):
    try:
        status, headers, body=get(site+path)
        if status!=200 or "text/html" not in headers.get("content-type",""): raise ValueError("not HTTP200 HTML")
        return inspect_html(body,headers,path,canonical)
    except Exception as e:
        return {"errors":[type(e).__name__+": "+str(e)[:160]]}

def compare(before, after, allow_added):
    errors=[]
    old=set(before["pages"]); new=set(after["pages"])
    for x in sorted(old-new): errors.append("removed URL "+x)
    if not allow_added:
        for x in sorted(new-old): errors.append("unexpected new URL "+x)
    for x in sorted(old&new):
        a,b=before["pages"][x],after["pages"][x]
        if a.get("errors"): errors.append("baseline has errors "+x); continue
        if b.get("errors"): continue
        for field in ("phone_links","maps_links"):
            if b.get(field,0)<a.get(field,0): errors.append("lost "+field+" "+x)
        if set(b.get("unmatched_labels",[]))-set(a.get("unmatched_labels",[])): errors.append("new unmatched label "+x)
        if set(a.get("types",[]))-set(b.get("types",[])): errors.append("lost schema type "+x)
        if a.get("og_images") and not b.get("og_images"): errors.append("lost OG image "+x)
    return errors

def selftest():
    root="https://example.test"
    good=b'<html><head><link rel="canonical" href="https://example.test/xe/a"><meta name="robots" content="index,follow"><meta property="og:image" content="https://example.test/p.jpg"><script type="application/ld+json">{"@type":"Product"}</script></head><body><h1>A</h1><a href="tel:000">call</a><label for="a">Label</label><input id="a"></body></html>'
    a=inspect_html(good,{},"/xe/a",root); assert not a["errors"] and a["phone_links"]==1 and not a["unmatched_labels"]
    for bad in (good.replace(b"<h1>A</h1>",b""),good.replace(b"index,follow",b"noindex"),good.replace(b'"Product"',b'BROKEN'),good.replace(b"/xe/a",b"/xe/b")):
        assert inspect_html(bad,{},"/xe/a",root)["errors"]
    assert inspect_html(good,{"x-robots-tag":"noindex"},"/xe/a",root)["errors"]
    before={"pages":{"/xe/a":a}}
    assert compare(before,before,False)==[]
    assert compare(before,{"pages":{}},False)
    added={"pages":{"/xe/a":a,"/extra":a}}
    assert compare(before,added,False) and compare(before,added,True)==[]
    assert compare(before,{"pages":{"/xe/a":dict(a,phone_links=0)}},False)
    assert compare(before,{"pages":{"/xe/a":dict(a,unmatched_labels=["missing"])}},False)
    assert path_of("https://example.test", root)=="/"
    assert sitemap_paths(b'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://example.test/</loc></url></urlset>',root)==["/"]
    try: sitemap_paths(b'<urlset><url><loc>https://other.test/</loc></url></urlset>',root)
    except ValueError: pass
    else: raise AssertionError("off-origin not rejected")
    print("PASS: positive/negative HTML, robots, schema, snapshot and origin fixtures")

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("site",nargs="?"); ap.add_argument("--canonical-origin"); ap.add_argument("--output"); ap.add_argument("--against")
    ap.add_argument("--allow-added",action="store_true"); ap.add_argument("--selftest",action="store_true")
    args=ap.parse_args()
    if args.selftest: selftest(); return 0
    if not args.site or not args.output: ap.error("site and --output required")
    site=origin(args.site); canonical=origin(args.canonical_origin or args.site)
    _,_,body=get(site+"/sitemap.xml"); paths=sitemap_paths(body,canonical)
    if len(paths)>500: raise ValueError("over 500 URLs: split scope")
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        rows=dict(zip(paths,pool.map(lambda p:scan_page(p,site,canonical),paths)))
    # Only same-origin OG media is tested. Never request third-party image hosts.
    # On staging, rewrite canonical media host to staging. No external URLs or credentials.
    image_paths={}
    for path,row in rows.items():
        og_images = row.pop("og_images", [])
        for img in og_images:
            try:
                parsed=urlsplit(urljoin(canonical+path,img))
                if parsed.scheme+"://"+parsed.netloc!=canonical: continue
                k=parsed.path+("?" + parsed.query if parsed.query else "")
                if k.startswith("/api/media/") or k.startswith("/images/") or k.startswith("/_next/"):
                    image_paths.setdefault(k,set()).add(path)
            except ValueError: continue
        # Preserve count without storing raw third-party URL values.
        row["og_images"]=bool(og_images)
    def scan_asset(k):
        try:
            _,h,b=get(site+k)
            return h.get("content-type","").startswith("image/") and bool(b)
        except Exception: return False
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        assets=dict(zip(image_paths,pool.map(scan_asset,image_paths)))
    for k,ok in assets.items():
        if not ok:
            for path in image_paths[k]: rows[path]["errors"].append("same-origin OG image unreachable")
    errors=[p+": "+e for p,row in rows.items() for e in row["errors"]]
    snapshot={"format":1,"checked_utc":datetime.datetime.now(datetime.timezone.utc).isoformat(),
             "canonical_origin":canonical,"url_count":len(paths),"url_sha256":hashlib.sha256(("\n".join(canonical+p for p in paths)+"\n").encode()).hexdigest(),
             "asset_count":len(assets),"assets_pass":sum(assets.values()),"pages":rows,"errors":errors}
    if args.against:
        with open(args.against,encoding="utf-8") as f: before=json.load(f)
        if before.get("format")!=1 or before.get("canonical_origin")!=canonical: raise ValueError("incompatible baseline")
        errors.extend(compare(before,snapshot,args.allow_added))
    with open(args.output,"w",encoding="utf-8") as f: json.dump(snapshot,f,ensure_ascii=False,indent=2)
    print(json.dumps({"urls":len(paths),"assets_pass":sum(assets.values()),"assets_checked":len(assets),"errors":len(errors),"url_sha256":snapshot["url_sha256"],"examples":errors[:12]},ensure_ascii=False))
    return int(bool(errors))

if __name__=="__main__":
    try: sys.exit(main())
    except Exception as e: print(type(e).__name__+": "+str(e)[:200],file=sys.stderr); sys.exit(1)
