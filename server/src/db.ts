import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

export interface MessageRow {
  id: string;
  inbox: string;
  from_addr: string;
  from_name: string | null;
  to_addrs: string;
  subject: string;
  text: string | null;
  html: string | null;
  raw_size: number;
  received_at: number;
  attachments_json: string;
}

export interface Message {
  id: string;
  inbox: string;
  from: { address: string; name: string | null };
  to: string[];
  subject: string;
  text: string | null;
  html: string | null;
  size: number;
  receivedAt: number;
  attachments: AttachmentMeta[];
}

export interface AttachmentMeta {
  filename: string;
  contentType: string;
  size: number;
}

export class Store {
  private db: Database.Database;

  constructor(dataDir: string) {
    mkdirSync(dataDir, { recursive: true });
    this.db = new Database(join(dataDir, "tempmail.sqlite"));
    this.db.pragma("journal_mode = WAL");
    this.db.pragma("synchronous = NORMAL");
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        inbox TEXT NOT NULL,
        from_addr TEXT NOT NULL,
        from_name TEXT,
        to_addrs TEXT NOT NULL,
        subject TEXT NOT NULL DEFAULT '',
        text TEXT,
        html TEXT,
        raw_size INTEGER NOT NULL DEFAULT 0,
        received_at INTEGER NOT NULL,
        attachments_json TEXT NOT NULL DEFAULT '[]'
      );
      CREATE INDEX IF NOT EXISTS idx_messages_inbox ON messages(inbox, received_at DESC);
      CREATE INDEX IF NOT EXISTS idx_messages_received_at ON messages(received_at);
      CREATE TABLE IF NOT EXISTS counters (
        key TEXT PRIMARY KEY,
        value INTEGER NOT NULL DEFAULT 0
      );
      INSERT OR IGNORE INTO counters(key, value) VALUES ('total_received', 0);
    `);
  }

  insertMessage(row: Omit<MessageRow, "received_at"> & { received_at?: number }): void {
    const receivedAt = row.received_at ?? Date.now();
    this.db
      .prepare(
        `INSERT INTO messages
          (id, inbox, from_addr, from_name, to_addrs, subject, text, html, raw_size, received_at, attachments_json)
         VALUES (@id, @inbox, @from_addr, @from_name, @to_addrs, @subject, @text, @html, @raw_size, @received_at, @attachments_json)`,
      )
      .run({ ...row, received_at: receivedAt });
    this.db
      .prepare(`UPDATE counters SET value = value + 1 WHERE key = 'total_received'`)
      .run();
  }

  listInbox(inbox: string, limit = 50): Message[] {
    const rows = this.db
      .prepare(
        `SELECT * FROM messages WHERE inbox = ? ORDER BY received_at DESC LIMIT ?`,
      )
      .all(inbox.toLowerCase(), limit) as MessageRow[];
    return rows.map(rowToMessage);
  }

  countInbox(inbox: string): number {
    const row = this.db
      .prepare(`SELECT COUNT(*) as c FROM messages WHERE inbox = ?`)
      .get(inbox.toLowerCase()) as { c: number };
    return row.c;
  }

  getMessage(id: string): Message | null {
    const row = this.db
      .prepare(`SELECT * FROM messages WHERE id = ?`)
      .get(id) as MessageRow | undefined;
    return row ? rowToMessage(row) : null;
  }

  deleteMessage(id: string): boolean {
    const r = this.db.prepare(`DELETE FROM messages WHERE id = ?`).run(id);
    return r.changes > 0;
  }

  deleteInbox(inbox: string): number {
    const r = this.db
      .prepare(`DELETE FROM messages WHERE inbox = ?`)
      .run(inbox.toLowerCase());
    return r.changes;
  }

  pruneOlderThan(cutoffMs: number): number {
    const r = this.db
      .prepare(`DELETE FROM messages WHERE received_at < ?`)
      .run(cutoffMs);
    return r.changes;
  }

  totalReceived(): number {
    const row = this.db
      .prepare(`SELECT value FROM counters WHERE key = 'total_received'`)
      .get() as { value: number } | undefined;
    return row?.value ?? 0;
  }

  totalStored(): number {
    const row = this.db
      .prepare(`SELECT COUNT(*) as c FROM messages`)
      .get() as { c: number };
    return row.c;
  }
}

function rowToMessage(r: MessageRow): Message {
  let attachments: AttachmentMeta[] = [];
  try {
    const parsed: unknown = JSON.parse(r.attachments_json);
    if (Array.isArray(parsed)) attachments = parsed as AttachmentMeta[];
  } catch {
    /* ignore */
  }
  return {
    id: r.id,
    inbox: r.inbox,
    from: { address: r.from_addr, name: r.from_name },
    to: r.to_addrs.split(",").filter(Boolean),
    subject: r.subject,
    text: r.text,
    html: r.html,
    size: r.raw_size,
    receivedAt: r.received_at,
    attachments,
  };
}
