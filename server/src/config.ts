import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

export interface Config {
  smtpPort: number;
  httpPort: number;
  httpHost: string;
  dataDir: string;
  domains: string[];
  retentionHours: number;
  maxMessageBytes: number;
  webDist?: string;
  trustProxy: boolean;
}

function envInt(name: string, dflt: number): number {
  const v = process.env[name];
  if (!v) return dflt;
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : dflt;
}

function envList(name: string, dflt: string[]): string[] {
  const v = process.env[name];
  if (!v) return dflt;
  return v
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function loadConfig(): Config {
  const cfg: Config = {
    smtpPort: envInt("SMTP_PORT", 2525),
    httpPort: envInt("HTTP_PORT", 3000),
    httpHost: process.env.HTTP_HOST ?? "0.0.0.0",
    dataDir: resolve(process.env.DATA_DIR ?? "./data"),
    domains: envList("DOMAINS", ["tunaonag.dev", "mail.tunaonag.dev"]),
    retentionHours: envInt("RETENTION_HOURS", 24),
    maxMessageBytes: envInt("MAX_MESSAGE_BYTES", 10 * 1024 * 1024),
    webDist: process.env.WEB_DIST,
    trustProxy: process.env.TRUST_PROXY === "1",
  };
  return cfg;
}

export function readPackageVersion(): string {
  try {
    const p = resolve(new URL("../package.json", import.meta.url).pathname);
    if (existsSync(p)) {
      const j = JSON.parse(readFileSync(p, "utf8")) as { version?: string };
      return j.version ?? "0.0.0";
    }
  } catch {
    /* ignore */
  }
  return "0.0.0";
}
