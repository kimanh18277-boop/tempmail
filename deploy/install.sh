#!/usr/bin/env bash
# First-time install script for TempMail on Ubuntu.
# Usage:  sudo bash deploy/install.sh <domain>
# Example: sudo bash deploy/install.sh tunaonag.dev
set -euo pipefail

DOMAIN="${1:-}"
if [[ -z "$DOMAIN" ]]; then
  echo "Usage: sudo bash deploy/install.sh <domain>" >&2
  exit 1
fi

if [[ "$EUID" -ne 0 ]]; then
  echo "must run as root" >&2
  exit 1
fi

REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="/opt/tempmail"

echo "[1/8] Installing system packages..."
apt-get update -qq
apt-get install -y -qq curl ca-certificates gnupg nginx certbot \
  python3-certbot-nginx ufw sqlite3 rsync >/dev/null
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y -qq nodejs >/dev/null
fi

echo "[2/8] Creating user 'tempmail' and dirs..."
id -u tempmail >/dev/null 2>&1 || useradd --system --home "$TARGET" --shell /usr/sbin/nologin tempmail
mkdir -p "$TARGET" /var/lib/tempmail
chown -R tempmail:tempmail /var/lib/tempmail

echo "[3/8] Syncing repo to $TARGET..."
rsync -a --delete --exclude node_modules --exclude data --exclude '*.sqlite*' \
  "$REPO_DIR/" "$TARGET/"
chown -R tempmail:tempmail "$TARGET"

echo "[4/8] Building backend..."
sudo -u tempmail bash -lc "cd $TARGET/server && npm ci --silent && npm run build --silent"

echo "[5/8] Building frontend..."
sudo -u tempmail bash -lc "cd $TARGET/web && npm ci --silent && npm run build --silent"

echo "[6/8] Writing /etc/tempmail.env and systemd unit..."
sed "s/__DOMAIN__/$DOMAIN/g" "$REPO_DIR/deploy/tempmail.env" > /etc/tempmail.env
chmod 640 /etc/tempmail.env
chown root:tempmail /etc/tempmail.env
cp "$REPO_DIR/deploy/tempmail.service" /etc/systemd/system/tempmail.service
systemctl daemon-reload
systemctl enable --now tempmail

echo "[7/8] Configuring nginx..."
sed "s/__DOMAIN__/$DOMAIN/g" "$REPO_DIR/deploy/nginx.conf" > /etc/nginx/sites-available/tempmail
ln -sf /etc/nginx/sites-available/tempmail /etc/nginx/sites-enabled/tempmail
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

echo "[8/8] Configuring firewall..."
ufw allow 22/tcp || true
ufw allow 25/tcp || true
ufw allow 80/tcp || true
ufw allow 443/tcp || true
ufw --force enable || true

echo
echo "----------------------------------------"
echo "TempMail installed."
echo " - SMTP listens on :25"
echo " - HTTP listens on http://$DOMAIN/"
echo " - Logs:  sudo journalctl -u tempmail -f"
echo
echo "Next: get an SSL cert (after DNS A records resolve):"
echo "  sudo certbot --nginx -d $DOMAIN -d mail.$DOMAIN --redirect --agree-tos --no-eff-email -m admin@$DOMAIN"
echo "----------------------------------------"
