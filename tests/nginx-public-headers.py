"""Local TLS smoke test. Run with python3 tests/nginx-public-headers.py."""
import http.client
import os
from pathlib import Path
import socket
import ssl
import subprocess
import tempfile
import time
import unittest


SNIPPET = Path(__file__).resolve().parents[1] / "deploy/nginx/public-https-headers.snippet"
NGINX = os.environ.get("NGINX_BIN", "nginx")
HOST = "vinfastvancanh.vn"
PATHS = ["/", "/xe/evo", "/tin-tuc", "/api/health", "/robots.txt", "/sitemap.xml"]
EXISTING = {"X-Frame-Options": "DENY", "X-Content-Type-Options": "nosniff",
            "Referrer-Policy": "strict-origin-when-cross-origin"}
ADDED = {"Strict-Transport-Security": "max-age=300",
         "Permissions-Policy": "camera=(), microphone=()"}


def config(plain, tls, backend):
    upstream = "\n".join(f'add_header {k} "{v}" always;' for k, v in EXISTING.items())
    return f"""
daemon off;
master_process off;
pid nginx.pid;
error_log stderr;
events {{}}
http {{
    access_log off;
    client_body_temp_path body;
    proxy_temp_path proxy;
    fastcgi_temp_path fastcgi;
    uwsgi_temp_path uwsgi;
    scgi_temp_path scgi;
    ssl_certificate cert.pem;
    ssl_certificate_key key.pem;
    server {{
        listen 127.0.0.1:{plain};
        server_name {HOST};
        return 301 https://{HOST}$request_uri;
    }}
    server {{
        listen 127.0.0.1:{tls} ssl;
        server_name {HOST};
        include "{SNIPPET}";
        location / {{ proxy_pass http://127.0.0.1:{backend}; }}
        location = /edge-error {{ return 503; }}
    }}
    server {{
        listen 127.0.0.1:{tls} ssl;
        server_name admin.test;
        return 200 "control";
    }}
    server {{
        listen 127.0.0.1:{backend};
        {upstream}
        location = /tin-tuc {{ add_header X-Nextjs-Cache HIT; {upstream}
            return 200 "$request_uri"; }}
        location = /missing {{ return 404; }}
        location / {{ return 200 "$request_uri"; }}
    }}
}}
"""


class EdgeHeaders(unittest.TestCase):
    def test_public_tls_only(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes",
                            "-days", "1", "-subj", "/CN=localhost", "-addext",
                            "subjectAltName=IP:127.0.0.1", "-keyout", "key.pem",
                            "-out", "cert.pem"], cwd=root, stderr=subprocess.PIPE, check=True)
            ctx = ssl.create_default_context(cafile=str(root / "cert.pem"))
            sockets = [socket.socket() for _ in range(3)]
            try:
                for sock in sockets:
                    sock.bind(("127.0.0.1", 0))
                plain, tls, backend = [s.getsockname()[1] for s in sockets]
            finally:
                for sock in sockets:
                    sock.close()
            (root / "nginx.conf").write_text(config(plain, tls, backend))
            cmd = [NGINX, "-p", str(root) + "/", "-c", "nginx.conf", "-e", "stderr"]
            subprocess.run(cmd + ["-t"], check=True)
            proc = subprocess.Popen(cmd)
            try:
                for _ in range(100):
                    if proc.poll() is not None:
                        self.fail("Nginx stopped")
                    try:
                        with socket.create_connection(("127.0.0.1", plain), timeout=0.2):
                            break
                    except OSError:
                        time.sleep(0.02)
                else:
                    self.fail("Nginx did not start")

                def get(path, secure=True, host=HOST):
                    conn = (http.client.HTTPSConnection("127.0.0.1", tls, context=ctx, timeout=4)
                            if secure else http.client.HTTPConnection("127.0.0.1", plain, timeout=4))
                    try:
                        conn.request("GET", path, headers={"Host": host})
                        res = conn.getresponse()
                        body = res.read()
                        for key, value in ADDED.items():
                            expected = [value] if secure and host == HOST else []
                            self.assertEqual(res.headers.get_all(key, []), expected, (path, key))
                        self.assertIsNone(res.getheader("Content-Security-Policy"))
                        self.assertIsNone(res.getheader("Content-Security-Policy-Report-Only"))
                        return res, body
                    finally:
                        conn.close()

                for path in PATHS + ["/xe/evo?utm_source=fixture"]:
                    redirect, _ = get(path, False)
                    self.assertEqual(redirect.status, 301)
                    self.assertEqual(redirect.getheader("Location"), f"https://{HOST}{path}")
                    res, body = get(path)
                    self.assertEqual(res.status, 200)
                    self.assertEqual(body, path.encode())
                    for key, value in EXISTING.items():
                        self.assertEqual(res.headers.get_all(key), [value])
                    if path == "/tin-tuc":
                        self.assertEqual(res.getheader("X-Nextjs-Cache"), "HIT")
                self.assertEqual(get("/missing")[0].status, 404)
                self.assertEqual(get("/edge-error")[0].status, 503)
                self.assertEqual(get("/", host="admin.test")[1], b"control")
            finally:
                proc.terminate()
                proc.wait(timeout=5)


if __name__ == "__main__":
    unittest.main()
