import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import websocketPlugin from "@fastify/websocket";
import fastifyStatic from "@fastify/static";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { Config } from "./config.js";
import type { Store } from "./db.js";
import { Hub } from "./ws.js";

export async function createApi(
  cfg: Config,
  store: Store,
  hub: Hub,
): Promise<FastifyInstance> {
  const app = Fastify({
    logger: { level: process.env.LOG_LEVEL ?? "info" },
    trustProxy: cfg.trustProxy,
    bodyLimit: 1024 * 1024,
  });

  await app.register(cors, { origin: true });
  await app.register(websocketPlugin);

  app.get("/api/health", async () => ({ ok: true }));

  app.get("/api/config", async () => ({
    domains: cfg.domains,
    retentionHours: cfg.retentionHours,
  }));

  app.get("/api/stats", async () => ({
    totalReceived: store.totalReceived(),
    totalStored: store.totalStored(),
    domains: cfg.domains.length,
    connections: hub.connectionCount(),
  }));

  app.get<{ Params: { inbox: string }; Querystring: { limit?: string } }>(
    "/api/inbox/:inbox",
    async (req, reply) => {
      const inbox = req.params.inbox.toLowerCase();
      if (!isValidInbox(inbox, cfg.domains)) {
        return reply.code(400).send({ error: "Invalid inbox address" });
      }
      const limit = Math.min(
        Math.max(parseInt(req.query.limit ?? "50", 10) || 50, 1),
        200,
      );
      const messages = store.listInbox(inbox, limit);
      return { inbox, count: messages.length, messages };
    },
  );

  app.delete<{ Params: { inbox: string } }>(
    "/api/inbox/:inbox",
    async (req, reply) => {
      const inbox = req.params.inbox.toLowerCase();
      if (!isValidInbox(inbox, cfg.domains)) {
        return reply.code(400).send({ error: "Invalid inbox address" });
      }
      const deleted = store.deleteInbox(inbox);
      return { deleted };
    },
  );

  app.get<{ Params: { id: string } }>("/api/message/:id", async (req, reply) => {
    const m = store.getMessage(req.params.id);
    if (!m) return reply.code(404).send({ error: "Not found" });
    return m;
  });

  app.delete<{ Params: { id: string } }>("/api/message/:id", async (req, reply) => {
    const ok = store.deleteMessage(req.params.id);
    if (!ok) return reply.code(404).send({ error: "Not found" });
    return { deleted: true };
  });

  app.register(async (instance) => {
    instance.get("/ws", { websocket: true }, (socket, req) => {
      const url = new URL(req.url ?? "/ws", "http://localhost");
      const inbox = (url.searchParams.get("inbox") ?? "").toLowerCase();
      if (!isValidInbox(inbox, cfg.domains)) {
        socket.send(JSON.stringify({ type: "error", error: "invalid inbox" }));
        socket.close();
        return;
      }
      hub.add(inbox, socket);
      socket.send(JSON.stringify({ type: "ready", inbox }));
      socket.on("close", () => hub.remove(inbox, socket));
    });
  });

  if (cfg.webDist && existsSync(resolve(cfg.webDist))) {
    const root = resolve(cfg.webDist);
    await app.register(fastifyStatic, { root, wildcard: false });
    app.setNotFoundHandler((req, reply) => {
      if (req.raw.url?.startsWith("/api/") || req.raw.url?.startsWith("/ws")) {
        return reply.code(404).send({ error: "Not found" });
      }
      return reply.sendFile("index.html");
    });
  }

  return app;
}

function isValidInbox(inbox: string, domains: string[]): boolean {
  if (!inbox || inbox.length > 254) return false;
  const parts = inbox.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain) return false;
  if (!/^[a-z0-9._+-]+$/.test(local)) return false;
  return domains.includes(domain.toLowerCase());
}
