import { loadConfig } from "./config.js";
import { Store } from "./db.js";
import { Hub } from "./ws.js";
import { createSmtpServer } from "./smtp.js";
import { createApi } from "./api.js";

async function main(): Promise<void> {
  const cfg = loadConfig();
  console.log("[boot] config", {
    smtpPort: cfg.smtpPort,
    httpPort: cfg.httpPort,
    domains: cfg.domains,
    dataDir: cfg.dataDir,
    webDist: cfg.webDist,
  });

  const store = new Store(cfg.dataDir);
  const hub = new Hub(store);

  createSmtpServer({
    port: cfg.smtpPort,
    domains: cfg.domains,
    maxMessageBytes: cfg.maxMessageBytes,
    store,
    onMessage: (inbox) => hub.notifyNewMessage(inbox),
  });

  const api = await createApi(cfg, store, hub);
  await api.listen({ host: cfg.httpHost, port: cfg.httpPort });
  console.log(`[http] listening on http://${cfg.httpHost}:${cfg.httpPort}`);

  setInterval(
    () => {
      const cutoff = Date.now() - cfg.retentionHours * 3600 * 1000;
      const n = store.pruneOlderThan(cutoff);
      if (n > 0) console.log(`[prune] removed ${n} old messages`);
    },
    10 * 60 * 1000,
  );
}

main().catch((err) => {
  console.error("[fatal]", err);
  process.exit(1);
});
