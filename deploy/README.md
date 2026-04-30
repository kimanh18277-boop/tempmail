# Deploying TempMail

This deploys the entire stack (SMTP server + HTTP API + WebSocket + web UI) to a single Ubuntu 22.04+ VPS.

## Prerequisites

- Ubuntu VPS with a public IP
- Port `25` (SMTP) and `80`/`443` (HTTP/HTTPS) reachable from the internet
- A domain you control with DNS access
- DNS records configured (see [DNS](#dns) below)

## DNS

For each domain you want to receive mail on (e.g. `tunaonag.dev`):

| Type | Host   | Value             | Priority |
|------|--------|-------------------|----------|
| A    | `@`    | `<server IP>`     | —        |
| A    | `mail` | `<server IP>`     | —        |
| MX   | `@`    | `mail.<domain>.`  | 10       |

Wait a few minutes for DNS to propagate before running certbot.

## One-shot deploy

From your laptop, copy this repo to the VPS, then on the VPS run:

```bash
sudo bash deploy/install.sh tunaonag.dev
```

What the script does:

1. Installs `nodejs`, `nginx`, `certbot`, `sqlite3`, `ufw`
2. Creates `/opt/tempmail`, copies the repo there
3. Builds the server (`tsc`) and the web (`vite build`)
4. Writes `/etc/tempmail.env` with the domain config
5. Installs `tempmail.service` (systemd) and starts it
6. Writes nginx site config (HTTP only initially) and reloads nginx
7. Runs `certbot --nginx` to get a Let's Encrypt cert
8. Configures `ufw` to open `22/25/80/443`

The SMTP server binds to `:25` directly (with `CAP_NET_BIND_SERVICE`), and the
HTTP API binds to `127.0.0.1:3000` behind nginx.

## Updating

```bash
cd /opt/tempmail
sudo git pull
sudo -u tempmail npm --prefix server ci
sudo -u tempmail npm --prefix server run build
sudo -u tempmail npm --prefix web ci
sudo -u tempmail npm --prefix web run build
sudo systemctl restart tempmail
```

## Logs

```bash
sudo journalctl -u tempmail -f
```

## Files

- `deploy/install.sh`     — first-time install script
- `deploy/tempmail.service` — systemd unit
- `deploy/nginx.conf`     — nginx site template (`__DOMAIN__` placeholder)
- `deploy/tempmail.env`   — runtime env template (`__DOMAIN__` placeholder)
