import { useEffect, useState } from "react";
import { isValidLocal, randomLocal, fmtNumber } from "../utils";

interface Props {
  address: string;
  domains: string[];
  inboxCount: number;
  totalReceived: number;
  onChangeAddress: (addr: string) => void;
  onCopy: () => void;
  onRandom: () => void;
  copied: boolean;
}

export function Sidebar(props: Props) {
  const { address, domains } = props;
  const [local, setLocal] = useState(() => address.split("@")[0] ?? "");
  const [domain, setDomain] = useState(
    () => address.split("@")[1] ?? domains[0] ?? "",
  );
  const [error, setError] = useState("");

  useEffect(() => {
    setLocal(address.split("@")[0] ?? "");
    setDomain(address.split("@")[1] ?? domains[0] ?? "");
  }, [address, domains]);

  function apply(nextLocal: string, nextDomain: string) {
    if (!isValidLocal(nextLocal)) {
      setError("Username chỉ chứa a-z, 0-9, . _ + -");
      return;
    }
    setError("");
    const addr = `${nextLocal.toLowerCase()}@${nextDomain}`;
    if (addr !== address) props.onChangeAddress(addr);
  }

  const [user, dom] = address.split("@");

  return (
    <div className="sidebar">
      <div className="sb-section" style={{ paddingTop: 16 }}>
        <div className="sb-section-label">Địa chỉ của bạn</div>
        <div className="sb-email-card">
          <div className="sb-email-label">Email hiện tại</div>
          <div className="sb-email-addr">
            <span className="ea-user">{user || "..."}</span>
            <span className="ea-at">@</span>
            <span className="ea-domain">{dom || "..."}</span>
          </div>
          <div className="sb-actions">
            <button className="sb-btn sb-copy" onClick={props.onCopy}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <span>{props.copied ? "Đã sao chép" : "Sao chép"}</span>
            </button>
          </div>
        </div>

        <div className="sb-builder">
          <div className="sb-builder-title">Tuỳ chỉnh địa chỉ</div>
          <div className="sb-row">
            <input
              type="text"
              className="sb-inp"
              placeholder="username"
              value={local}
              maxLength={40}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) =>
                setLocal(e.target.value.toLowerCase().replace(/\s+/g, ""))
              }
              onBlur={() => apply(local, domain)}
              onKeyDown={(e) => {
                if (e.key === "Enter") apply(local, domain);
              }}
            />
            <div className="sb-at">@</div>
            <select
              className="sb-sel"
              value={domain}
              onChange={(e) => {
                setDomain(e.target.value);
                apply(local, e.target.value);
              }}
            >
              {domains.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="sb-err">{error}</div>
          <button
            className="sb-random"
            onClick={() => {
              const next = randomLocal();
              setLocal(next);
              apply(next, domain);
              props.onRandom();
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" />
              <path d="m18 2 4 4-4 4" />
              <path d="M2 6h1.9c1 0 1.8.4 2.5 1" />
              <path d="m22 18-4 4-4-4" />
              <path d="M17.5 17.5c.4.5 1 .9 1.6 1H22" />
            </svg>
            Tạo Email Ngẫu Nhiên
          </button>
        </div>
      </div>

      <div className="sb-stats">
        <div className="sb-stat">
          <span className="sb-stat-num">{fmtNumber(props.totalReceived)}</span>
          <div className="sb-stat-lbl">
            Tổng email trên server
            <br />
            đã nhận
          </div>
        </div>
        <div className="sb-stat">
          <span className="sb-stat-num">{props.inboxCount}</span>
          <div className="sb-stat-lbl">
            Trong hộp
            <br />
            thư hiện tại
          </div>
        </div>
        <div className="sb-stat sb-stat-wide">
          <span className="sb-stat-num">{props.domains.length}</span>
          <div className="sb-stat-lbl">Domains hoạt động</div>
        </div>
      </div>

      <div className="sb-howto">
        <div className="sb-howto-title">Cách sử dụng</div>
        <div className="sb-step">
          <div className="sb-step-n">1</div>
          <div>
            <div className="sb-step-t">Sao chép địa chỉ</div>
            <div className="sb-step-d">
              Nhấn "Sao chép" để lấy email tạm thời của bạn.
            </div>
          </div>
        </div>
        <div className="sb-step">
          <div className="sb-step-n">2</div>
          <div>
            <div className="sb-step-t">Dùng để đăng ký</div>
            <div className="sb-step-d">
              Dán vào bất kỳ form đăng ký nào bạn muốn.
            </div>
          </div>
        </div>
        <div className="sb-step">
          <div className="sb-step-n">3</div>
          <div>
            <div className="sb-step-t">Nhận email tức thì</div>
            <div className="sb-step-d">
              Email xuất hiện ngay tại hộp thư bên phải.
            </div>
          </div>
        </div>
      </div>

      <div className="sb-chips">
        <Chip color="#7c3aed" label="Tức thì" />
        <Chip color="#10b981" label="Ẩn danh" />
        <Chip color="#06b6d4" label="Realtime" />
        <Chip color="#f59e0b" label="Multi-domain" />
        <Chip color="#f43f5e" label="Chặn spam" />
        <Chip color="#a78bfa" label="Miễn phí" />
      </div>
    </div>
  );
}

function Chip({ color, label }: { color: string; label: string }) {
  return (
    <div className="sb-chip">
      <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
      </svg>
      {label}
    </div>
  );
}
