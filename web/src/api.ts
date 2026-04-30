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
  attachments: { filename: string; contentType: string; size: number }[];
}

export interface Stats {
  totalReceived: number;
  totalStored: number;
  domains: number;
  connections: number;
}

export interface AppConfig {
  domains: string[];
  retentionHours: number;
}

const base = "";

export async function getConfig(): Promise<AppConfig> {
  const r = await fetch(`${base}/api/config`);
  if (!r.ok) throw new Error("config fetch failed");
  return r.json();
}

export async function getStats(): Promise<Stats> {
  const r = await fetch(`${base}/api/stats`);
  if (!r.ok) throw new Error("stats fetch failed");
  return r.json();
}

export async function getInbox(inbox: string, limit = 50): Promise<Message[]> {
  const r = await fetch(
    `${base}/api/inbox/${encodeURIComponent(inbox)}?limit=${limit}`,
  );
  if (!r.ok) return [];
  const j = (await r.json()) as { messages: Message[] };
  return j.messages;
}

export async function deleteMessage(id: string): Promise<void> {
  await fetch(`${base}/api/message/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function deleteInbox(inbox: string): Promise<void> {
  await fetch(`${base}/api/inbox/${encodeURIComponent(inbox)}`, {
    method: "DELETE",
  });
}

export function openInboxSocket(
  inbox: string,
  onMessages: (msgs: Message[]) => void,
): WebSocket {
  const proto = location.protocol === "https:" ? "wss:" : "ws:";
  const url = `${proto}//${location.host}/ws?inbox=${encodeURIComponent(inbox)}`;
  const ws = new WebSocket(url);
  ws.onmessage = (ev) => {
    try {
      const data = JSON.parse(ev.data) as
        | { type: "messages"; messages: Message[] }
        | { type: "ready"; inbox: string }
        | { type: "error"; error: string };
      if (data.type === "messages") onMessages(data.messages);
    } catch {
      /* ignore */
    }
  };
  return ws;
}
