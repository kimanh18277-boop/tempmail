import type { Message } from "../api";
import { avatarColor, avatarInitial, fmtRelative } from "../utils";

interface Props {
  address: string;
  messages: Message[];
  onOpen: (m: Message) => void;
}

export function Inbox({ address, messages, onOpen }: Props) {
  return (
    <div className="inbox-main">
      <div className="inbox-bar">
        <div className="inbox-bar-title">
          Hộp thư đến
          <span className="inbox-count-pill">{messages.length}</span>
        </div>
        <div className="inbox-bar-addr">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="2" y="4" width="20" height="16" rx="3" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
          {address}
        </div>
        <div className="ib-spacer" />
        <div className="ib-live">
          <span className="ib-dot" /> Auto-refresh
        </div>
      </div>

      {messages.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="inbox-list">
          {messages.map((m) => (
            <MailRow key={m.id} m={m} onClick={() => onOpen(m)} />
          ))}
        </div>
      )}

      <div className="inbox-statusbar">
        <div className="isb-item">
          <b>{messages.length}</b> email
        </div>
        <div className="isb-sep">|</div>
        <div className="isb-item">
          <b>{address}</b>
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div style={{ flex: 1, display: "flex" }}>
      <div className="inbox-empty-state">
        <div className="ies-rings">
          <div className="ies-ring ies-ring-1" />
          <div className="ies-ring ies-ring-2" />
          <div className="ies-ring ies-ring-3">
            <svg
              className="ies-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="2" y="4" width="20" height="16" rx="3" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </div>
        </div>
        <div className="ies-h">Hộp thư đang chờ email</div>
        <div className="ies-p">
          Sao chép địa chỉ email ở bên trái và dùng để đăng ký. Email sẽ xuất
          hiện ngay tại đây.
        </div>
        <div className="scan-track">
          <div className="scan-fill" />
        </div>
      </div>
    </div>
  );
}

function MailRow({ m, onClick }: { m: Message; onClick: () => void }) {
  return (
    <div className="mail-row animate-in" onClick={onClick}>
      <div
        className="m-ava"
        style={{ background: avatarColor(m.from.address) }}
      >
        {avatarInitial(m.from.name ?? "", m.from.address)}
      </div>
      <div className="m-body">
        <div className="m-subj">{m.subject || "(Không có chủ đề)"}</div>
        <div className="m-from">
          {m.from.name ? `${m.from.name} <${m.from.address}>` : m.from.address}
        </div>
      </div>
      <div className="m-right">
        <div className="m-time">{fmtRelative(m.receivedAt)}</div>
      </div>
    </div>
  );
}
