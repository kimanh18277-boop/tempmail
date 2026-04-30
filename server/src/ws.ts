import type { WebSocket } from "ws";
import type { Store } from "./db.js";

export class Hub {
  private byInbox = new Map<string, Set<WebSocket>>();

  constructor(private store: Store) {}

  add(inbox: string, ws: WebSocket): void {
    let set = this.byInbox.get(inbox);
    if (!set) {
      set = new Set();
      this.byInbox.set(inbox, set);
    }
    set.add(ws);
  }

  remove(inbox: string, ws: WebSocket): void {
    const set = this.byInbox.get(inbox);
    if (!set) return;
    set.delete(ws);
    if (set.size === 0) this.byInbox.delete(inbox);
  }

  connectionCount(): number {
    let n = 0;
    for (const s of this.byInbox.values()) n += s.size;
    return n;
  }

  notifyNewMessage(inbox: string): void {
    const set = this.byInbox.get(inbox);
    if (!set || set.size === 0) return;
    const messages = this.store.listInbox(inbox, 50);
    const payload = JSON.stringify({ type: "messages", inbox, messages });
    for (const ws of set) {
      try {
        if (ws.readyState === ws.OPEN) ws.send(payload);
      } catch {
        /* ignore */
      }
    }
  }
}
