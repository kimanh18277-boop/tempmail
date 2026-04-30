import { useCallback, useEffect, useRef, useState } from "react";
import { Topbar } from "./components/Topbar";
import { Sidebar } from "./components/Sidebar";
import { Inbox } from "./components/Inbox";
import { MailModal } from "./components/MailModal";
import { ContactModal } from "./components/ContactModal";
import { ApiDocs } from "./components/ApiDocs";
import { DomainPage } from "./components/DomainPage";
import {
  deleteMessage as apiDeleteMessage,
  getConfig,
  getInbox,
  getStats,
  openInboxSocket,
  type Message,
} from "./api";
import {
  loadStoredAddress,
  randomLocal,
  saveStoredAddress,
} from "./utils";

type Page = "home" | "api" | "domain";

function pageFromHash(): Page {
  const h = location.hash.replace(/^#\/?/, "").toLowerCase();
  if (h === "api") return "api";
  if (h === "domain") return "domain";
  return "home";
}

export default function App() {
  const [domains, setDomains] = useState<string[]>([]);
  const [address, setAddress] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [stats, setStats] = useState({ totalReceived: 0 });
  const [openMessage, setOpenMessage] = useState<Message | null>(null);
  const [showContact, setShowContact] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [page, setPage] = useState<Page>(pageFromHash());

  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const handler = () => setPage(pageFromHash());
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);

  function navigate(p: Page) {
    location.hash = p === "home" ? "/" : `/${p}`;
    setPage(p);
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      const cfg = await getConfig();
      if (!alive) return;
      setDomains(cfg.domains);
      const stored = loadStoredAddress();
      const valid = stored && cfg.domains.some((d) => stored.endsWith("@" + d));
      const addr = valid ? stored! : `${randomLocal()}@${cfg.domains[0]}`;
      setAddress(addr);
      saveStoredAddress(addr);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const refreshInbox = useCallback(async (addr: string) => {
    if (!addr) return;
    const msgs = await getInbox(addr);
    setMessages(msgs);
  }, []);

  useEffect(() => {
    if (!address) return;
    void refreshInbox(address);
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    const ws = openInboxSocket(address, (msgs) => setMessages(msgs));
    wsRef.current = ws;
    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [address, refreshInbox]);

  useEffect(() => {
    let alive = true;
    async function tick() {
      try {
        const s = await getStats();
        if (alive) setStats({ totalReceived: s.totalReceived });
      } catch {
        /* ignore */
      }
    }
    void tick();
    const id = window.setInterval(tick, 15000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2000);
  }

  function onCopy() {
    if (!address) return;
    navigator.clipboard
      .writeText(address)
      .then(() => {
        setCopied(true);
        showToast("Đã sao chép");
        window.setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => showToast("Không sao chép được"));
  }

  function onChangeAddress(addr: string) {
    setAddress(addr);
    saveStoredAddress(addr);
  }

  function onRandom() {
    if (domains.length === 0) return;
    const dom = address.split("@")[1] ?? domains[0];
    const next = `${randomLocal()}@${dom}`;
    onChangeAddress(next);
    showToast("Đã tạo địa chỉ mới");
  }

  async function deleteAndRefresh(id: string) {
    await apiDeleteMessage(id);
    setOpenMessage(null);
    await refreshInbox(address);
  }

  return (
    <>
      <Topbar
        onContact={() => setShowContact(true)}
        onNavigate={navigate}
      />
      <div className="app">
        <Sidebar
          address={address}
          domains={domains}
          inboxCount={messages.length}
          totalReceived={stats.totalReceived}
          onChangeAddress={onChangeAddress}
          onCopy={onCopy}
          onRandom={onRandom}
          copied={copied}
        />
        {page === "home" && (
          <Inbox
            address={address}
            messages={messages}
            onOpen={(m) => setOpenMessage(m)}
          />
        )}
        {page === "api" && <ApiDocs onBack={() => navigate("home")} />}
        {page === "domain" && (
          <DomainPage
            domains={domains}
            onBack={() => navigate("home")}
          />
        )}
      </div>

      {openMessage && (
        <MailModal
          message={openMessage}
          onClose={() => setOpenMessage(null)}
          onDelete={deleteAndRefresh}
        />
      )}
      {showContact && <ContactModal onClose={() => setShowContact(false)} />}

      <div className={`toast ${toast ? "show" : ""}`}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M20 6L9 17l-5-5" />
        </svg>
        {toast}
      </div>
    </>
  );
}
