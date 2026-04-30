import { useEffect, useState } from "react";
import type { Message } from "../api";

interface Props {
  message: Message;
  onClose: () => void;
  onDelete: (id: string) => void;
}

export function MailModal({ message, onClose, onDelete }: Props) {
  const [view, setView] = useState<"html" | "text">(
    message.html ? "html" : "text",
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const date = new Date(message.receivedAt).toLocaleString("vi-VN");

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-topline" />
        <div className="modal-head">
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="modal-subj">
              {message.subject || "(Không có chủ đề)"}
            </div>
            <div className="modal-meta">
              <span className="meta-chip">
                Từ:{" "}
                {message.from.name
                  ? `${message.from.name} <${message.from.address}>`
                  : message.from.address}
              </span>
              <span className="meta-chip">Đến: {message.inbox}</span>
              <span className="meta-chip">{date}</span>
              <span className="meta-chip">
                {(message.size / 1024).toFixed(1)} KB
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
            {message.html && message.text && (
              <button
                className="modal-close"
                title="Xem dạng text"
                onClick={() => setView(view === "html" ? "text" : "html")}
                style={{ width: "auto", padding: "0 10px", fontSize: 11 }}
              >
                {view === "html" ? "TXT" : "HTML"}
              </button>
            )}
            <button
              className="modal-close"
              title="Xoá"
              onClick={() => onDelete(message.id)}
            >
              ×
            </button>
          </div>
        </div>
        <div className="modal-content">
          {view === "html" && message.html ? (
            <iframe
              className="mail-iframe"
              sandbox=""
              srcDoc={message.html}
              title="email"
            />
          ) : (
            <pre className="mail-pre">{message.text ?? "(không có nội dung)"}</pre>
          )}
          {message.attachments.length > 0 && (
            <div style={{ marginTop: 12, fontSize: 12, color: "#64748b" }}>
              <b>Tệp đính kèm:</b>{" "}
              {message.attachments
                .map((a) => `${a.filename} (${a.size}B)`)
                .join(", ")}{" "}
              <span style={{ opacity: 0.6 }}>(chưa hỗ trợ tải xuống)</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
