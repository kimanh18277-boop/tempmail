import { SMTPServer, type SMTPServerSession } from "smtp-server";
import { simpleParser, type AddressObject } from "mailparser";
import { nanoid } from "nanoid";
import type { Store, AttachmentMeta } from "./db.js";

export interface SmtpOptions {
  port: number;
  domains: string[];
  maxMessageBytes: number;
  store: Store;
  onMessage: (inbox: string) => void;
}

export function createSmtpServer(opts: SmtpOptions): SMTPServer {
  const allowedDomains = new Set(opts.domains.map((d) => d.toLowerCase()));

  const server = new SMTPServer({
    authOptional: true,
    disabledCommands: ["AUTH"],
    size: opts.maxMessageBytes,
    banner: "TempMail SMTP ready",
    onRcptTo(address, _session, callback) {
      const addr = address.address.toLowerCase();
      const domain = addr.split("@")[1];
      if (!domain || !allowedDomains.has(domain)) {
        return callback(
          new Error(`550 Relay denied: ${addr} not in accepted domains`),
        );
      }
      callback();
    },
    async onData(stream, session, callback) {
      try {
        const chunks: Buffer[] = [];
        let total = 0;
        for await (const chunk of stream) {
          const b = chunk as Buffer;
          chunks.push(b);
          total += b.length;
          if (total > opts.maxMessageBytes) {
            return callback(new Error("552 Message too large"));
          }
        }
        const raw = Buffer.concat(chunks);
        await persistMail(raw, session, opts);
        callback();
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        callback(new Error(`451 Failed to process: ${msg}`));
      }
    },
  });

  server.on("error", (err) => {
    console.error("[smtp] error:", err);
  });

  server.listen(opts.port, () => {
    console.log(`[smtp] listening on :${opts.port}`);
  });

  return server;
}

async function persistMail(
  raw: Buffer,
  session: SMTPServerSession,
  opts: SmtpOptions,
): Promise<void> {
  const parsed = await simpleParser(raw);

  const recipients = (session.envelope.rcptTo ?? [])
    .map((r) => r.address.toLowerCase())
    .filter((a) => {
      const d = a.split("@")[1];
      return d && opts.domains.includes(d);
    });

  if (recipients.length === 0) return;

  const fromObj = parsed.from;
  const fromAddr = fromObj?.value?.[0]?.address ?? session.envelope.mailFrom
    ? typeof session.envelope.mailFrom === "object"
      ? session.envelope.mailFrom.address
      : ""
    : "";
  const fromName = fromObj?.value?.[0]?.name ?? null;

  const allTo = collectAddresses(parsed.to);
  const subject = (parsed.subject ?? "").toString();
  const text = parsed.text ?? null;
  const html = typeof parsed.html === "string" ? parsed.html : null;

  const attachments: AttachmentMeta[] = (parsed.attachments ?? []).map((a) => ({
    filename: a.filename ?? "attachment",
    contentType: a.contentType ?? "application/octet-stream",
    size: a.size,
  }));

  for (const inbox of recipients) {
    const id = nanoid(12);
    opts.store.insertMessage({
      id,
      inbox,
      from_addr: fromAddr || "unknown@unknown",
      from_name: fromName,
      to_addrs: allTo.join(","),
      subject,
      text,
      html,
      raw_size: raw.length,
      attachments_json: JSON.stringify(attachments),
    });
    opts.onMessage(inbox);
  }
}

function collectAddresses(
  v: AddressObject | AddressObject[] | undefined,
): string[] {
  if (!v) return [];
  const list = Array.isArray(v) ? v : [v];
  const out: string[] = [];
  for (const obj of list) {
    for (const a of obj.value) {
      if (a.address) out.push(a.address.toLowerCase());
    }
  }
  return out;
}
