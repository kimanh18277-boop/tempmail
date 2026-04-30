# TempMail

Self-hosted disposable email service. Receive emails on any address `<anything>@<your-domain>` via a web UI with realtime updates.

Stack:
- **Backend**: Node.js + TypeScript, [`smtp-server`](https://www.npmjs.com/package/smtp-server) for receiving SMTP, [`mailparser`](https://www.npmjs.com/package/mailparser) for parsing, Fastify for REST API, native `ws` for WebSocket realtime, `better-sqlite3` for storage.
- **Frontend**: React + Vite + Tailwind CSS, dark theme.
- **Deploy**: single Ubuntu VPS, systemd, nginx reverse proxy, Let's Encrypt SSL.

## Quick start (local dev)

```bash
# Backend
cd server
npm install
npm run dev   # starts SMTP on :2525 and HTTP on :3000

# Frontend (in another terminal)
cd web
npm install
npm run dev   # starts Vite on :5173, proxies /api and /ws to :3000
```

Send a test email to the local SMTP:
```bash
node server/scripts/send-test.js test123@example.local
```

## Production deploy

See [`deploy/README.md`](deploy/README.md). One-command deploy to a fresh Ubuntu VPS:

```bash
cd deploy && sudo ./deploy.sh tunaonag.dev
```

## DNS setup

For each domain you want to receive mail on (e.g. `tunaonag.dev`):

| Type | Host | Value | Priority |
|------|------|-------|----------|
| A    | `@`  | `<server IP>` | — |
| A    | `mail` | `<server IP>` | — |
| MX   | `@`  | `mail.<domain>.` | 10 |

Add the domain to `server/src/config.ts` (`DOMAINS` array) and restart the service.

## API

See `/api-docs` on the live site, or [`docs/api.md`](docs/api.md).
