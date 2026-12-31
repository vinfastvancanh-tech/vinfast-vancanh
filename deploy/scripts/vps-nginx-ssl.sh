#!/bin/bash
set -euo pipefail
cp /opt/vinfast-landing/deploy/nginx/vinfast.conf /etc/nginx/sites-available/vinfast
ln -sf /etc/nginx/sites-available/vinfast /etc/nginx/sites-enabled/vinfast
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

certbot --nginx \
  -d vinfastvancanh.vn \
  -d admin.vinfastvancanh.vn \
  --non-interactive \
  --agree-tos \
  --register-unsafely-without-email \
  --redirect

nginx -t && systemctl reload nginx
echo "ssl ok"